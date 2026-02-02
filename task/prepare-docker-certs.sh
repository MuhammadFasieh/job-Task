#!/bin/bash

# Helper script to prepare Docker environment for certificate generation
# This pre-pulls the Alpine image to avoid network timeouts during build

echo "🔧 Preparing Docker environment for certificate generation"
echo "========================================================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running"
    echo "   Please start Docker and try again"
    exit 1
fi

# Check if alpine image exists
if docker images alpine:latest --format "{{.Repository}}:{{.Tag}}" 2>/dev/null | grep -q "alpine:latest"; then
    echo "✓ Alpine image already available locally"
    echo ""
    echo "You can now run: ./generate-certs-docker.sh"
    exit 0
fi

echo "Alpine image not found locally. Pulling from Docker Hub..."
echo "(This may take a few minutes depending on your connection)"
echo ""

if docker pull alpine:latest; then
    echo ""
    echo "✅ Successfully pulled Alpine image"
    echo ""
    echo "You can now run: ./generate-certs-docker.sh"
else
    echo ""
    echo "❌ Failed to pull Alpine image"
    echo ""
    echo "This could be due to:"
    echo "  - Network connectivity issues"
    echo "  - Docker Hub being unavailable"
    echo "  - Firewall/proxy restrictions"
    echo ""
    echo "💡 Solutions:"
    echo "  1. Check your internet connection and try again"
    echo "  2. Wait a few minutes and retry (Docker Hub might be temporarily unavailable)"
    echo "  3. Use direct certificate generation instead: ./generate-certs.sh"
    exit 1
fi
