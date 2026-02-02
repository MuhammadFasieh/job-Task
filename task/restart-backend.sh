#!/bin/bash

echo "🔄 Restarting backend server..."

# Find and kill existing backend processes
echo "Stopping existing backend processes..."
pkill -f "node.*server.js" 2>/dev/null
pkill -f "nodemon.*server.js" 2>/dev/null

# Wait a moment for processes to stop
sleep 2

# Check if .env is configured correctly
cd "$(dirname "$0")/backend" || exit 1

if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    exit 1
fi

if grep -q "ENABLE_MTLS=true" .env; then
    echo "✓ mTLS is enabled"
else
    echo "⚠️  Warning: ENABLE_MTLS is not set to true"
fi

# Check certificates
if [ -f certs/server.crt ] && [ -f certs/server.key ] && [ -f certs/ca.crt ]; then
    echo "✓ Certificates found"
else
    echo "❌ Error: Missing certificates in certs/ directory"
    exit 1
fi

echo ""
echo "Starting backend server..."
echo "Press Ctrl+C to stop"
echo ""

npm run dev
