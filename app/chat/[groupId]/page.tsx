'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { useCoAgent, useCopilotAction, useCopilotChat } from '@copilotkit/react-core';
import Message from '@/components/chat/Message';
import GroupHeader from '@/components/chat/GroupHeader';
import { Message as MessageType } from '@/types/message';

export default function ChatPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const groupId = params.groupId as string;

  const [messages, setMessages] = useState<MessageType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userInput, setUserInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingInterval = useRef<NodeJS.Timeout | null>(null);

  // Use co-agent to read group context to the AI
  // CopilotKit types vary; cast options to any to avoid build-time type errors
  useCoAgent({
    name: "chatContext",
    content: {
      groupId,
      groupName: "Current Group",
      participants: "Group Members",
      currentUserId: (session?.user as any)?.id,
    },
    instruction: "This is the current group information for the AI assistant",
  } as any);

  // Use co-agent to read messages to the AI
  // CopilotKit types vary; cast options to any to avoid build-time type errors
  useCoAgent({
    name: "chatMessages",
    content: messages,
    instruction: "These are the chat messages in the current group",
  } as any);

  // Define the fact-checking action for the AI
  useCopilotAction({
    name: 'factCheckMessage',
    description: 'Analyze and fact-check the last message in the chat',
    parameters: [
      {
        name: 'claim',
        type: 'string',
        description: 'The claim from the message that needs fact-checking',
      },
      {
        name: 'messageId',
        type: 'string',
        description: 'The ID of the message that contains the claim',
      },
    ],
    handler: async ({ claim, messageId }) => {
      // This action would be triggered by the AI when it detects a claim needing fact-checking
      console.log(`AI is fact-checking: ${claim} from message ${messageId}`);

      // In a real implementation, this would call the factCheckClaim action
      // and update the UI with the results
    },
    render: 'Fact-checking message...',
  });

  // Fetch initial messages
  useEffect(() => {
    if (!(session && (session.user as any)?.id) || !groupId) return;

    const fetchMessages = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/messages?groupId=${groupId}`);
        if (response.ok) {
          const data = await response.json();
          setMessages(data);
        } else {
          setError('Failed to load messages');
        }
      } catch (err) {
        setError('Error loading messages');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [session, groupId]);

  // Set up polling for new messages (as a fallback to websocket)
  useEffect(() => {
    if (!groupId) return;

    // Poll for new messages every 5 seconds
    pollingInterval.current = setInterval(async () => {
      try {
        const response = await fetch(`/api/messages?groupId=${groupId}`);
        if (response.ok) {
          const data = await response.json();
          setMessages(data);
        }
      } catch (err) {
        console.error('Error polling for messages:', err);
      }
    }, 5000); // Poll every 5 seconds

    return () => {
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
      }
    };
  }, [groupId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          groupId,
          content: userInput,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send message');
      }

      // After sending, refresh messages to include the new one
      const newMessagesResponse = await fetch(`/api/messages?groupId=${groupId}`);
      if (newMessagesResponse.ok) {
        const data = await newMessagesResponse.json();
        setMessages(data);
      }

      // Clear the input after sending
      setUserInput('');
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err instanceof Error ? err.message : 'Failed to send message');
    }
  };

  // Use the copilot chat context to enable chat functionality
  useCopilotChat();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-gray-600">Loading chat...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)]">
      <GroupHeader groupId={groupId} />

      <div className="flex-1 overflow-y-auto p-4 bg-gray-100">
        <div className="max-w-4xl mx-auto">
          {messages.map((message) => (
            <Message key={message._id} message={message} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 p-4">
        <div className="max-w-4xl mx-auto">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type a message..."
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSendMessage}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}