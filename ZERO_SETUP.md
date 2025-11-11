# Zero-Cache Setup Guide

## Overview

Zero-cache is the sync server that sits between your React frontend and PostgreSQL database. It provides real-time synchronization of data changes.

## Current Status

The `@rocicorp/zero-cache` package is not publicly available on npm. Zero provides several deployment options:

## Option 1: Use Zero Cloud (Recommended for Production)

Zero offers a managed cloud service:

1. Visit [https://zero.rocicorp.dev/](https://zero.rocicorp.dev/)
2. Sign up for Zero Cloud
3. Connect your PostgreSQL database
4. Get your Zero server URL and auth token
5. Update `.env`:
   ```env
   VITE_ZERO_SERVER_URL=https://your-app.zero.rocicorp.dev
   VITE_ZERO_AUTH_TOKEN=your_token_here
   ```

## Option 2: Self-Host Zero-Cache (Advanced)

For self-hosting, you need to:

1. Clone Zero repository:
   ```bash
   git clone https://github.com/rocicorp/zero
   cd zero/packages/zero-cache
   ```

2. Build and run:
   ```bash
   npm install
   npm run build
   npm start
   ```

3. Configure connection to your PostgreSQL:
   ```bash
   export ZERO_UPSTREAM_DB=postgresql://postgres:postgres@localhost:5433/callpe
   ```

## Option 3: Direct PostgreSQL Access (Development Only)

For MVP development, you can bypass Zero-cache temporarily and query PostgreSQL directly:

### Setup Direct Access

1. Install PostgreSQL client:
   ```bash
   npm install pg
   ```

2. Create a simple query layer:
   ```typescript
   // src/lib/db-client.ts
   import { Pool } from 'pg';

   const pool = new Pool({
     connectionString: process.env.DATABASE_URL
   });

   export async function getUsers() {
     const result = await pool.query('SELECT * FROM users');
     return result.rows;
   }
   ```

3. This works for development but **won't provide real-time sync**.

## Option 4: Mock Zero for Development

For local development without real-time sync:

1. Create mock data layer
2. Use React Query or SWR for data fetching
3. Migrate to real Zero later

## Recommended Approach for CallPe MVP

Since Zero-cache setup is complex, I recommend:

### Phase 1: Local Development (Current)
- ✅ Use PostgreSQL directly
- Use React Query or basic fetch for data
- Build out UI and WebRTC functionality

### Phase 2: Add Zero Integration
- Set up Zero Cloud account
- Integrate Zero client (already configured)
- Enable real-time sync

## Current Configuration

Your project is already set up with:
- ✅ Zero client library installed
- ✅ Zero schema defined
- ✅ PostgreSQL running on port 5433
- ⏳ Zero-cache connection pending

## Next Steps

Choose one of the above options based on your needs:

1. **Quick Start**: Use direct PostgreSQL queries for now
2. **Production Ready**: Set up Zero Cloud
3. **Self-Hosted**: Build Zero-cache from source

Would you like me to implement Option 3 (direct PostgreSQL access) for development, or would you prefer to set up Zero Cloud?

## Zero Resources

- Documentation: https://zero.rocicorp.dev/
- GitHub: https://github.com/rocicorp/zero
- Discord: https://discord.gg/rocicorp
