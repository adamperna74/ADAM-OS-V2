#!/bin/bash
set -e

echo "============================================"
echo "Adam OS v2 — Setup"
echo "============================================"

# Generate secrets
POSTGRES_PASSWORD=$(openssl rand -hex 16)
SECRET_KEY=$(openssl rand -hex 32)

# Check for Anthropic key
if [ -z "$ANTHROPIC_API_KEY" ]; then
  echo ""
  echo "Enter your Anthropic API key (starts with sk-ant-):"
  read -r ANTHROPIC_API_KEY
fi

# Write .env
cat > .env << ENV
POSTGRES_PASSWORD=$POSTGRES_PASSWORD
SECRET_KEY=$SECRET_KEY
ANTHROPIC_API_KEY=$ANTHROPIC_API_KEY
GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID:-618433054866-1tl335um87pns1gjpt262ml9ahnd7kum.apps.googleusercontent.com}
GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET:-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}
ENV

echo "✅ .env created"

# Build and start
echo ""
echo "Building and starting Adam OS v2..."
docker compose down -v 2>/dev/null || true
docker compose build --no-cache
docker compose up -d

echo ""
echo "Waiting for database..."
sleep 8

echo "Creating your account..."
docker compose exec -T backend python3 seed.py

echo ""
echo "============================================"
echo "✅ Adam OS v2 is running!"
echo ""
echo "  URL:      http://localhost:3000"
echo "  Email:    adamperna74@gmail.com"
echo "  Password: cIAP1988!"
echo "============================================"
