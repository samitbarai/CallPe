# CallPe

A peer-to-peer, real-time audio calling app built with React, TypeScript, Zero, and WebRTC.

## Features

- P2P audio calling between registered users
- Group calls up to 4 participants (mesh topology)
- Local-first signaling and call state via Zero
- Loudspeaker/earpiece toggle
- Per-user call duration tracking
- Post-call summary & history list
- Contact search and quick redial

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **State/Sync**: Zero client (local-first)
- **Backend**: Postgres 15+, Zero-cache
- **Media**: WebRTC (ICE + STUN/TURN)
- **Auth**: Node + Express + JWT

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+
- Docker (for Zero-cache)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Set up the database:

```bash
# Create database
createdb callpe

# Run migrations
psql -d callpe -f database/schema.sql

# Optional: Load seed data
psql -d callpe -f database/seed.sql
```

4. Start Zero-cache server (requires Docker):

```bash
# TODO: Add Zero-cache Docker setup
```

5. Start the development server:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Project Structure

```
callpe/
├── database/           # Database schemas and migrations
│   ├── schema.sql     # Main schema
│   ├── migrations/    # SQL migrations
│   └── seed.sql       # Seed data
├── src/
│   ├── components/    # React components
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Zero client and utilities
│   ├── types/         # TypeScript type definitions
│   └── styles/        # CSS styles
├── PRD.md            # Product Requirements Document
└── README.md
```

## Database Schema

See [database/schema.sql](database/schema.sql) for the complete schema.

Main tables:
- `users` - User profiles
- `calls` - Call records
- `call_participants` - Participant join/leave tracking
- `signals` - WebRTC signaling messages

## Development

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## License

MIT

## Reference

See [PRD.md](PRD.md) for the complete Product Requirements Document.
