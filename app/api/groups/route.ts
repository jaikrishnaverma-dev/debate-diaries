import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Group from '@/models/Group';

// GET request handler for user's groups
export async function GET(req: NextRequest) {
  try {
    // Parse URL to determine if it's for user's groups or discovery
    const { pathname } = new URL(req.url);

    if (pathname.endsWith('/discover')) {
      return await getDiscoverGroups();
    } else {
      return await getUserGroups(req);
    }
  } catch (error) {
    console.error('Error in GET /api/groups:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function getUserGroups(req: NextRequest) {
  await connectDB();

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Get groups where the user is a member
  const userGroups = await (Group as any).find({
    'members.userId': user.id,
    'members.isActive': true
  }).select('name description category privacy stats createdAt');

  return NextResponse.json(userGroups);
}

async function getDiscoverGroups() {
  await connectDB();

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Get public groups that the user is not already a member of
  const publicGroups = await (Group as any).find({
    'privacy.isPublic': true,
    'members.userId': { $ne: user.id }
  }).select('name description category privacy stats createdAt');

  return NextResponse.json(publicGroups);
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, category, privacy } = await req.json();

    // Validate required fields
    if (!name || !category) {
      return NextResponse.json(
        { error: 'Name and category are required' },
        { status: 400 }
      );
    }

    // Check if group name already exists
    const existingGroup = await (Group as any).findOne({ name });
    if (existingGroup) {
      return NextResponse.json(
        { error: 'A group with this name already exists' },
        { status: 400 }
      );
    }

    // Create new group
    const newGroup = new Group({
      name: name.trim(),
      description: description?.trim() || '',
      category,
      privacy: {
        isPublic: privacy?.isPublic ?? true,
        requireApproval: privacy?.isPublic ? false : true,
      },
      members: [{
        userId: user.id,
        role: 'admin',
        joinedAt: new Date(),
        isActive: true,
      }],
      settings: {
        aiEnabled: true,
        aiStrictness: 'moderate',
        allowImages: true,
        allowFiles: false,
        maxMembers: 1000,
      },
      stats: {
        totalMessages: 0,
        totalFactChecks: 0,
        activeMembers: 1,
      },
      createdBy: user.id,
    });

    await newGroup.save();

    return NextResponse.json({
      message: 'Group created successfully',
      group: {
        _id: newGroup._id,
        name: newGroup.name,
        description: newGroup.description,
        category: newGroup.category,
        privacy: newGroup.privacy,
        stats: newGroup.stats,
        createdAt: newGroup.createdAt,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating group:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}