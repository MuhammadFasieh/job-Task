#!/bin/bash

# mTLS Setup and Verification Script
# This script helps set up and verify mTLS configuration

set -e

echo "🔧 mTLS Setup and Verification"
echo "=============================="
echo ""

BACKEND_DIR="./backend"
CERT_DIR="$BACKEND_DIR/certs"
ENV_FILE="$BACKEND_DIR/.env"
ENV_EXAMPLE="$BACKEND_DIR/env.example"

# Check if backend directory exists
if [ ! -d "$BACKEND_DIR" ]; then
    echo "❌ Error: Backend directory not found: $BACKEND_DIR"
    exit 1
fi

# Step 1: Check/create .env file
echo "1. Checking .env file..."
if [ ! -f "$ENV_FILE" ]; then
    echo "   ⚠️  .env file not found. Creating from env.example..."
    if [ -f "$ENV_EXAMPLE" ]; then
        cp "$ENV_EXAMPLE" "$ENV_FILE"
        echo "   ✓ Created $ENV_FILE"
        echo "   ⚠️  Please review and update MongoDB URI if needed"
    else
        echo "   ❌ Error: env.example not found!"
        exit 1
    fi
else
    echo "   ✓ .env file exists"
fi

# Step 2: Ensure mTLS is enabled
echo ""
echo "2. Verifying mTLS configuration..."
if grep -q "ENABLE_MTLS=true" "$ENV_FILE" 2>/dev/null; then
    echo "   ✓ ENABLE_MTLS is enabled"
else
    echo "   ⚠️  ENABLE_MTLS is not set to true"
    echo "   Updating .env file..."
    if grep -q "ENABLE_MTLS=" "$ENV_FILE" 2>/dev/null; then
        sed -i '' 's/ENABLE_MTLS=.*/ENABLE_MTLS=true/' "$ENV_FILE"
    else
        echo "ENABLE_MTLS=true" >> "$ENV_FILE"
    fi
    echo "   ✓ Updated ENABLE_MTLS=true"
fi

# Step 3: Check port configuration
echo ""
echo "3. Checking port configuration..."
PORT=$(grep "^PORT=" "$ENV_FILE" 2>/dev/null | cut -d'=' -f2 || echo "5001")
if [ "$PORT" = "5001" ]; then
    echo "   ✓ Port is set to 5001 (correct for mTLS)"
else
    echo "   ⚠️  Port is set to $PORT (expected 5001 for mTLS)"
    echo "   Updating to port 5001..."
    if grep -q "^PORT=" "$ENV_FILE" 2>/dev/null; then
        sed -i '' "s/^PORT=.*/PORT=5001/" "$ENV_FILE"
    else
        echo "PORT=5001" >> "$ENV_FILE"
    fi
    echo "   ✓ Updated PORT=5001"
fi

# Step 4: Verify certificates exist
echo ""
echo "4. Verifying certificates..."
CERT_FILES=("ca.crt" "ca.key" "server.crt" "server.key" "client.crt" "client.key")
MISSING_CERTS=()

for cert_file in "${CERT_FILES[@]}"; do
    if [ -f "$CERT_DIR/$cert_file" ]; then
        echo "   ✓ $cert_file exists"
    else
        echo "   ❌ $cert_file is missing"
        MISSING_CERTS+=("$cert_file")
    fi
done

if [ ${#MISSING_CERTS[@]} -gt 0 ]; then
    echo ""
    echo "   ⚠️  Missing certificates detected!"
    echo "   Run ./generate-certs.sh to generate certificates"
    exit 1
fi

# Step 5: Verify certificate permissions
echo ""
echo "5. Checking certificate permissions..."
if [ -r "$CERT_DIR/server.key" ] && [ -r "$CERT_DIR/server.crt" ] && [ -r "$CERT_DIR/ca.crt" ]; then
    echo "   ✓ Certificates are readable"
else
    echo "   ⚠️  Some certificates may not be readable"
    echo "   Fixing permissions..."
    chmod 644 "$CERT_DIR"/*.crt 2>/dev/null || true
    chmod 600 "$CERT_DIR"/*.key 2>/dev/null || true
    echo "   ✓ Updated permissions"
fi

# Step 6: Verify certificate validity (basic check)
echo ""
echo "6. Verifying certificate validity..."
if command -v openssl &> /dev/null; then
    if openssl x509 -in "$CERT_DIR/server.crt" -noout -text &> /dev/null; then
        echo "   ✓ Server certificate is valid"
    else
        echo "   ⚠️  Server certificate may be invalid"
    fi
    
    if openssl x509 -in "$CERT_DIR/ca.crt" -noout -text &> /dev/null; then
        echo "   ✓ CA certificate is valid"
    else
        echo "   ⚠️  CA certificate may be invalid"
    fi
else
    echo "   ⚠️  OpenSSL not found, skipping certificate validation"
fi

echo ""
echo "✅ Setup verification complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Start the backend server:"
echo "      cd backend && npm run dev"
echo ""
echo "   2. You should see: 'mTLS-enabled HTTPS server running on port 5001'"
echo ""
echo "   3. Test mTLS connection:"
echo "      ./test-mtls.sh"
echo ""
echo "   4. For browser testing, trust the CA certificate:"
echo "      ./trust-certificate.sh"
echo ""
