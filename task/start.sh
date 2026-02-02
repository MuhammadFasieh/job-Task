#!/bin/bash

# Setup script for Auth Dashboard

echo "🚀 Starting Auth Dashboard Setup..."

# Check if MongoDB is running
if ! lsof -i :27017 > /dev/null 2>&1; then
    echo "⚠️  MongoDB is not running on port 27017"
    echo "   Please start MongoDB first:"
    echo "   - macOS (Homebrew): brew services start mongodb-community"
    echo "   - Docker: docker run -d -p 27017:27017 --name mongodb mongo"
    echo "   - Or use MongoDB Atlas connection string"
    echo ""
    read -p "Press Enter to continue anyway, or Ctrl+C to exit..."
fi

# Check if .env exists
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating backend/.env file..."
    cp backend/env.example backend/.env
    echo "✅ Created backend/.env - you may want to update MongoDB URI if needed"
else
    echo "✅ backend/.env already exists"
fi

echo ""
echo "📦 Dependencies should already be installed"
echo ""
echo "🎯 To start the application:"
echo ""
echo "1. Start Backend (in one terminal):"
echo "   cd backend && npm run dev"
echo ""
echo "2. Start Frontend (in another terminal):"
echo "   cd frontend && npm run dev"
echo ""
echo "3. (Optional) Start Keycloak for OAuth:"
echo "   docker compose -f docker-compose.keycloak.yml up"
echo ""
echo "🌐 URLs:"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:5000"
echo "   Keycloak: http://localhost:8080 (if started)"
echo ""
