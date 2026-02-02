#!/bin/bash

# mTLS Test Script
# This script tests the mTLS-enabled backend using curl with client certificates

echo "🔒 Testing mTLS Connection"
echo "=========================="
echo ""

CERT_DIR="./backend/certs"
BASE_URL="https://localhost:5001"

# Check if certificates exist
if [ ! -f "$CERT_DIR/client.crt" ] || [ ! -f "$CERT_DIR/client.key" ] || [ ! -f "$CERT_DIR/ca.crt" ]; then
    echo "❌ Error: Missing certificates in $CERT_DIR"
    echo "   Required files: client.crt, client.key, ca.crt"
    exit 1
fi

# Check if server is running
if ! curl -k -s --connect-timeout 2 "$BASE_URL" > /dev/null 2>&1; then
    echo "⚠️  Warning: Server may not be running on $BASE_URL"
    echo "   Start the backend server first: cd backend && npm run dev"
    echo ""
fi

echo "1. Testing without client certificate (should fail):"
echo "   curl -k $BASE_URL/api/auth/me"
curl -k -w "\nHTTP Status: %{http_code}\n" "$BASE_URL/api/auth/me" 2>&1 | head -5
echo ""

echo "2. Testing with client certificate (should work):"
echo "   curl --cert $CERT_DIR/client.crt --key $CERT_DIR/client.key --cacert $CERT_DIR/ca.crt $BASE_URL/api/auth/me"
curl --cert "$CERT_DIR/client.crt" --key "$CERT_DIR/client.key" --cacert "$CERT_DIR/ca.crt" \
  -w "\nHTTP Status: %{http_code}\n" \
  "$BASE_URL/api/auth/me" 2>&1 | head -10
echo ""

echo "3. Testing signup endpoint with client certificate:"
echo "   curl --cert ... -X POST -H 'Content-Type: application/json' -d '{\"email\":\"test@example.com\",\"password\":\"test123\"}' $BASE_URL/api/auth/signup"
curl --cert "$CERT_DIR/client.crt" --key "$CERT_DIR/client.key" --cacert "$CERT_DIR/ca.crt" \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234"}' \
  -w "\nHTTP Status: %{http_code}\n" \
  "$BASE_URL/api/auth/signup" 2>&1 | head -15
echo ""

echo "✅ mTLS test completed!"
echo ""
echo "Note: Browser access requires installing the client certificate."
echo "See README or run this script for API testing."
