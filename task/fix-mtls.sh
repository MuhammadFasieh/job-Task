#!/bin/bash

echo "🔧 Fixing mTLS Configuration"
echo "============================"
echo ""

cd "$(dirname "$0")/backend" || exit 1

# Ensure ENABLE_MTLS is true
if grep -q "ENABLE_MTLS=false" .env 2>/dev/null; then
    echo "⚠️  ENABLE_MTLS is false, setting to true..."
    sed -i '' 's/ENABLE_MTLS=false/ENABLE_MTLS=true/' .env
    echo "✓ Updated ENABLE_MTLS=true"
elif grep -q "ENABLE_MTLS=true" .env 2>/dev/null; then
    echo "✓ ENABLE_MTLS is already true"
else
    echo "ENABLE_MTLS=true" >> .env
    echo "✓ Added ENABLE_MTLS=true"
fi

# Verify certificates exist
if [ -f certs/server.crt ] && [ -f certs/server.key ] && [ -f certs/ca.crt ]; then
    echo "✓ Certificates found"
else
    echo "❌ Error: Missing certificates!"
    exit 1
fi

# Stop existing processes
echo ""
echo "Stopping existing backend processes..."
pkill -f "node.*server.js" 2>/dev/null
pkill -f "nodemon.*server.js" 2>/dev/null
sleep 2

# Verify configuration
echo ""
echo "Current configuration:"
grep -E "ENABLE_MTLS|MTLS_STRICT|PORT" .env | head -5

echo ""
echo "✅ Configuration fixed!"
echo ""
echo "📋 Next steps:"
echo "   1. Start the backend server:"
echo "      cd backend && npm run dev"
echo ""
echo "   2. You should see: 'mTLS-enabled HTTPS server running on port 5001'"
echo ""
echo "   3. Test with: curl -k https://localhost:5001/api/auth/me"
echo ""
