#!/bin/bash

# Tuition Management System Backend - Setup & Installation Guide

echo "🚀 Tuition Management System Backend Setup"
echo "==========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install Node.js v18+ first."
  exit 1
fi

# Check if Yarn is installed
if ! command -v yarn &> /dev/null; then
  echo "❌ Yarn is not installed. Installing Yarn globally..."
  npm install -g yarn
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ Yarn version: $(yarn --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
yarn install

echo ""
echo "✅ Dependencies installed successfully!"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
  echo "⚠️  .env file not found. Creating from .env.example..."
  cp .env.example .env
  echo "✅ Created .env file. Please configure your environment variables."
else
  echo "✅ .env file already exists."
fi

echo ""
echo "📋 SETUP COMPLETE!"
echo "==========================================="
echo ""
echo "📝 NEXT STEPS:"
echo ""
echo "1️⃣  Configure Environment Variables:"
echo "   - Edit .env file"
echo "   - Set MONGODB_URI (ensure MongoDB is running)"
echo "   - Set JWT_SECRET and JWT_REFRESH_SECRET"
echo "   - Set RESEND_API_KEY for email service"
echo ""
echo "2️⃣  Start MongoDB (if local):"
echo "   mongod"
echo ""
echo "3️⃣  Start Development Server:"
echo "   yarn start:dev"
echo ""
echo "4️⃣  Access API Documentation:"
echo "   http://localhost:3000/api/docs (Swagger UI)"
echo ""
echo "5️⃣  Health Check Endpoint:"
echo "   curl http://localhost:3000/api/v1/health"
echo ""
echo "📚 USEFUL COMMANDS:"
echo ""
echo "   yarn start:dev        - Start in watch mode"
echo "   yarn start:debug      - Start with debugger"
echo "   yarn build            - Build for production"
echo "   yarn start:prod       - Run production build"
echo "   yarn lint             - Run ESLint"
echo "   yarn format           - Format code with Prettier"
echo "   yarn test             - Run unit tests"
echo "   yarn test:e2e         - Run end-to-end tests"
echo ""
echo "==========================================="
