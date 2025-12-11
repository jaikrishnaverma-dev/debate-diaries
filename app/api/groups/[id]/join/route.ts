import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Group from '@/models/Group';

// POST request to join a group
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const groupId = resolvedParams.id;

    await connectDB();

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }


    // Find the group by ID
    const group = await (Group as any).findById(groupId);

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    // Check if user is already a member
    const isAlreadyMember = group.members.some(
      (member: any) => member.userId.toString() === user.id && member.isActive
    );

    if (isAlreadyMember) {
      return NextResponse.json({ error: 'You are already a member of this group' }, { status: 400 });
    }

    // Check if the group is public
    if (!group.privacy.isPublic) {
      return NextResponse.json({ error: 'This is a private group' }, { status: 400 });
    }

    // Add user to the group
    group.members.push({
      userId: user.id,
      role: 'member',
      joinedAt: new Date(),
      isActive: true,
    });

    // Update active members count
    group.stats.activeMembers = group.members.filter(
      (m: any) => m.isActive
    ).length;

    await group.save();

    return NextResponse.json({
      message: 'Successfully joined the group',
      group: {
        _id: group._id,
        name: group.name,
        description: group.description,
        category: group.category,
        privacy: group.privacy,
        stats: group.stats,
      },
    });
  } catch (error) {
    console.error('Error joining group:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}