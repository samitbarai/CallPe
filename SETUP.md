# CallPe Setup Guide

This guide will help you set up the CallPe development environment.

## Quick Start

Run the automated setup script:

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

Then start the development server:

```bash
npm run dev
```

## Manual Setup

If you prefer to set up manually, follow these steps:

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and configure:
- `VITE_ZERO_SERVER_URL` - Zero-cache server URL (default: http://localhost:4848)
- `DATABASE_URL` - PostgreSQL connection string
- `VITE_STUN_SERVER` - STUN server for WebRTC (default: Google's public STUN)

### 3. Start Database & Zero-cache

Using Docker Compose (recommended):

```bash
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Zero-cache on port 4848

The database schema and seed data will be automatically loaded.

### 4. Verify Services

Check that services are running:

```bash
docker-compose ps
```

View logs:

```bash
docker-compose logs -f
```

### 5. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Database Management

### Access PostgreSQL

```bash
docker-compose exec postgres psql -U postgres -d callpe
```

### Run Migrations

```bash
docker-compose exec postgres psql -U postgres -d callpe -f /docker-entrypoint-initdb.d/01-schema.sql
```

### Reset Database

```bash
docker-compose down -v
docker-compose up -d
```

## Troubleshooting

### Port Conflicts

If ports 5432 or 4848 are already in use, modify `docker-compose.yml`:

```yaml
ports:
  - "5433:5432"  # Change 5432 to another port
```

Then update `.env`:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/callpe
```

### Zero-cache Connection Issues

Check if Zero-cache is healthy:

```bash
curl http://localhost:4848/health
```

If unhealthy, check logs:

```bash
docker-compose logs zero-cache
```

### Database Connection Issues

Verify PostgreSQL is accepting connections:

```bash
docker-compose exec postgres pg_isready -U postgres
```

## Architecture Overview

```
┌─────────────────┐
│  React Frontend │ (Port 3000)
│   Vite Dev      │
└────────┬────────┘
         │
         ├─── Zero Client (local-first sync)
         │
         ▼
┌─────────────────┐
│   Zero-cache    │ (Port 4848)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │ (Port 5432)
│   Database      │
└─────────────────┘
```

## Next Steps

1. **Review the PRD**: See [PRD.md](PRD.md) for product requirements
2. **Understand the Schema**: Check [database/schema.sql](database/schema.sql)
3. **Explore Components**: Review starter components in `src/components/`
4. **Implement Features**: Start with Week 1-2 deliverables from the PRD

## Development Workflow

1. Make changes to React components in `src/`
2. Vite will hot-reload changes automatically
3. Database changes sync via Zero-cache
4. Use React DevTools and browser console for debugging

## Testing Database Queries

You can test Zero queries using the browser console:

```javascript
// In browser console after app loads
const zero = window.zero; // Expose in development
const users = await zero.query.users.run();
console.log(users);
```

## Resources

- [Zero Documentation](https://zero.rocicorp.dev/)
- [WebRTC API](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- [React Documentation](https://react.dev/)
- [Vite Guide](https://vitejs.dev/guide/)
