#!/bin/bash
set -e

echo "============================================"
echo "  Barangay Management System - Deployment"
echo "============================================"
echo ""

echo "📦 Running database migrations..."
npx prisma migrate deploy --schema=packages/db/prisma/schema.prisma
echo "✅ Migrations complete"
echo ""

echo "🌱 Seeding database..."
cd packages/db && npx tsx seed.ts && cd ../..
echo "✅ Seed complete"
echo ""

echo "🏥 Running health check..."
HEALTH_URL="http://localhost:${PORT:-5000}/api/health"
if curl -sf "$HEALTH_URL" > /dev/null 2>&1; then
  echo "✅ Health check passed: $HEALTH_URL"
else
  echo "⚠️  Health check failed (server may not be running yet)"
fi
echo ""

echo "🎉 Deployment complete!"
