#!/bin/bash

# CallPe Setup Script
# This script sets up the development environment for CallPe

set -e

echo "🚀 Setting up CallPe development environment..."

# Check for required tools
command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required but not installed. Aborting."; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "❌ Docker is required but not installed. Aborting."; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "❌ Docker Compose is required but not installed. Aborting."; exit 1; }

echo "✅ Required tools found"

# Install npm dependencies
echo "📦 Installing npm dependencies..."
npm install

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
fi

# Start Docker services
echo "🐳 Starting Docker services (Postgres + Zero-cache)..."
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 5

# Check if services are running
if docker-compose ps | grep -q "Up"; then
    echo "✅ Docker services are running"
else
    echo "❌ Failed to start Docker services"
    exit 1
fi

echo ""
echo "✨ Setup complete! You can now start developing."
echo ""
echo "Next steps:"
echo "  1. Review and update .env file if needed"
echo "  2. Run 'npm run dev' to start the development server"
echo "  3. Visit http://localhost:3000"
echo ""
echo "Useful commands:"
echo "  - npm run dev       : Start development server"
echo "  - docker-compose logs -f : View Docker logs"
echo "  - docker-compose down    : Stop Docker services"
