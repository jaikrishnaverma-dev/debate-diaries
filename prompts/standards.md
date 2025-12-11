# AI Debate Platform - MongoDB Schema & Project Standards

## 📊 MONGODB DATABASE SCHEMA

### Collection 1: users
**Purpose**: Store all user accounts and profiles

```
{
  _id: ObjectId,
  username: String (unique, required, 3-30 chars),
  email: String (unique, required, valid email),
  passwordHash: String (required, bcrypt hashed),
  
  profile: {
    avatar: String (URL to image),
    bio: String (max 500 chars),
    interests: [String] (array of topics: "Science", "Politics", etc.),
    location: String (optional)
  },
  
  reputation: {
    score: Number (default: 0, can be negative),
    accurateStatements: Number (default: 0),
    correctedStatements: Number (default: 0),
    helpfulContributions: Number (default: 0)
  },
  
  settings: {
    emailNotifications: Boolean (default: true),
    pushNotifications: Boolean (default: true),
    aiStrictness: String (default: "moderate", values: "strict"/"moderate"/"relaxed")
  },
  
  role: String (default: "member", values: "member"/"moderator"/"admin"),
  
  isActive: Boolean (default: true),
  isVerified: Boolean (default: false),
  lastActive: Date (auto-update on activity),
  createdAt: Date (auto-generated),
  updatedAt: Date (auto-generated)
}
```

**Indexes**:
- `username: 1` (unique)
- `email: 1` (unique)
- `reputation.score: -1` (for leaderboards)
- `createdAt: -1` (for sorting)

---

### Collection 2: groups
**Purpose**: Store group/community information

```
{
  _id: ObjectId,
  name: String (required, 3-100 chars),
  description: String (max 1000 chars),
  category: String (required, values: "Science"/"Politics"/"History"/"Technology"/"Health"/"General"),
  
  privacy: {
    isPublic: Boolean (default: true),
    requireApproval: Boolean (default: false for public, true for private)
  },
  
  members: [{
    userId: ObjectId (ref: users),
    role: String (values: "admin"/"moderator"/"member"),
    joinedAt: Date,
    isActive: Boolean (default: true)
  }],
  
  settings: {
    aiEnabled: Boolean (default: true),
    aiStrictness: String (default: "moderate"),
    allowImages: Boolean (default: true),
    allowFiles: Boolean (default: false),
    maxMembers: Number (default: 1000)
  },
  
  stats: {
    totalMessages: Number (default: 0),
    totalFactChecks: Number (default: 0),
    activeMembers: Number (default: 1)
  },
  
  avatar: String (URL to group image),
  tags: [String] (searchable keywords),
  
  createdBy: ObjectId (ref: users),
  createdAt: Date,
  updatedAt: Date,
  lastActivity: Date (last message timestamp)
}
```

**Indexes**:
- `name: 1` (for search)
- `category: 1` (for filtering)
- `privacy.isPublic: 1` (for discovery)
- `members.userId: 1` (for user's groups lookup)
- `lastActivity: -1` (for sorting active groups)
- `tags: 1` (for search)

---

### Collection 3: messages
**Purpose**: Store all chat messages (user and AI)

```
{
  _id: ObjectId,
  groupId: ObjectId (ref: groups, required),
  senderId: ObjectId (ref: users, null if AI),
  
  type: String (values: "text"/"image"/"file"/"system"/"ai_correction"),
  content: String (required, max 5000 chars),
  
  isAI: Boolean (default: false),
  
  replyTo: {
    messageId: ObjectId (ref: messages),
    preview: String (first 100 chars of original message)
  },
  
  mentions: [ObjectId] (ref: users, array of mentioned user IDs),
  
  aiMetadata: {
    isFactCheck: Boolean (default: false),
    claim: String (the claim being fact-checked),
    verdict: String (values: "true"/"false"/"misleading"/"unverified"),
    confidence: Number (0-100),
    sources: [{
      title: String,
      url: String,
      snippet: String,
      credibility: String (values: "high"/"medium"/"low")
    }],
    correctedMessageId: ObjectId (ref: original message being corrected)
  },
  
  reactions: [{
    userId: ObjectId (ref: users),
    type: String (values: "helpful"/"agree"/"disagree"/"insightful"),
    timestamp: Date
  }],
  
  attachments: [{
    type: String (values: "image"/"file"),
    url: String,
    name: String,
    size: Number (bytes)
  }],
  
  isEdited: Boolean (default: false),
  editedAt: Date,
  
  isDeleted: Boolean (default: false),
  deletedAt: Date,
  
  timestamp: Date (auto-generated, indexed for sorting),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `groupId: 1, timestamp: -1` (compound, for fetching group messages)
- `senderId: 1, timestamp: -1` (for user's message history)
- `aiMetadata.isFactCheck: 1` (for fact-check queries)
- `aiMetadata.correctedMessageId: 1` (for finding corrections)
- `timestamp: -1` (for chronological ordering)

---

### Collection 4: factchecks
**Purpose**: Dedicated collection for fact-check analytics

```
{
  _id: ObjectId,
  groupId: ObjectId (ref: groups, required),
  originalMessageId: ObjectId (ref: messages, required),
  correctionMessageId: ObjectId (ref: messages, required),
  
  claim: String (required, the statement being checked),
  verdict: String (required, values: "true"/"false"/"misleading"/"unverified"),
  confidence: Number (required, 0-100),
  
  sources: [{
    title: String,
    url: String,
    snippet: String,
    credibility: String
  }],
  
  category: String (values: "Science"/"Politics"/"History"/"Health"/"General"),
  
  originalAuthor: ObjectId (ref: users),
  
  userFeedback: [{
    userId: ObjectId (ref: users),
    helpful: Boolean,
    comment: String (optional),
    timestamp: Date
  }],
  
  viewCount: Number (default: 0),
  shareCount: Number (default: 0),
  
  timestamp: Date,
  createdAt: Date
}
```

**Indexes**:
- `groupId: 1, timestamp: -1` (group fact-checks)
- `claim: text` (full-text search on claims)
- `verdict: 1` (filter by verdict)
- `category: 1` (filter by topic)
- `originalAuthor: 1` (user's corrections)

---

### Collection 5: notifications
**Purpose**: Store user notifications

```
{
  _id: ObjectId,
  userId: ObjectId (ref: users, required),
  
  type: String (required, values: "message"/"fact_check"/"mention"/"group_invite"/"reply"),
  
  data: {
    groupId: ObjectId (ref: groups),
    messageId: ObjectId (ref: messages),
    fromUserId: ObjectId (ref: users),
    text: String (notification preview)
  },
  
  isRead: Boolean (default: false),
  readAt: Date,
  
  createdAt: Date (indexed for sorting)
}
```

**Indexes**:
- `userId: 1, isRead: 1, createdAt: -1` (compound, for user's unread notifications)
- `createdAt: -1` (for cleanup of old notifications)

---

### Collection 6: sessions (NextAuth)
**Purpose**: Manage user sessions (handled by NextAuth.js)

```
{
  _id: ObjectId,
  userId: ObjectId (ref: users),
  sessionToken: String (unique),
  expires: Date,
  createdAt: Date
}
```

**Indexes**:
- `sessionToken: 1` (unique)
- `userId: 1`
- `expires: 1` (for cleanup)

---

## 🔗 RELATIONSHIPS OVERVIEW

```
users (1) ←→ (many) groups.members
users (1) ←→ (many) messages
groups (1) ←→ (many) messages
messages (1) ←→ (1) messages (replies)
messages (1) ←→ (1) factchecks
users (1) ←→ (many) notifications
```

---

## 📋 PROJECT CODING STANDARDS

### 1. File & Folder Structure

```
project-root/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth route group
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (dashboard)/              # Protected routes group
│   │   ├── dashboard/page.tsx
│   │   ├── groups/
│   │   │   ├── page.tsx
│   │   │   ├── [id]/page.tsx
│   │   │   └── new/page.tsx
│   │   └── chat/[groupId]/page.tsx
│   ├── api/                      # API routes
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── copilotkit/route.ts
│   │   ├── groups/route.ts
│   │   └── messages/route.ts
│   ├── layout.tsx                # Root layout
│   └── globals.css               # Global styles
│
├── components/                   # React components
│   ├── ui/                       # Reusable UI (shadcn/ui)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   └── card.tsx
│   ├── chat/                     # Chat-specific components
│   │   ├── ChatWindow.tsx
│   │   ├── MessageBubble.tsx
│   │   └── MessageInput.tsx
│   ├── groups/                   # Group components
│   ├── layout/                   # Layout components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── BottomNav.tsx
│   └── providers/                # Context providers
│       ├── CopilotProvider.tsx
│       └── AuthProvider.tsx
│
├── lib/                          # Utility functions
│   ├── db.ts                     # MongoDB connection
│   ├── auth.ts                   # Auth helpers
│   ├── copilotkit.ts             # CopilotKit config
│   └── utils.ts                  # Generic utilities
│
├── models/                       # Mongoose models
│   ├── User.ts
│   ├── Group.ts
│   ├── Message.ts
│   └── FactCheck.ts
│
├── hooks/                        # Custom React hooks
│   ├── useAuth.ts
│   ├── useGroups.ts
│   └── useMessages.ts
│
├── types/                        # TypeScript types
│   ├── user.ts
│   ├── group.ts
│   └── message.ts
│
├── actions/                      # CopilotKit custom actions
│   ├── factCheck.ts
│   ├── searchSources.ts
│   └── analyzeDebate.ts
│
└── config/                       # Configuration files
    ├── site.ts
    └── constants.ts
```

---

### 2. Naming Conventions

**Files**:
- Components: `PascalCase.tsx` (e.g., `ChatWindow.tsx`)
- Utilities: `camelCase.ts` (e.g., `formatDate.ts`)
- API routes: `route.ts` (Next.js convention)
- Pages: `page.tsx` (Next.js convention)

**Variables & Functions**:
- Variables: `camelCase` (e.g., `userId`, `groupName`)
- Functions: `camelCase` (e.g., `getUserById`, `formatMessage`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `MAX_MESSAGE_LENGTH`)
- Components: `PascalCase` (e.g., `ChatWindow`, `MessageBubble`)

**Database**:
- Collections: `lowercase plural` (e.g., `users`, `groups`, `messages`)
- Fields: `camelCase` (e.g., `userId`, `createdAt`)

**CSS Classes** (Tailwind):
- Use utility classes: `flex items-center justify-between`
- Custom classes: `kebab-case` (e.g., `message-bubble`, `chat-input`)

---

### 3. TypeScript Standards

**Always use strict types**:
```typescript
// ✅ Good
interface User {
  id: string;
  username: string;
  email: string;
}

// ❌ Bad
const user: any = {...}
```

**Define types in separate files**:
```typescript
// types/user.ts
export interface User {
  _id: string;
  username: string;
  email: string;
  profile: UserProfile;
  reputation: UserReputation;
}

export interface UserProfile {
  avatar?: string;
  bio?: string;
  interests: string[];
}
```

**Use type-safe API responses**:
```typescript
// ✅ Good
async function getUser(id: string): Promise<User | null> {
  // implementation
}

// ❌ Bad
async function getUser(id) {
  // implementation
}
```

---

### 4. Code Quality Standards

**Component Structure**:
```typescript
// 1. Imports (grouped)
import React from 'react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

// 2. Types/Interfaces
interface Props {
  userId: string;
  onSubmit: (data: FormData) => void;
}

// 3. Component
export function MyComponent({ userId, onSubmit }: Props) {
  // 3a. Hooks
  const [data, setData] = useState<string>('');
  
  // 3b. Effects
  useEffect(() => {
    // logic
  }, [userId]);
  
  // 3c. Event handlers
  const handleClick = () => {
    // logic
  };
  
  // 3d. Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

**Error Handling**:
```typescript
// Always use try-catch for async operations
try {
  const user = await getUserById(id);
  if (!user) {
    throw new Error('User not found');
  }
  return user;
} catch (error) {
  console.error('Error fetching user:', error);
  return null;
}
```

**API Route Pattern**:
```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

export async function GET(req: NextRequest) {
  try {
    // 1. Authentication check
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // 2. Input validation
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID required' }, { status: 400 });
    }
    
    // 3. Business logic
    const user = await getUserById(id);
    
    // 4. Response
    return NextResponse.json({ user }, { status: 200 });
    
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
```

---

### 5. Performance Best Practices

**Image Optimization**:
```typescript
// Use Next.js Image component
import Image from 'next/image';

<Image
  src={user.avatar}
  alt={user.username}
  width={40}
  height={40}
  className="rounded-full"
  priority={false} // lazy load
/>
```

**Code Splitting**:
```typescript
// Use dynamic imports for heavy components
import dynamic from 'next/dynamic';

const ChatWindow = dynamic(() => import('@/components/chat/ChatWindow'), {
  loading: () => <LoadingSpinner />,
  ssr: false // disable SSR if needed
});
```

**Database Queries**:
```typescript
// ✅ Good - Use projections to limit fields
const user = await User.findById(id)
  .select('username email profile.avatar')
  .lean(); // convert to plain object

// ❌ Bad - Fetches all fields
const user = await User.findById(id);
```

**Pagination**:
```typescript
// Always paginate lists
const messages = await Message.find({ groupId })
  .sort({ timestamp: -1 })
  .limit(50)
  .skip(page * 50);
```

---

### 6. Security Standards

**Input Validation**:
```typescript
// Use Zod for validation
import { z } from 'zod';

const messageSchema = z.object({
  content: z.string().min(1).max(5000),
  groupId: z.string().length(24), // MongoDB ObjectId length
});

// Validate before processing
const result = messageSchema.safeParse(data);
if (!result.success) {
  return { error: result.error };
}
```

**Environment Variables**:
```typescript
// ✅ Good - Type-safe env vars
const config = {
  mongoUri: process.env.MONGODB_URI!,
  openaiKey: process.env.OPENAI_API_KEY!,
};

// Validate at startup
if (!config.mongoUri) {
  throw new Error('MONGODB_URI is required');
}
```

**API Route Protection**:
```typescript
// Always check authentication
const session = await getServerSession();
if (!session?.user?.id) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

// Check authorization
const group = await Group.findById(groupId);
const isMember = group.members.some(m => m.userId.toString() === session.user.id);
if (!isMember) {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}
```

---

### 7. Git Commit Standards

**Commit Message Format**:
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Build process, dependencies

**Examples**:
```
feat(chat): add real-time typing indicators

- Implemented Socket.io event for typing status
- Added TypingIndicator component
- Updated ChatWindow to display typing users

Closes #123

---

fix(auth): resolve session expiration issue

- Extended JWT token expiration to 30 days
- Added refresh token rotation
- Fixed auto-logout on inactive tabs

---

refactor(db): optimize message query performance

- Added compound index on groupId and timestamp
- Implemented cursor-based pagination
- Reduced query time from 2s to 200ms
```

---

### 8. Testing Standards

**Unit Tests** (for utilities):
```typescript
// lib/__tests__/utils.test.ts
import { formatDate } from '../utils';

describe('formatDate', () => {
  it('should format date correctly', () => {
    const date = new Date('2024-01-15');
    expect(formatDate(date)).toBe('Jan 15, 2024');
  });
});
```

**Component Tests**:
```typescript
// components/__tests__/Button.test.tsx
import { render, screen } from '@testing-library/react';
import { Button } from '../ui/button';

describe('Button', () => {
  it('should render with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
});
```

---

### 9. Documentation Standards

**Component Documentation**:
```typescript
/**
 * ChatWindow Component
 * 
 * Displays a real-time chat interface with AI fact-checking.
 * 
 * @param groupId - The ID of the group chat
 * @param userId - The current user's ID
 * @param onMessageSend - Callback when user sends a message
 * 
 * @example
 * <ChatWindow
 *   groupId="507f1f77bcf86cd799439011"
 *   userId="507f1f77bcf86cd799439012"
 *   onMessageSend={(msg) => console.log(msg)}
 * />
 */
export function ChatWindow({ groupId, userId, onMessageSend }: Props) {
  // implementation
}
```

**README Structure**:
```markdown
# Project Name

## Overview
Brief description

## Tech Stack
- Next.js 14
- CopilotKit
- MongoDB

## Getting Started
1. Clone repo
2. Install dependencies: `npm install`
3. Set up env vars (see .env.example)
4. Run dev server: `npm run dev`

## Project Structure
Explanation of folder structure

## Key Features
List of main features

## API Documentation
Link to API docs or inline examples

## Contributing
Guidelines for contributors
```

---

## ✅ QUALITY CHECKLIST

Before pushing code, ensure:

- [ ] All TypeScript types defined (no `any`)
- [ ] Error handling in place (try-catch)
- [ ] Input validation (Zod schemas)
- [ ] Authentication checks on protected routes
- [ ] Database queries optimized (indexes, projections)
- [ ] Mobile-responsive (test on 320px width)
- [ ] Proper loading states
- [ ] Meaningful error messages
- [ ] Code formatted (Prettier)
- [ ] No console.logs in production code
- [ ] Commit message follows convention
- [ ] Tests pass (if applicable)

