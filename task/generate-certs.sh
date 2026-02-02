#!/bin/bash

# Certificate Generation Script for mTLS
# Generates CA, server, and client certificates

set -e

CERT_DIR="./backend/certs"

echo "🔐 Generating mTLS Certificates"
echo "================================"
echo ""

# Create certs directory if it doesn't exist
mkdir -p "$CERT_DIR"
cd "$CERT_DIR"

# Clean up any existing certificates (optional - comment out if you want to keep existing)
# rm -f *.crt *.key *.csr *.srl 2>/dev/null || true

echo "1. Generating Certificate Authority (CA)..."
openssl genrsa -out ca.key 2048
openssl req -x509 -new -nodes -key ca.key -sha256 -days 365 -out ca.crt \
  -subj "/CN=Demo-CA/O=Demo-Org/C=US"

echo "✓ CA certificate generated: ca.crt"
echo ""

echo "2. Generating Server Certificate..."
openssl genrsa -out server.key 2048
openssl req -new -key server.key -out server.csr \
  -subj "/CN=localhost/O=Demo-Server/C=US"

# Create server certificate signed by CA
openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -out server.crt -days 365 -sha256 \
  -extensions v3_req -extfile <(
    echo "[v3_req]"
    echo "subjectAltName=DNS:localhost,DNS:*.localhost,IP:127.0.0.1,IP:::1"
  )

echo "✓ Server certificate generated: server.crt"
echo ""

echo "3. Generating Client Certificate..."
openssl genrsa -out client.key 2048
openssl req -new -key client.key -out client.csr \
  -subj "/CN=client/O=Demo-Client/C=US"

# Create client certificate signed by CA
openssl x509 -req -in client.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -out client.crt -days 365 -sha256

echo "✓ Client certificate generated: client.crt"
echo ""

# Clean up CSR files
rm -f *.csr *.srl 2>/dev/null || true

echo "✅ All certificates generated successfully!"
echo ""
echo "Generated files:"
echo "  - ca.crt (Certificate Authority)"
echo "  - ca.key (CA private key)"
echo "  - server.crt (Server certificate)"
echo "  - server.key (Server private key)"
echo "  - client.crt (Client certificate)"
echo "  - client.key (Client private key)"
echo ""
echo "⚠️  Security Note: Keep private keys (.key files) secure and never commit them to version control!"
echo ""
