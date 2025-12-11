# AI Debate Platform - Quick Build Guide
## Mobile-First Community Platform with AI Fact-Checking

---

## 🎯 PROJECT SUMMARY

Build a mobile-friendly debate platform where users chat in groups with an AI agent that fact-checks claims in real-time, corrects misinformation, and provides credible sources.

**Tech Stack**: Next.js + CopilotKit + MongoDB + Socket.io + OpenAI + Tailwind CSS

---

## 📱 MOBILE-FIRST DESIGN REQUIREMENTS

### Responsive Breakpoints
- **Mobile**: 320px - 640px (primary focus)
- **Tablet**: 641px - 1024px
- **Desktop**: 1025px+

### Mobile UX Priorities
- Touch-friendly buttons (min 44px height)
- Single column layouts on mobile
- Bottom navigation bar for easy thumb reach
- Swipe gestures for navigation
- Pull-to-refresh for message updates
- Optimized image loading
- Offline message queuing
- Progressive Web App (PWA) capability

### Tailwind Mobile Classes
Use responsive prefixes: `sm:`, `md:`, `lg:`, `xl:`
Example: `class="w-full md:w-1/2 lg:w-1/3"`

---

## 🏗️ PROJECT MODULES

### Module 1: Authentication System
**Purpose**: User signup, login, session management

**Pages**:
- `/auth/signup` - Registration form
- `/auth/login` - Login form  
- `/auth/forgot-password` - Password reset

**Components**:
- `AuthForm` - Reusable form with validation
- `SocialLogin` - Google/GitHub OAuth buttons
- `ProtectedRoute` - Wrapper for authenticated pages

**Mobile Features**:
- Auto-focus on first input
- Show/hide password toggle
- Remember device option
- Biometric login (future)

---

### Module 2: User Dashboard
**Purpose**: Home screen after login, group overview

**Pages**:
- `/dashboard` - Main landing page

**Components**:
- `GroupList` - Grid/list of user's groups
- `ActivityFeed` - Recent fact-checks and debates
- `QuickStats` - User reputation and stats
- `SearchBar` - Find groups and users

**Mobile Layout**:
- Card-based grid (1 column mobile, 2 tablet, 3 desktop)
- Sticky search bar at top
- Bottom tab navigation (Home, Groups, Profile, Settings)
- Floating action button for "Create Group"

---

### Module 3: Group Management
**Purpose**: Create, join, manage groups

**Pages**:
- `/groups/new` - Create group form
- `/groups/[id]` - Group details page
- `/groups/[id]/settings` - Admin settings
- `/groups/discover` - Browse public groups

**Components**:
- `GroupCard` - Display group info
- `CreateGroupForm` - Multi-step form
- `MemberList` - Show group members
- `InviteModal` - Invite users to group
- `GroupSettings` - Privacy, AI config

**Mobile Features**:
- Swipe to delete members (admin only)
- Pull down to refresh group list
- Bottom sheet for group settings
- Category filter chips (horizontal scroll)

---

### Module 4: Chat Interface
**Purpose**: Real-time messaging with AI

**Pages**:
- `/chat/[groupId]` - Main chat screen
- `/chat/dm/[userId]` - Direct message with AI

**Components**:
- `ChatWindow` - Message list container
- `MessageBubble` - Individual message
- `MessageInput` - Text input with send button
- `CopilotChatWrapper` - CopilotKit integration
- `TypingIndicator` - "AI is typing..."
- `MessageReactions` - Like/agree/disagree buttons
- `ThreadView` - Nested replies
- `FactCheckBadge` - Visual indicator on corrected messages

**Mobile Layout**:
```
┌─────────────────────┐
│ Group Name    [⋮]   │ ← Header (sticky)
├─────────────────────┤
│                     │
│  Message Bubbles    │ ← Scrollable area
│  (with AI replies)  │
│                     │
├─────────────────────┤
│ [Type message...] ⬆ │ ← Fixed bottom input
└─────────────────────┘
```

**Mobile Features**:
- Auto-scroll to latest message
- Tap to reply (shows thread)
- Long press for message options (copy, report)
- Swipe left on message to reply
- Image preview before sending
- Voice message recording (future)

---

### Module 5: AI Fact-Checking Engine
**Purpose**: CopilotKit integration for real-time fact-checking

**Components**:
- `AIProvider` - CopilotKit context wrapper
- `FactCheckHandler` - Monitors messages for claims
- `SourceCard` - Display credible sources
- `ConfidenceIndicator` - Visual confidence score
- `MythBusterPanel` - Show common myths

**CopilotKit Actions**:
1. `factCheckClaim` - Verify statements
2. `searchSources` - Find proof
3. `analyzeDebate` - Summarize discussion
4. `correctStatement` - Post AI correction
5. `getBustedMyths` - Show frequent corrections

**Mobile Considerations**:
- Collapsible source cards
- Swipeable between sources
- Bottom sheet for full fact-check details
- Toast notifications for new corrections

---

### Module 6: Analytics Dashboard
**Purpose**: View debate stats and trends

**Pages**:
- `/analytics/overview` - Platform-wide stats
- `/analytics/group/[id]` - Group-specific metrics

**Components**:
- `StatsCard` - Display single metric
- `DebateChart` - Activity over time (Recharts)
- `TopMyths` - Most corrected claims
- `LeaderBoard` - Top contributors

**Mobile Layout**:
- Vertical scrolling cards
- Horizontal scroll for charts
- Tap chart for full-screen view
- Simplified metrics on mobile (fewer numbers)

---

### Module 7: User Profile
**Purpose**: Manage account and preferences

**Pages**:
- `/profile/[userId]` - Public profile
- `/profile/edit` - Edit own profile
- `/settings` - App preferences

**Components**:
- `ProfileHeader` - Avatar, bio, stats
- `ReputationScore` - Visual reputation display
- `ActivityHistory` - Recent debates
- `SettingsPanel` - Toggle preferences

**Mobile Features**:
- Avatar upload from camera/gallery
- Segmented controls for tabs
- Native-like switches and toggles

---

## 🔄 CORE USER FLOWS

### Flow 1: New User Onboarding
```
1. Land on homepage
2. Click "Sign Up" → Mobile-optimized form
3. Enter email, password, username
4. Verify email (check inbox)
5. Complete profile (interests selection)
6. See suggested groups based on interests
7. Join first group
8. Receive welcome message from AI
9. See tutorial overlay explaining AI fact-checking
10. Start first conversation
```

### Flow 2: Creating & Joining Group
```
1. From dashboard, tap "+" FAB button
2. Choose "Create Group" or "Join Group"
3. If creating:
   - Enter name, description
   - Select category (Science, Politics, etc.)
   - Set privacy (Public/Private)
   - Configure AI strictness level
   - Tap "Create"
4. If joining:
   - Browse discover page
   - Filter by category
   - Tap group card
   - Review details
   - Tap "Join" or "Request to Join" (if private)
5. Redirected to group chat
6. AI sends welcome message explaining rules
```

### Flow 3: Sending Message & Getting Fact-Checked
```
1. User in group chat
2. Type message: "The Earth is flat"
3. Tap send button
4. Message appears in chat immediately
5. AI receives message via CopilotKit context
6. AI detects questionable claim (within 2 seconds)
7. "AI is typing..." indicator appears
8. AI searches web for sources (3-5 seconds)
9. AI posts reply tagging original message:
   "🔍 Fact-Check: This statement is incorrect.
   
   The Earth is an oblate spheroid (slightly flattened sphere).
   
   Evidence:
   📚 NASA - Earth Shape and Size
   📚 National Geographic - Earth's Structure
   
   Confidence: 99%"
10. User sees notification
11. Other group members see correction
12. User reputation score adjusted
13. Fact-check saved to database
```

### Flow 4: Viewing Debate Analytics
```
1. From group chat, tap menu (⋮)
2. Select "Analytics"
3. See group stats:
   - Total messages
   - Active members
   - Fact-checks this week
   - Top topics discussed
4. Scroll to "Busted Myths" section
5. Tap a myth to see all corrections
6. Share myth to social media (future)
```

### Flow 5: Mobile Navigation Pattern
```
Bottom Navigation Bar (always visible):
┌─────────┬─────────┬─────────┬─────────┐
│  Home   │ Groups  │   AI    │ Profile │
│   🏠    │   💬    │   🤖    │   👤    │
└─────────┴─────────┴─────────┴─────────┘

- Home: Dashboard with activity feed
- Groups: List of joined groups
- AI: Direct chat with AI agent
- Profile: User settings and stats
```

---

## 🎨 COMPONENT STRUCTURE

### Shared Components (used everywhere)
```
components/
├── ui/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── Avatar.tsx
│   ├── Badge.tsx
│   ├── Modal.tsx
│   └── BottomSheet.tsx (mobile)
├── layout/
│   ├── Header.tsx
│   ├── Sidebar.tsx (desktop only)
│   ├── BottomNav.tsx (mobile only)
│   └── Container.tsx
└── common/
    ├── Loading.tsx
    ├── ErrorBoundary.tsx
    └── EmptyState.tsx
```

### Feature-Specific Components
```
components/
├── auth/
│   ├── AuthForm.tsx
│   └── SocialLogin.tsx
├── chat/
│   ├── ChatWindow.tsx
│   ├── MessageBubble.tsx
│   ├── MessageInput.tsx
│   ├── ThreadView.tsx
│   └── TypingIndicator.tsx
├── groups/
│   ├── GroupCard.tsx
│   ├── GroupList.tsx
│   ├── CreateGroupForm.tsx
│   └── MemberList.tsx
├── ai/
│   ├── CopilotWrapper.tsx
│   ├── FactCheckBadge.tsx
│   ├── SourceCard.tsx
│   └── ConfidenceBar.tsx
└── analytics/
    ├── StatsCard.tsx
    ├── DebateChart.tsx
    └── MythList.tsx
```

---

## 📐 MOBILE LAYOUT PATTERNS

### Pattern 1: List View (Groups, Messages)
```
Mobile (320-640px):
- Single column
- Full width cards
- Vertical scroll
- Pull to refresh

Tablet (641-1024px):
- Two columns
- Grid layout
- More padding

Desktop (1025px+):
- Three columns
- Sidebar navigation
- More information density
```

### Pattern 2: Chat Interface
```
Mobile:
- Full screen chat
- Back button top-left
- Fixed input at bottom
- 60px bottom padding (keyboard space)
- Floating scroll-to-bottom button

Desktop:
- Split view (groups list | chat)
- Member sidebar on right
- More visible UI controls
```

### Pattern 3: Forms
```
Mobile:
- Vertical stacking
- Full width inputs
- Large touch targets
- Bottom sheet for pickers
- Native keyboard handling

Desktop:
- Two-column layout
- Inline validation
- Modal dialogs
```

---

## 🔧 IMPLEMENTATION STEPS

### Step 1: Project Setup (Day 1)
```
1. Create Next.js app: npx create-next-app@latest
2. Install dependencies:
   - CopilotKit packages
   - MongoDB/Mongoose
   - NextAuth.js
   - Socket.io
   - Tailwind + shadcn/ui
3. Configure TypeScript
4. Set up environment variables
5. Initialize Git repository
```

### Step 2: Database & Auth (Days 2-3)
```
1. Create MongoDB schemas (User, Group, Message, FactCheck)
2. Set up Mongoose connection
3. Implement NextAuth configuration
4. Build login/signup pages (mobile-first)
5. Create protected route wrapper
6. Test authentication flow
```

### Step 3: CopilotKit Integration (Days 4-5)
```
1. Wrap app with CopilotKit Provider
2. Create API route for CopilotKit Runtime
3. Define custom actions (factCheckClaim, searchSources)
4. Test AI responses in isolated component
5. Implement context sharing with useCopilotReadable
```

### Step 4: Chat System (Days 6-10)
```
1. Set up Socket.io server and client
2. Build ChatWindow component (mobile-first)
3. Implement MessageBubble with variants (user/AI)
4. Create MessageInput with validation
5. Add real-time message broadcasting
6. Integrate CopilotChat component
7. Implement message threading
8. Add typing indicators
9. Test on mobile devices
```

### Step 5: Group Management (Days 11-13)
```
1. Build group creation form
2. Implement group discovery page
3. Create group settings panel
4. Add member management features
5. Implement join/leave functionality
6. Test group permissions
```

### Step 6: AI Fact-Checking (Days 14-18)
```
1. Integrate web search API (Tavily)
2. Implement claim detection logic
3. Build fact-checking workflow
4. Create SourceCard component
5. Add confidence scoring
6. Implement correction posting
7. Test with various claims
8. Fine-tune AI prompts
```

### Step 7: Mobile Optimization (Days 19-21)
```
1. Test all pages on mobile devices
2. Optimize touch targets
3. Add swipe gestures
4. Implement pull-to-refresh
5. Add bottom navigation
6. Test responsive layouts
7. Optimize performance (lazy loading, code splitting)
8. Add PWA manifest
```

### Step 8: Analytics Dashboard (Days 22-24)
```
1. Aggregate fact-check data
2. Build stats cards
3. Integrate Recharts for visualizations
4. Create leaderboard
5. Implement myth tracking
6. Make responsive for mobile
```

### Step 9: Testing & Polish (Days 25-28)
```
1. Write unit tests for key functions
2. Test all user flows end-to-end
3. Test on multiple devices
4. Fix bugs and edge cases
5. Optimize performance
6. Add loading states
7. Improve error handling
```

### Step 10: Deployment (Days 29-30)
```
1. Set up Vercel project
2. Configure environment variables
3. Deploy to production
4. Set up MongoDB Atlas
5. Configure domain
6. Test production build
7. Monitor errors with Sentry
```

---

## 📱 MOBILE-SPECIFIC FEATURES

### Touch Gestures
- **Swipe right** on message → Reply
- **Swipe left** on member → Remove (admin)
- **Pull down** on chat → Refresh messages
- **Long press** on message → Show options
- **Pinch zoom** on images → Enlarge

### Native Features
- **Camera access** → Upload profile picture
- **Push notifications** → New messages, fact-checks
- **Share API** → Share groups, debates
- **Haptic feedback** → Button taps, actions
- **Deep linking** → Open specific group from notification

### Progressive Web App (PWA)
- **Install prompt** → Add to home screen
- **Offline mode** → Queue messages when offline
- **Background sync** → Send queued messages when online
- **App icon** → Custom icon on home screen

---

## 🎯 SUCCESS CHECKLIST

### Mobile Responsiveness ✓
- [ ] All pages work on 320px width
- [ ] Touch targets minimum 44px
- [ ] No horizontal scrolling (except intentional)
- [ ] Keyboard doesn't break layout
- [ ] Images load optimized for mobile
- [ ] Fonts readable on small screens

### Core Features ✓
- [ ] User can sign up and login
- [ ] User can create and join groups
- [ ] User can send messages in real-time
- [ ] AI fact-checks claims automatically
- [ ] AI provides credible sources
- [ ] Users see corrections immediately
- [ ] Dashboard shows stats and analytics

### Performance ✓
- [ ] Pages load under 3 seconds
- [ ] AI responds within 10 seconds
- [ ] No layout shift during load
- [ ] Smooth scrolling on mobile
- [ ] Optimized images (WebP format)

### User Experience ✓
- [ ] Intuitive navigation
- [ ] Clear visual hierarchy
- [ ] Helpful error messages
- [ ] Loading indicators
- [ ] Empty states for no data
- [ ] Confirmation before destructive actions

---

## 📚 KEY RESOURCES

**Next.js Docs**: https://nextjs.org/docs
**CopilotKit Docs**: https://docs.copilotkit.ai
**Tailwind CSS**: https://tailwindcss.com/docs
**shadcn/ui**: https://ui.shadcn.com
**MongoDB Docs**: https://www.mongodb.com/docs
**Socket.io Guide**: https://socket.io/docs

---

This guide provides your AI agent with a clear, step-by-step blueprint focused on building a mobile-first platform with proper module organization and user flows.