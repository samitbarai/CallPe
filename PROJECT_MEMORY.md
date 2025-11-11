# CallPe - Project Memory

## Project Overview
CallPe is a P2P audio calling application built with:
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS v4
- **Icons**: lucide-react
- **State Management**: @rocicorp/zero (local-first sync)
- **Database**: PostgreSQL with Zero sync
- **WebRTC**: For peer-to-peer audio calling
- **STUN/TURN**: Google's public STUN servers

## Architecture

### Database Schema (via Zero)
Located in: `zero-schema.ts`

**Tables:**
- `users`: User profiles (id, email, display_name, avatar_url, etc.)
- `calls`: Call records with status machine
- `call_participants`: Join table linking users to calls
- `signals`: WebRTC signaling messages (offers, answers, ICE candidates)

**Call Status Flow:**
```
idle → calling → ringing → ongoing → ended
                       ↓
                   declined
                       ↓
                    missed
                       ↓
                     busy
```

### Frontend Architecture

**Contexts:**
1. `AuthContext` - User authentication and session management
2. `CallContext` - Call orchestration, combining all call-related hooks

**Core Hooks:**
1. `useMediaStream` - Microphone access, mute/unmute, speaker toggle
2. `useSignaling` - WebRTC signaling via Zero's signals table
3. `useWebRTC` - RTCPeerConnection lifecycle management
4. `useCallState` - Call state machine, tracks active/incoming calls
5. `useCallTimer` - Live call duration timer

## Implementation History

### Phase 0: Infrastructure Setup ✅
- Set up PostgreSQL database with Zero sync
- Configured development environment
- Created initial database schema

### Phase 1: Authentication + Contact List ✅

**Tech Decisions:**
- Authentication: Simple user selection (no passwords)
- Styling: Tailwind CSS v4
- Icons: lucide-react
- Scope: Minimal MVP

**Files Created:**

1. **Configuration:**
   - `tailwind.config.js` - Tailwind v4 configuration
   - `postcss.config.js` - PostCSS with @tailwindcss/postcss plugin
   - `src/styles/index.css` - Updated to use `@import "tailwindcss"`

2. **Authentication:**
   - `src/contexts/AuthContext.tsx` - Auth state management
   - `src/components/auth/LoginScreen.tsx` - User selection UI
   - `src/components/auth/ProtectedRoute.tsx` - Route guard

3. **Contact List:**
   - `src/components/contacts/ContactList.tsx` - Main contact list with search
   - `src/components/contacts/ContactCard.tsx` - Individual contact card
   - `src/components/contacts/SearchBar.tsx` - Search input component

4. **Layout:**
   - `src/components/layout/AppLayout.tsx` - App shell with header and bottom nav
   - `src/components/layout/Header.tsx` - Top header with user info
   - `src/components/layout/BottomNav.tsx` - Bottom navigation bar

5. **Pages:**
   - `src/pages/LoginPage.tsx` - Login page wrapper
   - `src/pages/ContactsPage.tsx` - Contacts page wrapper
   - `src/pages/CallHistoryPage.tsx` - Placeholder for call history
   - `src/pages/SettingsPage.tsx` - Placeholder for settings

6. **App Integration:**
   - `src/App.tsx` - Updated with React Router and all routes
   - Protected routes with authentication guard
   - Persistent login via localStorage

**Key Patterns:**
- Zero queries: `const [users] = useQuery(zero.query.users)`
- Protected routes: `<Route element={<ProtectedRoute />}>`
- Auth persistence: localStorage with key 'callpe_user'

### Phase 2: 1-to-1 Calling ✅

**Implementation:**

1. **Media Management Hook** (`src/hooks/useMediaStream.ts`)
   - Manages microphone access via `navigator.mediaDevices.getUserMedia()`
   - Implements mute/unmute toggle
   - Speaker toggle (with browser compatibility notes)
   - Comprehensive error handling for permission denials
   - Auto-cleanup on unmount

   ```typescript
   interface UseMediaStreamReturn {
     localStream: MediaStream | null;
     isMuted: boolean;
     isSpeakerOn: boolean;
     isLoading: boolean;
     error: string | null;
     toggleMute: () => void;
     toggleSpeaker: () => void;
     stopStream: () => void;
     requestStream: () => Promise<void>;
   }
   ```

2. **Signaling Hook** (`src/hooks/useSignaling.ts`)
   - Manages WebRTC signaling via Zero's signals table
   - Sends/receives offers, answers, and ICE candidates
   - Auto-deletes processed signals to avoid re-processing

   **Key TypeScript Fixes:**
   - Avoid null in useQuery: Use dummy where clause when callId is null
   - Cast payload types: `signal.payload as unknown as WebRTCSignalPayload`
   - Mutations use `as any` for payload field

   ```typescript
   // Pattern for conditional queries
   const [signalsRaw] = useQuery(
     callId && currentUser
       ? zero.query.signals
           .where('call_id', '=', callId)
           .where('to_user', '=', currentUser.id)
       : zero.query.signals.where('call_id', '=', '')
   );
   const signals = callId && currentUser ? signalsRaw : [];
   ```

3. **WebRTC Hook** (`src/hooks/useWebRTC.ts`)
   - Wraps `CallPeerConnection` class
   - Manages RTCPeerConnection lifecycle
   - Queues ICE candidates until remote description is set
   - Provides remoteStream and connectionState
   - STUN server: `stun:stun.l.google.com:19302`

4. **Call State Hook** (`src/hooks/useCallState.ts`)
   - Implements call state machine
   - Detects active calls and incoming calls
   - Filters calls by participant role (host vs guest)

   **Key TypeScript Fixes:**
   - Always provide valid queries to useQuery (no null)
   - Type assertions for return values: `as Call | null`, `as CallParticipant[]`
   - Filter data after query instead of using null queries

5. **Call Timer Hook** (`src/hooks/useCallTimer.ts`)
   - Computes live call duration from joined_at timestamp
   - Updates every second via setInterval
   - Formats as MM:SS or HH:MM:SS

   **TypeScript Fix:**
   - Parameter type: `number | null` (not `string | null`)
   - Use timestamp directly, not `new Date(joinedAt).getTime()`

6. **Call Context** (`src/contexts/CallContext.tsx`)
   - Orchestrates all call functionality
   - Combines useMediaStream, useSignaling, useWebRTC, useCallState
   - Provides high-level actions: initiateCall, acceptCall, declineCall, endCall
   - Handles call state transitions and database mutations

   **Key TypeScript Fixes:**
   - Guest participant's joined_at: `0` (not `null`) to indicate "not yet joined"
   - Removed unused User import

7. **Call Components:**

   **IncomingCallBanner** (`src/components/IncomingCallBanner.tsx`)
   - Slide-up banner for incoming calls
   - Accept/Decline buttons
   - Auto-dismisses after 30 seconds
   - Shows caller info (avatar, name)

   **TypeScript Fix:**
   - Query all users, then filter: `allUsers.find((u) => u.id === callerParticipant.user_id)`

   **CallScreen** (`src/components/CallScreen.tsx`)
   - Full-screen call UI with gradient background
   - Displays all participants with avatars
   - Live call timer
   - Connection status indicator
   - Mute/Speaker/End buttons
   - Remote audio element with autoPlay

   **TypeScript Fix:**
   - Query all users first, then filter by participant IDs

8. **App Integration:**
   - Wrapped app in `<CallProvider>`
   - Added `/call/:callId` route (full screen, no layout)
   - Added `<IncomingCallBanner />` globally
   - Updated ContactCard to call `initiateCall()` on button click

## TypeScript Error Patterns & Solutions

### 1. Zero's useQuery Doesn't Accept Null
**Error:**
```typescript
Type 'null' is not assignable to parameter of type 'Query<...>'
```

**Solution:**
Always provide a valid query. Use impossible where clauses for "empty" results:
```typescript
// ❌ Wrong
const [data] = useQuery(condition ? zero.query.table : null);

// ✅ Correct
const [dataRaw] = useQuery(
  condition
    ? zero.query.table.where('id', '=', someId)
    : zero.query.table.where('id', '=', '')
);
const data = condition ? dataRaw : [];
```

### 2. Zero's Generic Types vs Custom Types
**Error:**
```typescript
Type 'Entity' is not assignable to type 'Call'
```

**Solution:**
Use type assertions at boundaries:
```typescript
return {
  currentCall: currentCall as Call | null,
  participants: participants as CallParticipant[],
};
```

### 3. Signal Payload Type Mismatches
**Error:**
```typescript
Property 'sdp' does not exist on type 'ReadonlyJSONValue'
```

**Solution:**
Cast payload when reading and writing:
```typescript
// Reading
const payload = signal.payload as unknown as WebRTCSignalPayload;

// Writing
await zero.mutate.signals.insert({
  // ... other fields
  payload: payload as any,
});
```

### 4. Timestamp Types
**Error:**
```typescript
Type 'null' is not assignable to type 'number'
```

**Solution:**
Use `0` to indicate "not yet joined" instead of `null`:
```typescript
joined_at: 0,  // Not null
```

## Call Flow Architecture

### Initiating a Call (Caller)
1. User clicks call button on ContactCard
2. `CallContext.initiateCall()` is called
3. Creates call record with status='calling'
4. Creates host participant (joined_at = now)
5. Creates guest participant (joined_at = 0)
6. Navigates to `/call/:callId`
7. `useWebRTC` creates peer connection
8. Local stream is obtained via `useMediaStream`
9. WebRTC offer is created and sent via `useSignaling`
10. Call status updates to 'ringing'

### Receiving a Call (Guest)
1. `useCallState` detects incoming call (role='guest', status='ringing', no joined_at)
2. `IncomingCallBanner` appears with slide-up animation
3. User clicks Accept or Decline
4. If Accept:
   - `CallContext.acceptCall()` is called
   - Updates participant's joined_at to now
   - Updates call status to 'ongoing'
   - Navigates to `/call/:callId`
   - `useWebRTC` creates peer connection
   - Receives offer via `useSignaling`
   - Sends answer back
5. If Decline:
   - `CallContext.declineCall()` is called
   - Updates call status to 'declined'
   - Deletes call and participant records

### Ongoing Call
1. Both peers exchange ICE candidates
2. `useWebRTC` manages peer connection state
3. Remote audio stream is rendered in `<audio>` element
4. `useCallTimer` shows live duration
5. Users can mute/unmute, toggle speaker
6. Either user can end call

### Ending a Call
1. User clicks end button
2. `CallContext.endCall()` is called
3. Updates call status to 'ended'
4. Stops local media stream
5. Closes peer connection
6. Navigates back to contacts

## Testing Instructions

### Basic Call Flow Test (2 Browsers)
1. Open app in Browser A (e.g., Chrome)
   - Select User 1 from login screen
2. Open app in Browser B (e.g., Firefox or Chrome Incognito)
   - Select User 2 from login screen
3. In Browser A:
   - Find User 2 in contacts
   - Click phone icon to initiate call
   - Should navigate to call screen showing "Calling..."
4. In Browser B:
   - Incoming call banner should slide up
   - Shows User 1's name and avatar
   - Click "Accept"
5. Both browsers:
   - Should show call screen with both participants
   - Timer should start counting
   - Connection status should show "Connected"
   - Audio should work (test by speaking)
6. Test controls:
   - Click mute button - should mute microphone
   - Click speaker button - should toggle speaker
   - Click end call - should end call and return to contacts

### Known Limitations
- Speaker toggle may not work on all browsers (browser API limitations)
- Mobile browser support varies (Safari requires special handling)
- Call reconnection not yet implemented (if network drops)

## Development Commands

```bash
# Frontend dev server (port 3000)
npm run dev

# Build for production
npm run build

# Zero cache server (if needed separately)
# See zero-cache/package.json for commands
```

## Current Status

### ✅ Completed
- Phase 0: Infrastructure
- Phase 1: Auth + Contact List + Navigation
- Phase 2: 1-to-1 Calling (core functionality)

### 🔄 Pending
- Test basic call flow with two browsers
- Phase 3: Group Calls
- Phase 4: Call Controls (video, screen share)
- Phase 5: Call History
- Phase 6: Settings & Preferences

## File Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── LoginScreen.tsx
│   │   └── ProtectedRoute.tsx
│   ├── contacts/
│   │   ├── ContactCard.tsx
│   │   ├── ContactList.tsx
│   │   └── SearchBar.tsx
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   ├── BottomNav.tsx
│   │   └── Header.tsx
│   ├── CallScreen.tsx
│   └── IncomingCallBanner.tsx
├── contexts/
│   ├── AuthContext.tsx
│   └── CallContext.tsx
├── hooks/
│   ├── useCallState.ts
│   ├── useCallTimer.ts
│   ├── useMediaStream.ts
│   ├── useSignaling.ts
│   └── useWebRTC.ts
├── lib/
│   ├── CallPeerConnection.ts
│   └── zero-schema.ts
├── pages/
│   ├── CallHistoryPage.tsx
│   ├── CallPage.tsx
│   ├── ContactsPage.tsx
│   ├── LoginPage.tsx
│   └── SettingsPage.tsx
├── styles/
│   └── index.css
├── types/
│   └── index.ts
├── App.tsx
└── main.tsx
```

## Key Learnings

1. **Zero Framework Patterns:**
   - useQuery never accepts null - always provide a query
   - Filter results in JavaScript instead of using conditional queries
   - Type assertions needed at boundaries between Zero types and custom types

2. **WebRTC Architecture:**
   - Signaling must happen before peer connection establishment
   - ICE candidates should be queued until remote description is set
   - STUN servers are critical for NAT traversal

3. **Tailwind CSS v4:**
   - Requires `@tailwindcss/postcss` plugin
   - Uses `@import "tailwindcss"` instead of `@tailwind` directives
   - Configuration syntax remains the same

4. **React + TypeScript:**
   - Strategic use of `as any` and `as unknown as Type` is acceptable for third-party library boundaries
   - Type-safe patterns may need runtime validation in production
   - Context providers should combine related functionality for easier consumption

## Next Steps

1. **Testing Phase:**
   - Manually test call flow with two browsers
   - Verify all state transitions
   - Test error scenarios (permission denied, network issues)

2. **Bug Fixes:**
   - Address any issues found during testing
   - Improve error handling and user feedback

3. **Phase 3 Planning:**
   - Design group call architecture
   - Plan mesh vs SFU topology
   - Consider scalability implications
