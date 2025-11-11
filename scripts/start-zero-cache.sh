#!/bin/bash

# Start Zero-cache server for CallPe (Development Mode)
# NOTE: Permissions are deployed separately via `npm run dev:zero-cache`
# This script only starts the server

echo "🚀 Starting Zero-cache server (Development Mode)..."

# Set environment variables
export ZERO_UPSTREAM_DB="postgresql://postgres:postgres@localhost:5433/callpe"
export ZERO_REPLICA_FILE="/Users/samit.barai/Documents/callpe/.zero-cache/replica.db"
export ZERO_AUTH_SECRET="dev"
export PORT=4848
export NODE_ENV=development
export ZERO_LOG_LEVEL="info"

echo "📊 Configuration:"
echo "  Database: postgresql://localhost:5433/callpe"
echo "  Port: 4848"
echo "  Replica: /Users/samit.barai/Documents/callpe/.zero-cache/replica.db"
echo ""

# Change to project directory
cd "$(dirname "$0")/.."

# Run the zero-cache server
# Permissions should already be deployed by running: npm run dev:zero-cache
node /Users/samit.barai/Documents/zero/packages/zero/out/zero/src/cli.js
