#!/bin/bash

# Script to help trust the CA certificate on macOS

CERT_PATH="./backend/certs/ca.crt"

echo "🔒 Trusting CA Certificate for Browser Testing"
echo "================================================"
echo ""

if [ ! -f "$CERT_PATH" ]; then
    echo "❌ Error: Certificate not found at $CERT_PATH"
    exit 1
fi

echo "Certificate found: $CERT_PATH"
echo ""
echo "📋 Manual Steps to Trust Certificate:"
echo ""
echo "1. Open Keychain Access:"
echo "   - Press Cmd+Space, type 'Keychain Access', press Enter"
echo ""
echo "2. Import the CA Certificate:"
echo "   - File > Import Items"
echo "   - Select: $CERT_PATH"
echo "   - Choose 'login' keychain"
echo ""
echo "3. Trust the Certificate:"
echo "   - Find 'Demo-CA' in the Certificates category"
echo "   - Double-click it"
echo "   - Expand 'Trust' section"
echo "   - Set 'When using this certificate' to 'Always Trust'"
echo "   - Close and enter your password"
echo ""
echo "4. Restart your browser"
echo ""
echo "Alternative: Open certificate directly"
echo "-------------------------------------"
read -p "Open certificate file now? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    open "$CERT_PATH"
    echo "✓ Certificate opened. Follow steps 2-4 above in Keychain Access."
fi

echo ""
echo "💡 Quick Test:"
echo "   After trusting, visit: https://localhost:5001"
echo "   You should see the site load (may prompt for client cert)"
