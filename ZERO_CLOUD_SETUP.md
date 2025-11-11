# Zero Cloud Setup Guide for CallPe

## Important: Zero Cloud Service Status

**Update (2025)**: Zero by Rocicorp does **NOT** have a fully managed cloud service like Firebase or Supabase. You need to **self-host** the `zero-cache` server.

## What Zero Cloud Setup Actually Means

When we say "Zero Cloud", we mean deploying the `zero-cache` server to a cloud platform like:
- Railway
- Fly.io
- Render
- AWS/GCP/Azure
- Your own VPS

## Prerequisites

### 1. PostgreSQL Requirements

✅ Your current setup already meets these:
- PostgreSQL 15+ (you have 15-alpine)
- Logical replication enabled
- `wal_level` set to `logical`

### 2. What You Need to Deploy

**zero-cache server** - A stateful web service that:
- Connects to your PostgreSQL database
- Maintains a SQLite replica for fast queries
- Syncs data to clients over WebSockets
- Runs on port 4848 by default

## Deployment Options

### Option 1: Railway (Recommended - Easiest) ⭐

Railway has a one-click deploy template for Zero:

**Steps:**

1. **Visit Railway Template**
   ```
   https://railway.com/deploy/Z-5ubo
   ```

2. **Configure Environment Variables**
   ```env
   ZERO_UPSTREAM_DB=postgresql://postgres:postgres@your-db-host:5432/callpe
   PORT=4848
   ```

3. **Deploy**
   - Click "Deploy Now"
   - Railway will build and deploy zero-cache
   - You'll get a URL like: `https://your-app.up.railway.app`

4. **Update CallPe .env**
   ```env
   VITE_ZERO_SERVER_URL=https://your-app.up.railway.app
   ```

**Cost**: ~$5-10/month

### Option 2: Fly.io (Good Performance)

1. **Install Fly CLI**
   ```bash
   brew install flyctl
   fly auth login
   ```

2. **Clone Zero Repository**
   ```bash
   git clone https://github.com/rocicorp/zero
   cd zero/packages/zero-cache
   ```

3. **Create fly.toml**
   ```toml
   app = "callpe-zero-cache"

   [build]
     dockerfile = "Dockerfile"

   [env]
     PORT = "4848"

   [[services]]
     internal_port = 4848
     protocol = "tcp"

     [[services.ports]]
       port = 80
       handlers = ["http"]
     [[services.ports]]
       port = 443
       handlers = ["tls", "http"]
   ```

4. **Set Database Secret**
   ```bash
   fly secrets set ZERO_UPSTREAM_DB="postgresql://postgres:postgres@your-db:5432/callpe"
   ```

5. **Deploy**
   ```bash
   fly deploy
   ```

**Cost**: ~$3-8/month

### Option 3: Self-Host with Docker (Full Control)

1. **Clone Zero Repository**
   ```bash
   git clone https://github.com/rocicorp/zero
   cd zero
   ```

2. **Build zero-cache**
   ```bash
   cd packages/zero-cache
   npm install
   npm run build
   ```

3. **Create Dockerfile** (if not exists)
   ```dockerfile
   FROM node:20-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install --production
   COPY . .
   EXPOSE 4848
   CMD ["npm", "start"]
   ```

4. **Run with Docker**
   ```bash
   docker build -t callpe-zero-cache .
   docker run -d \
     -p 4848:4848 \
     -e ZERO_UPSTREAM_DB="postgresql://postgres:postgres@host.docker.internal:5433/callpe" \
     --name callpe-zero-cache \
     callpe-zero-cache
   ```

### Option 4: Local Development (No Cloud)

For local development, run zero-cache directly:

1. **Clone and Build**
   ```bash
   git clone https://github.com/rocicorp/zero
   cd zero/packages/zero-cache
   npm install
   npm run build
   ```

2. **Create .env**
   ```env
   ZERO_UPSTREAM_DB=postgresql://postgres:postgres@localhost:5433/callpe
   PORT=4848
   ```

3. **Run**
   ```bash
   npm start
   ```

4. **Keep Running**
   - zero-cache must stay running while developing
   - Your React app connects to `http://localhost:4848`

## PostgreSQL Configuration for Zero

### Enable Logical Replication

Your Docker PostgreSQL needs logical replication enabled:

**Update docker-compose.yml:**
```yaml
services:
  postgres:
    image: postgres:15-alpine
    command: postgres -c wal_level=logical
    environment:
      POSTGRES_DB: callpe
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5433:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
      - ./database/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql
      - ./database/seed.sql:/docker-entrypoint-initdb.d/02-seed.sql
```

### For Cloud PostgreSQL Providers

**Google Cloud SQL:**
- Enable flag: `cloudsql.logical_decoding = on`

**AWS RDS:**
- Parameter group: `rds.logical_replication = 1`

**Supabase:**
- Requires version 15.8.1.083+
- Logical replication enabled by default

**Neon:**
- Logical replication supported
- Note: Keeps connection open (billing implications)

## Complete Setup Steps (Railway Example)

### Step 1: Prepare PostgreSQL

1. **Make PostgreSQL Publicly Accessible** (if using Docker locally)

   For development, you can use ngrok or similar:
   ```bash
   ngrok tcp 5433
   ```

   Or deploy PostgreSQL to a cloud provider (Supabase, Neon, etc.)

2. **Update docker-compose.yml**
   ```yaml
   postgres:
     command: postgres -c wal_level=logical
   ```

3. **Restart PostgreSQL**
   ```bash
   docker-compose down -v
   docker-compose up -d
   ```

### Step 2: Deploy zero-cache to Railway

1. Click: https://railway.com/deploy/Z-5ubo

2. Set environment variable:
   ```
   ZERO_UPSTREAM_DB=postgresql://postgres:postgres@your-db-url/callpe
   ```

3. Deploy and get your URL (e.g., `https://callpe.up.railway.app`)

### Step 3: Update CallPe Configuration

1. **Update .env**
   ```env
   VITE_ZERO_SERVER_URL=https://callpe.up.railway.app
   ```

2. **Restart dev server**
   ```bash
   # Kill current server
   # Restart
   npm run dev
   ```

### Step 4: Test Connection

In your React app, the Zero client should now connect:

```typescript
// src/lib/zero-client.ts already configured
const zero = initZeroClient('user-123');

// Test query
const users = await zero.query.users.run();
console.log(users);
```

## Recommended Setup for CallPe MVP

### Quick Start (Local Development)

**Option A: Local zero-cache**
```bash
# Terminal 1: PostgreSQL
docker-compose up

# Terminal 2: zero-cache
cd /path/to/zero/packages/zero-cache
ZERO_UPSTREAM_DB=postgresql://postgres:postgres@localhost:5433/callpe npm start

# Terminal 3: React app
npm run dev
```

### Production Ready (Cloud)

**Option B: Railway + Supabase**
1. Move PostgreSQL to Supabase (free tier)
2. Deploy zero-cache to Railway
3. Deploy React app to Vercel
4. All connected via Zero sync

## Costs Breakdown

| Component | Provider | Monthly Cost |
|-----------|----------|--------------|
| PostgreSQL | Supabase Free | $0 |
| zero-cache | Railway Hobby | ~$5 |
| Frontend | Vercel Free | $0 |
| **Total** | | **~$5/month** |

Or:

| Component | Provider | Monthly Cost |
|-----------|----------|--------------|
| PostgreSQL | Local Docker | $0 |
| zero-cache | Local | $0 |
| Frontend | Local | $0 |
| **Total** | | **$0** |

## My Recommendation for You

Since you're building an MVP:

### Week 1-4: Local Development
```
Docker PostgreSQL (port 5433)
     ↓
Local zero-cache (port 4848)
     ↓
React Dev Server (port 3000)
```

**Setup:**
1. Keep current PostgreSQL Docker setup
2. Clone and run zero-cache locally
3. Develop features with full Zero sync

### Week 5+: Production
```
Supabase PostgreSQL
     ↓
Railway zero-cache
     ↓
Vercel Frontend
```

**Migration:**
1. Export data from local PostgreSQL
2. Import to Supabase
3. Deploy zero-cache to Railway
4. Deploy frontend to Vercel

## Next Steps

Would you like me to:

1. **Set up local zero-cache** - Clone repo and configure for local development
2. **Deploy to Railway** - Help you deploy zero-cache to Railway now
3. **Alternative approach** - Use direct PostgreSQL API for MVP, add Zero later

Let me know which path you prefer!
