# AI-Powered Community Debate Platform - Technical Specification
## Powered by CopilotKit

## Project Overview

Build a community-driven platform where users engage in meaningful discussions with an AI agent that acts as a fact-checker and debate moderator. The platform leverages **CopilotKit** for seamless AI integration, enabling group conversations where AI actively monitors discussions, identifies inaccuracies, and provides evidence-based corrections to enhance debate quality and bust myths.

---

## Why CopilotKit?

CopilotKit provides a complete framework for integrating AI into your React/Next.js application with minimal setup. It handles:
- Built-in chat UI components
- Context management (reading application state)
- Custom actions (server-side AI functions)
- OpenAI integration out of the box
- Real-time streaming responses
- Message history management
- State synchronization between frontend and AI

This eliminates the need to build custom AI infrastructure from scratch.

---

## Core Features

### 1. User Management
- User registration and authentication using NextAuth.js
- User profiles with avatar, bio, interests, and debate statistics
- Role-based access control (Admin, Moderator, Member)
- User reputation score based on accurate statements

### 2. Chat System with CopilotKit
- **One-on-One Chat**: Direct messaging between user and AI agent using CopilotChat component
- **Group Chat**: Multi-user conversations with CopilotKit integrated
- AI agent automatically participates in all group conversations
- Real-time messaging using Socket.io for user-to-user + CopilotKit for AI responses
- Message threading and reply functionality
- Tag/mention system to reference users and AI
- Message reactions (helpful, agree, disagree)

### 3. AI Agent Intelligence (CopilotKit-Powered)
- **Active Monitoring**: AI reads all group messages through CopilotKit's context system
- **Fact-Checking Engine**: Custom CopilotKit actions detect and verify claims
- **Evidence-Based Corrections**: AI provides sources from web search
- **Contextual Awareness**: CopilotKit maintains full conversation history
- **Smart Reply System**: AI tags and replies to specific incorrect messages
- **Confidence Scoring**: Every correction includes confidence percentage
- **Multi-Source Citation**: References academic papers, news, verified sources
- **Debate Analysis**: Summarizes discussion points and identifies patterns

### 4. Community Features
- Create public or private groups
- Group discovery with search and filtering
- Topic-based categorization (Science, Politics, History, Technology, Health, etc.)
- Member management (invite, remove, role assignment)
- Group settings (AI behavior customization per group)
- Join requests for private groups
- Group statistics and engagement metrics

### 5. Myth Busting Dashboard
- Track frequently corrected misconceptions
- Display trending debates across platform
- Most fact-checked topics with visualizations
- User leaderboard showing accuracy rates
- Historical myth database
- Export debate summaries
- AI-generated insights on debate quality

---

## Technical Architecture

### Technology Stack

#### Frontend
- **Framework**: Next.js 14+ with App Router
- **UI Library**: React 18+
- **AI Integration**: CopilotKit (@copilotkit/react-core, @copilotkit/react-ui, @copilotkit/runtime)
- **Styling**: Tailwind CSS + shadcn/ui components for polished UI
- **State Management**: Zustand for global state + CopilotKit for AI state
- **Real-time**: Socket.io-client for peer messaging
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for analytics dashboard

#### Backend
- **API Framework**: Next.js API routes (App Router)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js with JWT
- **Real-time Server**: Socket.io server
- **AI Runtime**: CopilotKit Runtime with OpenAI
- **Web Search**: Tavily API or SerpAPI for fact verification
- **Caching**: Redis for performance optimization
- **File Storage**: AWS S3 or Cloudinary for user avatars

#### CopilotKit Components
- **CopilotKit Provider**: Wraps entire app for AI context
- **CopilotChat Component**: Pre-built chat interface
- **useCopilotAction**: Define custom AI actions
- **useCopilotReadable**: Share app state with AI
- **CopilotRuntime**: Backend API handler for AI requests

---

## Database Schema Design

### Collections Overview

#### Users Collection
Stores user account information, authentication details, profile data, reputation scores, and activity timestamps. Each user has unique username and email, password hash for security, and customizable profile with avatar and interests.

#### Groups Collection
Contains group metadata including name, description, category, privacy settings, member list with roles, creation info, and AI configuration settings like fact-check strictness level.

#### Messages Collection
Holds all chat messages with sender info (user or AI flag), group reference, content, reply threading, mentions, timestamp, and metadata for AI responses including confidence scores and source citations.

#### FactChecks Collection
Tracks all AI fact-checking activities linking original message to correction message, storing the claim, verdict (true/false/misleading/unverified), confidence level, sources used, and categorization.

#### DebateAnalytics Collection
Aggregates debate statistics per group including total messages, fact-checks performed, common topics discussed, user participation rates, and trending misconceptions.

---

## CopilotKit Integration Architecture

### How CopilotKit Works in This Project

**Frontend Flow**: CopilotKit Provider wraps the entire Next.js application, making AI context available everywhere. The CopilotChat component renders the chat interface with built-in features like typing indicators, message bubbles, and auto-scrolling. useCopilotReadable hooks provide real-time context to AI (current group, members, recent messages). useCopilotAction hooks define what AI can do (fact-check, search sources, analyze debates).

**Backend Flow**: CopilotKit Runtime API route handles all AI requests. Custom actions are defined server-side with parameters and handler functions. When AI needs to fact-check, it automatically calls the factCheckClaim action. Runtime connects to OpenAI API and manages conversation history. All AI responses stream in real-time back to frontend.

**Context Sharing**: The platform continuously feeds CopilotKit information about the current conversation through useCopilotReadable, including group details, participant list, message history, and user profiles. This allows AI to make contextually aware corrections.

### Custom CopilotKit Actions Needed

**Action 1: factCheckClaim** - Takes a claim and message ID as input, searches web for verification sources, analyzes claim authenticity using AI, saves result to database, returns verdict with confidence score and sources.

**Action 2: searchSources** - Accepts search query, uses web search API to find credible sources, ranks results by reliability (academic > government > established media), returns formatted source list with URLs and snippets.

**Action 3: analyzeDebateContext** - Takes group ID, retrieves recent messages from database, extracts key claims using AI, identifies debate patterns, returns summary with main topics and controversial points.

**Action 4: correctStatement** - Receives original message and correction data, posts AI reply tagging the original message, notifies all group members, updates fact-check database, adjusts user reputation scores.

**Action 5: getBustedMyths** - Fetches most commonly corrected myths in a group, aggregates fact-check history, returns ranked list with correction frequency.

**Action 6: suggestRelatedGroups** - Analyzes user interests and activity, finds similar groups, returns recommendations with relevance scores.

---

## Key Application Flows

### Flow 1: User Sends Message in Group Chat
User types message in group → Message saved to MongoDB → Broadcast to all members via Socket.io → CopilotKit receives message through context → AI analyzes content for questionable claims → If suspicious claim detected, AI triggers factCheckClaim action → Web search performed → Sources analyzed → AI generates correction with citations → Correction posted as reply tagging original message → Notification sent to group → Fact-check saved to database.

### Flow 2: New User Joins Platform
User registers account → Profile created in Users collection → AI suggests groups based on interests (using suggestRelatedGroups action) → User joins groups → Receives welcome message from AI explaining fact-checking features → User starts participating in debates.

### Flow 3: Group Debate Analysis
Admin requests debate summary → analyzeDebateContext action triggered → System retrieves last 50 messages from group → AI extracts claims and identifies patterns → Generates summary with key topics, most corrected claims, and participation stats → Dashboard displays visualizations → Users can explore specific fact-checks.

### Flow 4: Real-time Fact-Checking
Multiple users debating topic → AI monitors conversation in background → User makes potentially false statement → AI confidence threshold reached → factCheckClaim action executes → Sources searched and analyzed → AI posts inline correction within seconds → Original poster and group members receive notification → Debate continues with corrected information.

---

## CopilotKit Implementation Strategy

### Phase 1: Setup CopilotKit Foundation
Install CopilotKit packages, wrap Next.js app with CopilotKit Provider, create CopilotKit Runtime API route, configure OpenAI connection, test basic chat functionality with simple prompts.

### Phase 2: Build Context System
Implement useCopilotReadable hooks to share group data, member information, and message history with AI. Set up real-time context updates when messages arrive. Ensure AI always has current conversation state.

### Phase 3: Create Custom Actions
Define all six custom actions in CopilotKit Runtime with proper parameters and descriptions. Implement handler functions that connect to MongoDB and external APIs. Test each action independently before integration.

### Phase 4: Integrate Chat UI
Embed CopilotChat component in group chat interface, customize styling to match app design, add message threading support, implement reply tagging system, connect Socket.io for user messages alongside CopilotKit for AI messages.

### Phase 5: Build Fact-Checking Logic
Create AI prompt engineering system for detecting false claims, integrate web search API for source verification, implement confidence scoring algorithm, build citation formatter, add database persistence for fact-checks.

### Phase 6: Polish and Optimize
Add typing indicators, optimize AI response streaming, implement caching for repeated queries, fine-tune AI prompts for accuracy, add error handling for API failures, create fallback responses.

---

## Feature Development Priorities

### MVP Features (Must Have)
- User authentication and profiles
- Group creation and management
- Real-time chat with Socket.io
- CopilotKit integration with basic AI responses
- Fact-checking action with web search
- Message reply and tagging
- Simple dashboard showing recent activity

### Phase 2 Features (Should Have)
- Advanced fact-checking with confidence scores
- Multi-source citation system
- Debate analysis and summaries
- User reputation system
- Group discovery and search
- Analytics dashboard
- Notification system

### Phase 3 Features (Nice to Have)
- Voice/video chat
- Mobile app version
- AI personality customization per group
- Collaborative fact-checking (users vote)
- Browser extension
- Export conversation transcripts
- Advanced analytics with ML insights
- Integration with external fact-checking databases

---

## CopilotKit-Specific Best Practices

### Context Management
Always provide relevant context to AI through useCopilotReadable. Include only necessary information to avoid token limits. Update context in real-time as conversation evolves. Structure context data clearly with descriptive keys.

### Action Design
Keep action parameters simple and well-typed. Write clear descriptions for each action so AI knows when to use them. Implement proper error handling in action handlers. Return structured data that AI can easily communicate to users.

### Prompt Engineering
Craft system prompts that define AI personality as helpful fact-checker. Instruct AI to always cite sources and express confidence levels. Train AI to be respectful when correcting users. Teach AI to recognize debate context before intervening.

### Performance Optimization
Cache frequent AI requests to reduce API costs. Stream responses for better user experience. Implement rate limiting to prevent abuse. Use smaller models for simple tasks, GPT-4 for complex fact-checking.

### User Experience
Make AI presence feel natural, not intrusive. Show typing indicators when AI is processing. Display sources in expandable format. Allow users to provide feedback on AI corrections. Give users control over AI behavior in their groups.

---

## Security and Privacy Considerations

**Authentication Security**: Use secure JWT tokens with expiration, implement refresh token rotation, hash passwords with bcrypt, protect API routes with middleware.

**Data Privacy**: Store minimal personal information, allow users to delete their data, encrypt sensitive data at rest, comply with GDPR requirements.

**AI Safety**: Implement content moderation before AI processing, filter offensive language, prevent prompt injection attacks, rate limit AI requests per user.

**API Protection**: Secure OpenAI API keys in environment variables, never expose keys in frontend code, implement IP whitelisting for APIs, monitor for unusual usage patterns.

**Message Security**: Sanitize user inputs to prevent XSS, validate all data before database storage, implement optional end-to-end encryption for private groups.

---

## Performance and Scalability

### Database Optimization
Create indexes on frequently queried fields (userId, groupId, timestamp), use compound indexes for complex queries, implement pagination for message loading, archive old messages to separate collection.

### Caching Strategy
Cache user profiles in Redis with 15-minute TTL, cache group metadata to reduce database queries, cache frequent AI responses for common questions, implement CDN for static assets.

### Real-time Optimization
Use Socket.io rooms for efficient message broadcasting, implement connection pooling, add presence detection with minimal overhead, debounce typing indicators.

### AI Cost Management
Use GPT-3.5-turbo for simple responses, reserve GPT-4 for complex fact-checking, implement response caching for similar queries, batch API requests when possible, set token limits per request.

---

## Testing Strategy

### Unit Testing
Test individual CopilotKit actions with mock data, verify database operations work correctly, test authentication flows, validate message formatting functions.

### Integration Testing
Test CopilotKit Runtime API endpoints, verify OpenAI integration works, test Socket.io message broadcasting, ensure fact-checking workflow completes end-to-end.

### E2E Testing
Test complete user journeys (signup to sending messages), verify AI responds appropriately in chats, test group creation and member management, validate fact-checking appears correctly in UI.

### AI Testing
Create test cases with known true/false claims, verify AI provides accurate corrections, test confidence scoring accuracy, validate source quality and relevance.

---

## Deployment Guide

### Environment Setup
Set up Vercel project for Next.js deployment, configure MongoDB Atlas database, set up Redis instance on Upstash, obtain OpenAI API key, configure web search API keys.

### Environment Variables
MONGODB_URI for database connection, OPENAI_API_KEY for AI functionality, NEXTAUTH_SECRET and NEXTAUTH_URL for authentication, WEB_SEARCH_API_KEY for fact verification, REDIS_URL for caching, SOCKET_SERVER_URL for real-time chat.

### Deployment Steps
Deploy Next.js app to Vercel, configure Socket.io server (separate or serverless), set up database indexes and initial data, configure CORS for API routes, test all integrations in production environment.

### Monitoring
Set up error tracking with Sentry, monitor API usage and costs, track database performance, log AI response quality, monitor Socket.io connection health.

---

## MVP Development Roadmap

### Week 1-2: Foundation
Set up Next.js project with TypeScript, install and configure CopilotKit, implement basic authentication with NextAuth, create MongoDB schemas, build basic UI layout with Tailwind.

### Week 3-4: Core Chat
Implement Socket.io for real-time messaging, integrate CopilotChat component, build group creation and management, add user profiles, implement basic message sending and receiving.

### Week 5-6: AI Integration
Create CopilotKit custom actions, implement fact-checking logic, integrate web search API, build source citation system, add confidence scoring, test AI accuracy.

### Week 7-8: Polish and Deploy
Build analytics dashboard, implement notification system, add user reputation tracking, optimize performance, conduct testing, deploy to production, gather user feedback.

---

## Success Metrics

**User Engagement**: Daily active users, messages sent per user, average session duration, user retention rate after 7/30 days.

**AI Performance**: Fact-check accuracy rate, average response time, confidence score distribution, user satisfaction with corrections.

**Platform Health**: Number of active groups, messages per group per day, most popular debate topics, fact-checks per day.

**Community Growth**: New user signups per week, group creation rate, member invitations sent, cross-group participation.

---

## Support and Documentation

### For Developers
Provide comprehensive README with setup instructions, document all CopilotKit actions and their usage, create API documentation for custom endpoints, include troubleshooting guide for common issues.

### For Users
Create user onboarding tutorial, explain how AI fact-checking works, provide guidelines for healthy debates, offer FAQ section, include video demonstrations.

---

## Future Enhancements

**Advanced AI Features**: Multi-language support for global debates, AI learns from user feedback over time, sentiment analysis for heated discussions, automatic debate moderation.

**Platform Expansion**: Mobile apps (iOS/Android) using React Native, browser extension for fact-checking external websites, public API for third-party integrations, embeddable widgets for other websites.

**Enhanced Collaboration**: Collaborative fact-checking where users vote on corrections, expert verification system for specialized topics, integration with academic databases, partnership with professional fact-checking organizations.

**Gamification**: Achievement badges for accurate contributions, leaderboards for top contributors, challenge modes for testing knowledge, rewards for helping correct misinformation.

---

This specification provides everything your AI agent needs to understand the project scope, technical requirements, CopilotKit integration strategy, and step-by-step development approach. The agent can now build this platform systematically while leveraging CopilotKit's powerful AI features efficiently.