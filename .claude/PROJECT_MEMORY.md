# CallPe Project Memory

This document serves as a reference for Claude to understand the current state and architecture of the CallPe project.

## Project Overview

**CallPe** is a peer-to-peer, real-time audio calling application supporting:
- 1-to-1 and small group calls (≤ 4 participants)
- Local-first architecture with Zero + Postgres
- WebRTC for media transmission
- React + TypeScript + Vite frontend

## Current Project Status

### ✅ Phase 0: Infrastructure (COMPLETE)

- Vite + React + TypeScript project bootstrapped
- PostgreSQL database running in Docker (port 5433) with logical replication
- Database schema implemented with all tables
- Zero client library installed and configured
- **Zero-cache server running on port 4848** ✅
- **Zero permissions deployed** ✅
- **Zero CRUD mutations working (delete functionality)** ✅
- TypeScript types defined
- WebRTC configuration created

### ✅ Phase 1: Authentication + Contact List + Navigation (COMPLETE)

- **Tailwind CSS v4** fully configured with PostCSS
- **Simple user selection authentication** (no passwords, Phase 1 approach)
- **Auth context and state management** with localStorage persistence
- **React Router** with protected routes
- **Login screen** with user selection from database
- **Contact list** with real-time Zero queries
- **Search functionality** (by name, email, phone)
- **Online/offline status indicators**
- **Modern UI layout** with header and bottom navigation
- **Logout functionality**
- All Phase 1 deliverables complete ✅

### ⏳ Phase 2: WebRTC Calling (NEXT)

- WebRTC peer connection implementation
- Call state management
- Signaling via Zero signals table
- CallScreen component
- IncomingCallBanner component

## Technology Stack

| Component | Technology | Version | Status |
|-----------|------------|---------|--------|
| Build Tool | Vite | 6.0.5 | ✅ Working |
| Framework | React | 18.3.1 | ✅ Working |
| Language | TypeScript | 5.6.2 | ✅ Working |
| State/Sync | Zero | 0.24 | ✅ Client + Server |
| Sync Server | Zero-cache | Latest | ✅ Port 4848 |
| Database | PostgreSQL | 15-alpine | ✅ Docker port 5433 + Logical Replication |
| Media | WebRTC | Native | ✅ Configured |
| Routing | React Router | 7.9.5 | ✅ Implemented |
| Styling | Tailwind CSS | v4 | ✅ Configured |
| Icons | lucide-react | Latest | ✅ Installed |
| Date Utils | date-fns | Latest | ✅ Installed |

## Database Schema

### Tables

**users**
```sql
- id: uuid PRIMARY KEY
- display_name: text NOT NULL
- email: text UNIQUE NOT NULL  ← Added recently
- avatar_url: text
- phone: text UNIQUE NOT NULL
- last_seen_at: timestamptz
- created_at: timestamptz
- updated_at: timestamptz
```

**calls**
```sql
- id: uuid PRIMARY KEY
- created_by: uuid (FK to users)
- type: text ('direct' | 'group')
- status: text ('calling' | 'ringing' | 'ongoing' | 'busy' | 'declined' | 'missed' | 'ended')
- started_at: timestamptz
- ended_at: timestamptz
- summary: text
- created_at: timestamptz
- updated_at: timestamptz
```

**call_participants**
```sql
- id: uuid PRIMARY KEY
- call_id: uuid (FK to calls)
- user_id: uuid (FK to users)
- joined_at: timestamptz
- left_at: timestamptz
- duration_seconds: int
- role: text ('host' | 'guest')
- speaker_on: boolean
- muted: boolean
- created_at: timestamptz
- updated_at: timestamptz
```

**signals** (WebRTC signaling)
```sql
- id: uuid PRIMARY KEY
- call_id: uuid (FK to calls)
- from_user: uuid (FK to users)
- to_user: uuid (FK to users)
- kind: text ('offer' | 'answer' | 'ice')
- payload: jsonb
- created_at: timestamptz
```

### Test Data (Seed)

4 test users with emails:
- Samit Barai - samit@callpe.com - +1234567890
- Arun Kumar - arun@callpe.com - +1234567891
- Dev Sharma - dev@callpe.com - +1234567892
- Priya Patel - priya@callpe.com - +1234567893

## Project Structure

```
callpe/
├── database/
│   ├── schema.sql                     # Complete DB schema
│   ├── migrations/
│   │   └── 001_initial_schema.sql    # Initial migration
│   └── seed.sql                       # Test data
├── src/
│   ├── components/
│   │   ├── auth/                      # Authentication (Phase 1) ✅
│   │   │   ├── LoginScreen.tsx       # User selection UI
│   │   │   └── ProtectedRoute.tsx    # Route guard
│   │   ├── contacts/                  # Contact management (Phase 1) ✅
│   │   │   ├── ContactList.tsx       # Main contact list
│   │   │   ├── ContactCard.tsx       # Individual contact card
│   │   │   └── SearchBar.tsx         # Contact search
│   │   ├── layout/                    # App layout (Phase 1) ✅
│   │   │   ├── AppLayout.tsx         # Main app shell
│   │   │   ├── Header.tsx            # Top header with user info
│   │   │   └── BottomNav.tsx         # Bottom tab navigation
│   │   ├── CallList.tsx              # Call history (placeholder)
│   │   ├── CallScreen.tsx            # Active call UI (placeholder)
│   │   └── IncomingCallBanner.tsx    # Incoming call (placeholder)
│   ├── contexts/                      # React contexts (Phase 1) ✅
│   │   └── AuthContext.tsx           # Auth state management
│   ├── hooks/                         # Custom hooks
│   │   ├── useCallTimer.ts           # Call duration timer
│   │   └── useZeroQuery.ts           # Zero query wrapper (deprecated)
│   ├── lib/                           # Core libraries
│   │   ├── zero-client.ts            # Zero client setup
│   │   ├── zero-schema.ts            # Zero schema (matches DB)
│   │   └── webrtc-config.ts          # WebRTC config
│   ├── pages/                         # Page components (Phase 1) ✅
│   │   ├── LoginPage.tsx             # Login page
│   │   ├── ContactsPage.tsx          # Contacts page
│   │   └── CallHistoryPage.tsx       # Call history page
│   ├── types/
│   │   └── index.ts                  # TypeScript types
│   ├── styles/
│   │   └── index.css                 # Tailwind imports
│   ├── App.tsx                        # Router setup (Phase 1) ✅
│   └── main.tsx                       # App entry with providers ✅
├── scripts/
│   └── setup.sh                       # Automated setup
├── .env                               # Environment config
├── docker-compose.yml                 # PostgreSQL container
├── tailwind.config.js                 # Tailwind CSS config (Phase 1) ✅
├── postcss.config.js                  # PostCSS config (Phase 1) ✅
├── PRD.md                             # Product Requirements
└── package.json
```

## Environment Configuration

Located in `.env`:

```env
# Zero Server
VITE_ZERO_SERVER_URL=http://localhost:4848
VITE_ZERO_AUTH_TOKEN=

# Database (Docker PostgreSQL on port 5433)
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/callpe

# WebRTC
VITE_STUN_SERVER=stun:stun.l.google.com:19302
VITE_TURN_SERVER=
VITE_TURN_USERNAME=
VITE_TURN_CREDENTIAL=

# API
VITE_API_URL=http://localhost:3001
```

## Docker Setup

**PostgreSQL** running on **port 5433** (not 5432 to avoid conflicts with local installation)

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Reset with fresh data
docker-compose down -v && docker-compose up -d

# Access database
docker-compose exec postgres psql -U postgres -d callpe
```

## Development Commands

```bash
# Start PostgreSQL (required first)
docker-compose up -d

# Start Zero-cache server (port 4848)
npm run start:zero-cache
# OR manually:
./scripts/start-zero-cache.sh

# Deploy Zero permissions (run in separate terminal, keeps watching)
npm run dev:zero-cache

# Start React dev server (port 3000)
npm run dev

# Build
npm run build

# Lint
npm run lint

# Database access
docker-compose exec postgres psql -U postgres -d callpe

# Stop all services
docker-compose down
```

### Development Startup Order

1. **PostgreSQL**: `docker-compose up -d`
2. **Zero-cache Permissions**: `npm run dev:zero-cache` (separate terminal, keeps running)
3. **Zero-cache Server**: `npm run start:zero-cache` (separate terminal)
4. **React App**: `npm run dev`

## Zero-Cache Status ✅

**Status**: Zero-cache is **FULLY WORKING** with self-hosted setup!

### Current Setup
- **Zero-cache Server**: Running on port 4848 (`/Users/samit.barai/Documents/zero/packages/zero/out/zero/src/cli.js`)
- **Permissions**: Auto-deployed via `npm run dev:zero-cache` (runs `zero-cache-dev -p src/lib/zero-schema.ts`)
- **Mutation Mode**: Direct CRUD to PostgreSQL (MutagenService) - no API server needed
- **Replica Database**: `/Users/samit.barai/Documents/callpe/.zero-cache/replica.db`
- **Upstream DB**: PostgreSQL on localhost:5433 with logical replication enabled

### Architecture

```
PostgreSQL (port 5433) [wal_level=logical]
    ↓ (logical replication stream)
Zero-cache Server (port 4848)
    - Permissions deployed to PostgreSQL ✅
    - MutagenService: Direct CRUD mutations ✅
    - Syncs changes bidirectionally ✅
    ↓ (WebSocket connection)
React App (port 3000)
    - Optimistic UI updates
    - Real-time sync via @rocicorp/zero/react
    - CRUD operations working ✅
```

### Zero Mutations: How They Work

Zero-cache has **two mutation modes**:

1. **Direct CRUD (Current Mode)** - MutagenService writes directly to PostgreSQL
   - Enabled when: No `mutate-url` configured
   - Requires: Permissions deployed to PostgreSQL
   - Supports: INSERT, UPDATE, DELETE on allowed tables
   - **This is what we're using** ✅

2. **API Forwarding** - PusherService forwards mutations to custom API
   - Enabled when: `mutate-url` is configured
   - Use case: Custom business logic, validation, auth

### Permissions System

Permissions are deployed to PostgreSQL via `zero-deploy-permissions` and stored in the `zero.permissions` table.

**Current permissions** (development mode):
```typescript
// src/lib/zero-schema.ts
permissions: {
  users: {
    row: {
      select: [ANYONE_CAN],
      insert: [ANYONE_CAN],
      update: [ANYONE_CAN],
      delete: [ANYONE_CAN],
    },
  },
  // ... same for other tables
}
```

⚠️ **Production**: Replace `ANYONE_CAN` with proper auth rules before deploying!

### Delete Functionality - CRITICAL LEARNING

**Problem**: Zero requires ALL unique-constrained columns for delete operations.

**Why**: PostgreSQL `users` table has 3 unique constraints:
- `id` (primary key)
- `email` (unique)
- `phone` (unique)

**Solution**: Pass all unique columns in delete mutation:
```typescript
await zero.mutate.users.delete({
  id: user.id,
  email: user.email,
  phone: user.phone
} as any)  // Type assertion needed - see TypeScript note below
```

**Error if you don't**:
```
Error: Primary key column 'email' is missing from operation value for table users
```

### TypeScript Type Workaround

Zero's generated types only expect primary key columns for deletes, but runtime requires all unique columns.

**Current workaround**:
```typescript
await zero.mutate.users.delete({
  id: user.id,
  email: user.email,
  phone: user.phone
} as any)  // Type assertion needed because Zero's types don't match runtime requirements
```

**Why needed**: Zero's TypeScript codegen doesn't account for additional unique constraints beyond the primary key.

**Status**: Working correctly with `as any` assertion. Document this pattern for other delete operations.

## Key Files Reference

### Schema Definitions
- **Database**: `database/schema.sql`
- **TypeScript**: `src/types/index.ts`
- **Zero Schema**: `src/lib/zero-schema.ts`

All three must stay in sync!

### Configuration Files
- **Vite**: `vite.config.ts`
- **TypeScript**: `tsconfig.json`, `tsconfig.app.json`
- **Docker**: `docker-compose.yml`
- **Environment**: `.env` (gitignored)

## Recent Changes

### 2025-11-11 (Session 3: Phase 1 - Authentication + Contact List)

- ✅ **Tailwind CSS v4 configured**
  - Installed `tailwindcss`, `@tailwindcss/postcss`, `autoprefixer`
  - Created `tailwind.config.js` and `postcss.config.js`
  - Updated `index.css` with Tailwind v4 syntax (`@import "tailwindcss"`)
  - Build successful with Tailwind working
- ✅ **Authentication system implemented**
  - Created `AuthContext` for user state management
  - User data persisted in localStorage
  - Simple user selection (no passwords for Phase 1)
  - Login/logout functionality complete
- ✅ **React Router setup**
  - Installed React Router 7.9.5
  - Protected routes with `ProtectedRoute` component
  - Routes: `/login`, `/contacts`, `/history`
  - Auto-redirect to login if not authenticated
- ✅ **UI Components created**
  - **Auth**: `LoginScreen`, `ProtectedRoute`
  - **Contacts**: `ContactList`, `ContactCard`, `SearchBar`
  - **Layout**: `AppLayout`, `Header`, `BottomNav`
  - **Pages**: `LoginPage`, `ContactsPage`, `CallHistoryPage`
- ✅ **Contact list features**
  - Real-time contact query via Zero
  - Search by name, email, phone
  - Online/offline status indicators (5-minute threshold)
  - Contact cards with avatars
  - Call button placeholder (Phase 2)
- ✅ **Additional libraries**
  - `lucide-react` for icons
  - `date-fns` for date formatting
- ✅ **App structure**
  - Modern gradient login screen
  - Header with user info and logout button
  - Bottom tab navigation (Contacts/History)
  - Responsive mobile-first design
- ✅ **Dev server running on port 3000**

### 2025-11-11 (Session 2: Zero-cache + Delete Functionality)
- ✅ **Zero-cache server fully configured and running**
  - Created `scripts/start-zero-cache.sh` to run Zero-cache server
  - Created `scripts/deploy-permissions.sh` for permission deployment
  - Added npm scripts: `start:zero-cache` and `dev:zero-cache`
  - Server running on port 4848 with local replica at `.zero-cache/replica.db`
- ✅ **PostgreSQL logical replication enabled**
  - Configured `wal_level=logical` in docker-compose.yml
  - Verified replication working with Zero-cache
- ✅ **Delete functionality implemented and working**
  - Added delete button to user list in App.tsx
  - Implemented delete handler with all unique columns (id, email, phone)
  - Deletions now persist to PostgreSQL database ✅
  - Fixed TypeScript error with `as any` type assertion
- ✅ **Zero permissions deployed**
  - Permissions stored in PostgreSQL `zero.permissions` table
  - Development mode: `ANYONE_CAN` for all operations
  - Auto-deployment via `npm run dev:zero-cache`
- ✅ **Discovered Zero mutation requirements**
  - Documented: Must pass ALL unique-constrained columns for deletes
  - Documented: TypeScript types don't match runtime requirements

### 2025-11-11 (Session 1: Schema Updates)
- ✅ Added `email` field to users table
- ✅ Updated all schema files (database, TypeScript, Zero)
- ✅ Recreated Docker database with new schema
- ✅ Updated seed data with test emails
- ✅ Verified email field in database
- ✅ Fixed Zero schema timestamp types (string → number)

## Known Issues & Limitations

1. **TypeScript type mismatch**: Zero's generated types don't include unique columns for delete operations
   - **Workaround**: Use `as any` type assertion when passing unique columns
   - **Impact**: Type safety lost for delete mutations
   - **Future**: May need to contribute fix to Zero's codegen

2. **Development-only permissions**: Current permissions use `ANYONE_CAN`
   - **Status**: Fine for development
   - **Action Required**: Replace with proper auth rules before production

3. **No authentication yet**: Need to implement JWT-based auth
   - **Impact**: Anyone can access the app
   - **Priority**: High for production

4. **WebRTC not tested**: Need to implement calling features
   - **Status**: Configuration exists, not yet implemented
   - **Next Step**: Week 3 per PRD

5. **Port conflict**: Using 5433 for PostgreSQL due to local installation on 5432
   - **Status**: Working fine
   - **No action needed**

## Development Workflow

### Normal Development (All Services)
1. **PostgreSQL**: `docker-compose up -d` → localhost:5433
2. **Zero Permissions**: `npm run dev:zero-cache` → watches `src/lib/zero-schema.ts`, auto-deploys changes
3. **Zero Server**: `npm run start:zero-cache` → localhost:4848
4. **Frontend**: `npm run dev` → localhost:3000

### Changes That Require Restarts

| Change Type | Restart Required |
|-------------|------------------|
| React/TypeScript code | None (hot reload) |
| Zero schema permissions | None (auto-deployed by `dev:zero-cache`) |
| Zero schema structure | Restart zero-cache server |
| Database schema | Full reset: `docker-compose down -v && docker-compose up -d` |
| Environment variables | Restart affected service |

### Testing Delete Functionality
1. Open http://localhost:3000
2. Click delete button on any user
3. Confirm deletion
4. Refresh page - user should stay deleted ✅
5. Check PostgreSQL: `docker-compose exec postgres psql -U postgres -d callpe -c "SELECT * FROM users;"`

## Next Steps (from PRD)

### ✅ Week 1-2: Foundation (COMPLETE)

- [x] Implement authentication (simple user selection)
- [x] Create user registration/login UI
- [x] Build contact list component
- [x] Connect to database via Zero
- [x] Search functionality
- [x] Navigation and routing

### Week 3: 1-to-1 Calling (CURRENT FOCUS)

- [ ] Implement WebRTC peer connection
- [ ] Create calling UI
- [ ] Handle call states (calling, ringing, ongoing, ended)
- [ ] Test audio between two browsers

### Week 4: Group Calls
- [ ] Extend to mesh topology (≤4 participants)
- [ ] Handle multiple peer connections
- [ ] Participant management UI

### Week 5: Call Controls
- [ ] Mute/unmute functionality
- [ ] Speaker/earpiece toggle
- [ ] Per-user call timers
- [ ] Leave call handling

### Week 6: History & Polish
- [ ] Call history list
- [ ] Call summaries
- [ ] Search functionality
- [ ] Testing and bug fixes

## Phase 1 Implementation Details

### Authentication Flow

**Current Implementation**: Simple user selection (no passwords)

1. User visits app → redirected to `/login` if not authenticated
2. Login screen queries all users from Zero (`zero.query.users`)
3. User selects their profile
4. User object stored in:
   - AuthContext state
   - localStorage (`callpe_user` key)
5. User redirected to `/contacts`
6. On page refresh, user loaded from localStorage
7. Zero client initialized with `userId` from localStorage in `main.tsx`

### Protected Routes

All authenticated routes wrapped in `<ProtectedRoute>` component:
- Checks `isAuthenticated` from AuthContext
- Redirects to `/login` if not authenticated
- Renders children (via `<Outlet>`) if authenticated

### Component Architecture

**Layout Hierarchy**:
```
App (Router)
├── /login → LoginPage
└── ProtectedRoute
    └── AppLayout
        ├── Header (user info, logout)
        ├── Outlet (page content)
        └── BottomNav (tabs)
```

**Page Components**:
- `ContactsPage` → renders `ContactList`
- `CallHistoryPage` → renders `CallList` (placeholder)

### Zero Query Pattern

**Current best practice** (using Zero's built-in hooks):
```typescript
import { useZero, useQuery } from '@rocicorp/zero/react'

const zero = useZero<ZeroSchema>()
const [users] = useQuery(zero.query.users)
```

**Deprecated**: Custom `useZeroQuery` hook (not needed, Zero provides hooks)

### Tailwind CSS v4 Setup

**Important**: Tailwind v4 uses different syntax than v3

**Old (v3)**:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**New (v4)**:
```css
@import "tailwindcss";
```

**PostCSS Plugin**: Must use `@tailwindcss/postcss` instead of `tailwindcss` directly

## Important Notes for Claude

1. **Always check database schema sync**: When modifying user/call/participant structure, update:
   - `database/schema.sql`
   - `database/migrations/001_initial_schema.sql`
   - `src/types/index.ts`
   - `src/lib/zero-schema.ts`
   - If permissions changed: `npm run dev:zero-cache` auto-deploys

2. **Port awareness**:
   - PostgreSQL: **5433** (not 5432)
   - Zero-cache: **4848**
   - React: **3000**

3. **Zero delete operations**: Must include ALL unique-constrained columns
   - Example: `users` table needs `id`, `email`, AND `phone`
   - Error if missing: "Primary key column 'X' is missing from operation value"
   - Add `as any` type assertion to avoid TypeScript errors

4. **Test data**: 4 users always available in fresh database
   - Deletions persist across page refreshes
   - Check PostgreSQL directly to verify: `SELECT * FROM users;`

5. **Docker requirement**: Database must be running for any DB operations

6. **Zero-cache modes**:
   - **Current**: Direct CRUD (MutagenService) - no API server needed
   - **Alternative**: API forwarding (PusherService) - requires `mutate-url` config

7. **Timestamp fields**: All timestamps in Zero schema are `number` (Unix ms), not `string`

8. **Development permissions**: Currently `ANYONE_CAN` - replace before production!

## Documentation Files

- `README.md` - Project overview
- `PRD.md` - Product requirements
- `SETUP.md` - Setup instructions
- `PROJECT_STRUCTURE.md` - Directory structure
- `BOOTSTRAP_COMPLETE.md` - Bootstrap summary
- `ZERO_SETUP.md` - Zero-cache options
- `.claude/PROJECT_MEMORY.md` - This file

## Reference

- Zero Docs: https://zero.rocicorp.dev/
- WebRTC API: https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API
- PRD: See `PRD.md` for complete requirements
