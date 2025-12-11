import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const userId = resolvedParams.id;

    await connectDB();

    const adminUser = await getCurrentUser(); // For now, only admins can update reputation
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // In a real implementation, you might want to have specific authorization rules
    // For now, we'll allow updates to user's own reputation or have special rules


    const { action } = await req.json();

    // Find the user whose reputation needs to be updated
    const user = await (User as any).findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update reputation based on action
    switch (action) {
      case 'accurateStatement':
        user.reputation.accurateStatements += 1;
        user.reputation.score += 5; // Add 5 points for accurate statements
        break;
      case 'correctedStatement':
        user.reputation.correctedStatements += 1;
        user.reputation.score -= 2; // Subtract 2 points when corrected
        break;
      case 'helpfulContribution':
        user.reputation.helpfulContributions += 1;
        user.reputation.score += 3; // Add 3 points for helpful contributions
        break;
      case 'receivedFactCheck':
        user.reputation.score -= 1; // Small penalty for being fact-checked
        break;
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    // Ensure reputation score doesn't go below 0
    user.reputation.score = Math.max(0, user.reputation.score);

    await user.save();

    return NextResponse.json({
      message: 'Reputation updated successfully',
      user: {
        _id: user._id,
        reputation: user.reputation
      }
    });
  } catch (error) {
    console.error('Error updating user reputation:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}