# CallPe Project Structure

## Overview

This document provides an overview of the CallPe project structure after bootstrapping.

## Directory Layout

```
callpe/
├── database/                           # Database schemas and migrations
│   ├── migrations/
│   │   └── 001_initial_schema.sql     # Initial database migration
│   ├── schema.sql                     # Complete database schema
│   └── seed.sql                       # Development seed data
│
├── scripts/                           # Utility scripts
│   └── setup.sh                       # Automated setup script
│
├── src/                               # Frontend source code
│   ├── components/                    # React components
│   │   ├── CallList.tsx              # Call history component
│   │   ├── CallScreen.tsx            # Active call UI
│   │   └── IncomingCallBanner.tsx    # Incoming call notification
│   │
│   ├── hooks/                         # Custom React hooks
│   │   ├── useCallTimer.ts           # Call duration timer hook
│   │   └── useZeroQuery.ts           # Zero query subscription hook
│   │
│   ├── lib/                           # Libraries and utilities
│   │   ├── webrtc-config.ts          # WebRTC configuration
│   │   ├── zero-client.ts            # Zero client initialization
│   │   └── zero-schema.ts            # Zero schema definition
│   │
│   ├── styles/                        # CSS styles
│   │   ├── App.css
│   │   └── index.css
│   │
│   ├── types/                         # TypeScript type definitions
│   │   └── index.ts                  # Database and app types
│   │
│   ├── App.tsx                        # Root React component
│   ├── main.tsx                       # Application entry point
│   └── vite-env.d.ts                 # Vite environment types
│
├── .env                               # Environment variables (gitignored)
├── .env.example                       # Environment variables template
├── .gitignore                         # Git ignore rules
├── docker-compose.yml                 # Docker services configuration
├── eslint.config.js                   # ESLint configuration
├── index.html                         # HTML entry point
├── package.json                       # NPM dependencies and scripts
├── PRD.md                             # Product Requirements Document
├── PROJECT_STRUCTURE.md               # This file
├── README.md                          # Project documentation
├── SETUP.md                           # Setup guide
├── tsconfig.json                      # TypeScript configuration
├── tsconfig.app.json                  # TypeScript app configuration
├── tsconfig.node.json                 # TypeScript node configuration
└── vite.config.ts                     # Vite configuration
```

## Key Files

### Database

- **[database/schema.sql](database/schema.sql)** - Complete PostgreSQL schema with users, calls, call_participants, and signals tables
- **[database/migrations/001_initial_schema.sql](database/migrations/001_initial_schema.sql)** - Initial migration script
- **[database/seed.sql](database/seed.sql)** - Test data for development

### Frontend Core

- **[src/main.tsx](src/main.tsx)** - React application entry point
- **[src/App.tsx](src/App.tsx)** - Root component
- **[index.html](index.html)** - HTML template

### Zero Integration

- **[src/lib/zero-schema.ts](src/lib/zero-schema.ts)** - Defines Zero schema matching Postgres tables
- **[src/lib/zero-client.ts](src/lib/zero-client.ts)** - Zero client initialization and singleton
- **[src/hooks/useZeroQuery.ts](src/hooks/useZeroQuery.ts)** - React hook for Zero queries

### WebRTC

- **[src/lib/webrtc-config.ts](src/lib/webrtc-config.ts)** - WebRTC configuration, ICE servers, and PeerConnection wrapper

### Components

- **[src/components/CallList.tsx](src/components/CallList.tsx)** - Call history list (placeholder)
- **[src/components/CallScreen.tsx](src/components/CallScreen.tsx)** - Active call UI (placeholder)
- **[src/components/IncomingCallBanner.tsx](src/components/IncomingCallBanner.tsx)** - Incoming call notification (placeholder)

### Hooks

- **[src/hooks/useCallTimer.ts](src/hooks/useCallTimer.ts)** - Live call duration timer
- **[src/hooks/useZeroQuery.ts](src/hooks/useZeroQuery.ts)** - Zero query subscription

### Types

- **[src/types/index.ts](src/types/index.ts)** - TypeScript types for User, Call, CallParticipant, Signal, and WebRTC

### Configuration

- **[vite.config.ts](vite.config.ts)** - Vite bundler configuration
- **[tsconfig.json](tsconfig.json)** - TypeScript root configuration
- **[eslint.config.js](eslint.config.js)** - ESLint linting rules
- **[docker-compose.yml](docker-compose.yml)** - PostgreSQL and Zero-cache services

### Environment

- **[.env.example](.env.example)** - Template for environment variables
- **[.env](.env)** - Actual environment configuration (gitignored)

## Database Schema

### Tables

1. **users** - User profiles with phone, display_name, avatar
2. **calls** - Call records with status, type, timestamps
3. **call_participants** - Join/leave tracking with duration, mute, speaker state
4. **signals** - WebRTC signaling messages (offer, answer, ICE)

### Call States

- `calling` - Outgoing call initiated
- `ringing` - Incoming call notification
- `ongoing` - Active call in progress
- `busy` - Callee unavailable
- `declined` - Callee rejected
- `missed` - Caller hung up before answer
- `ended` - Call completed

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + TypeScript + Vite |
| State/Sync | Zero (local-first) |
| Database | PostgreSQL 15+ |
| Media | WebRTC (ICE + STUN/TURN) |
| Build | Vite 6 |
| Linting | ESLint 9 |

## Next Steps

1. **Week 1-2**: Implement user authentication and contact list
2. **Week 3**: Build 1-to-1 calling with WebRTC
3. **Week 4**: Add group call support (≤4 participants)
4. **Week 5**: Implement call controls (mute, speaker, timers)
5. **Week 6**: Build call history and summary UI

See [PRD.md](PRD.md) for the complete roadmap.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Start database + Zero-cache
docker-compose up -d

# View Docker logs
docker-compose logs -f

# Stop Docker services
docker-compose down
```

## References

- **[PRD.md](PRD.md)** - Product Requirements Document
- **[README.md](README.md)** - Project overview and quick start
- **[SETUP.md](SETUP.md)** - Detailed setup instructions
