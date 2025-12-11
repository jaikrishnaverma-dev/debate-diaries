import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcrypt';

export async function POST(request: Request) {
  try {
    await connectDB();
    const { username, email, password } = await request.json();

    const existingUser = await (User as any).findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await (User as any).create({
      username,
      email,
      passwordHash: hashedPassword,
      profile: { interests: [] },
      reputation: { score: 0, accurateStatements: 0, correctedStatements: 0, helpfulContributions: 0 },
      settings: { emailNotifications: true, pushNotifications: true, aiStrictness: 'moderate' },
    });

    return NextResponse.json({ user: { id: user._id, username: user.username, email: user.email } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
