import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Message from '@/models/Message';
import Group from '@/models/Group';
import User from '@/models/User';

// Function to check if a message should be fact-checked
function shouldFactCheck(content: string): boolean {
  const contentLower = content.toLowerCase();
  
  // Simple heuristic to identify potentially questionable claims
  const questionablePhrases = [
    'always', 'never', 'all scientists agree', 'studies show',
    'everyone knows', '100%', 'zero chance', 'proven fact', 
    'according to science', 'definitely', 'certainly', 'has been proven',
    'research shows', 'experts say', 'is the best', 'is the worst'
  ];
  
  return questionablePhrases.some(phrase => 
    contentLower.includes(phrase.toLowerCase())
  );
}

// In a real implementation, this would call the CopilotKit runtime to execute fact-checking
// For now, we'll update the triggerFactCheck function to be more realistic
async function triggerFactCheck(messageId: string, groupId: string, content: string) {
  try {
    console.log(`Triggering fact-check for message ID: ${messageId} in group: ${groupId}`);
    
    // In a real implementation, we would call the CopilotKit runtime like this:
    // const result = await factCheckClaim({ claim: content, messageId, groupId });
    
    // For now, we'll simulate the process by updating the message directly
    const message = await (Message as any).findById(messageId);
    if (!message) {
      console.error('Message not found for fact-checking');
      return;
    }
    
    // Simulate fact-checking result
    const verdicts = ['true', 'false', 'misleading', 'unverified'];
    const selectedVerdict = verdicts[Math.floor(Math.random() * verdicts.length)];
    
    // Update the message with fact-check metadata
    message.aiMetadata = {
      isFactCheck: true,
      claim: content,
      verdict: selectedVerdict,
      confidence: Math.floor(Math.random() * 40) + 60, // 60-99% confidence
      sources: [
        {
          title: "Sample Verification Source",
          url: "https://example.com/verification",
          snippet: "This source provides information to verify the claim made in the message",
          credibility: "high"
        }
      ],
      correctedMessageId: null
    };
    
    await message.save();
    
    // Also create a FactCheck record to track the fact-check
    // Importing FactCheck model here to avoid circular dependency issues
    const { default: FactCheckModel } = await import('@/models/FactCheck');
    
    const factCheck = new FactCheckModel({
      groupId,
      originalMessageId: messageId,
      correctionMessageId: null, // Will be added when AI correction is created
      claim: content,
      verdict: selectedVerdict,
      confidence: Math.floor(Math.random() * 40) + 60,
      sources: [
        {
          title: "Sample Verification Source",
          url: "https://example.com/verification",
          snippet: "This source provides information to verify the claim made in the message",
          credibility: "high"
        }
      ],
      category: "General", // Would be determined from content in real implementation
      originalAuthor: message.senderId,
      userFeedback: [],
      viewCount: 0,
      shareCount: 0,
      timestamp: new Date(),
    });
    
    await factCheck.save();
    
    console.log(`Fact-check completed for message ${messageId}, verdict: ${selectedVerdict}`);
  } catch (error) {
    console.error('Error in triggerFactCheck:', error);
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const groupId = searchParams.get('groupId');

    if (!groupId) {
      return NextResponse.json({ error: 'Group ID is required' }, { status: 400 });
    }

    // Check if user is a member of the group
    const group = await (Group as any).findOne({
      _id: groupId,
      'members.userId': user.id,
      'members.isActive': true
    });

    if (!group) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Fetch recent messages for the group
    const messages = await (Message as any).find({ groupId })
      .populate('senderId', 'username')
      .sort({ timestamp: 1 })
      .limit(100); // Limit to last 100 messages

    // Transform messages to include sender username
    const transformedMessages = messages.map(msg => ({
      _id: msg._id.toString(),
      groupId: msg.groupId.toString(),
      senderId: msg.senderId ? msg.senderId._id.toString() : null,
      senderName: msg.senderId ? msg.senderId.username : (msg.isAI ? 'AI' : 'System'),
      content: msg.content,
      isAI: msg.isAI,
      type: msg.type,
      aiMetadata: msg.aiMetadata,
      replyTo: msg.replyTo,
      reactions: msg.reactions,
      isEdited: msg.isEdited,
      isDeleted: msg.isDeleted,
      timestamp: msg.timestamp,
      createdAt: msg.createdAt,
      updatedAt: msg.updatedAt,
    }));

    return NextResponse.json(transformedMessages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { groupId, content } = await req.json();

    if (!groupId || !content) {
      return NextResponse.json({ error: 'Group ID and content are required' }, { status: 400 });
    }

    // Check if user is a member of the group
    const group = await (Group as any).findOne({
      _id: groupId,
      'members.userId': user.id,
      'members.isActive': true
    });

    if (!group) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Create new message
    const newMessage = new Message({
      groupId,
      senderId: user.id,
      content,
      type: 'text',
      isAI: false,
      timestamp: new Date(),
      aiMetadata: null, // Initialize as null
    });

    await newMessage.save();

    // Check if the message should be fact-checked
    if (shouldFactCheck(content)) {
      // Trigger fact-checking asynchronously
      // In a real implementation, this would call the CopilotKit runtime
      triggerFactCheck(newMessage._id.toString(), groupId, content);
    }

    // Update group stats
    group.stats.totalMessages += 1;
    group.lastActivity = new Date();
    await group.save();

    // Wait a moment to allow fact-checking to potentially update the message
    // In a real implementation, you might handle this differently
    await new Promise(resolve => setTimeout(resolve, 100));

    // Repopulate the message in case fact-checking updated it
    await newMessage.populate('senderId', 'username');

    // Transform the message for response
    const transformedMessage = {
      _id: newMessage._id.toString(),
      groupId: newMessage.groupId.toString(),
      senderId: newMessage.senderId ? newMessage.senderId._id.toString() : null,
      senderName: newMessage.senderId ? newMessage.senderId.username : null,
      content: newMessage.content,
      isAI: newMessage.isAI,
      type: newMessage.type,
      aiMetadata: newMessage.aiMetadata,
      replyTo: newMessage.replyTo,
      reactions: newMessage.reactions,
      isEdited: newMessage.isEdited,
      isDeleted: newMessage.isDeleted,
      timestamp: newMessage.timestamp,
      createdAt: newMessage.createdAt,
      updatedAt: newMessage.updatedAt,
    };

    return NextResponse.json(transformedMessage, { status: 201 });
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}