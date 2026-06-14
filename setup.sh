#!/bin/bash
# Farmer Query System - Quick Start Script (macOS/Linux)

set -e

echo "🌾 Farmer Query System - Complete Setup"
echo "========================================"
echo ""

# Check Python
echo "Checking Python installation..."
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 not found. Please install Python 3.7+"
    exit 1
fi
PYTHON_VERSION=$(python3 --version)
echo "✅ $PYTHON_VERSION"

# Check Node.js
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 16+"
    exit 1
fi
NODE_VERSION=$(node --version)
echo "✅ Node.js $NODE_VERSION"

echo ""
echo "Step 1: Setting up Python Virtual Environment..."
if [ ! -d ".venv" ]; then
    python3 -m venv .venv
    echo "✅ Virtual environment created"
else
    echo "✅ Virtual environment already exists"
fi

# Activate venv
source .venv/bin/activate
echo "✅ Virtual environment activated"

# Install Python dependencies
echo ""
echo "Step 2: Installing Python dependencies..."
pip install -q fastapi uvicorn langchain openai chromadb faiss-cpu python-multipart
echo "✅ Python dependencies installed"

# Setup frontend
echo ""
echo "Step 3: Setting up React frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    npm install
    echo "✅ Frontend dependencies installed"
else
    echo "✅ Frontend dependencies already exist"
fi
cd ..

# Create .env files
echo ""
echo "Step 4: Creating environment files..."
if [ ! -f "frontend/.env.local" ]; then
    cat > "frontend/.env.local" << EOF
REACT_APP_API_URL=http://localhost:5000/api
EOF
    echo "✅ Created frontend/.env.local"
fi

echo ""
echo "========================================" 
echo "Setup Complete! ✅"
echo "========================================"
echo ""
echo "To start the system:"
echo "  1. Backend:  python api_server.py"
echo "  2. Frontend: cd frontend && npm run dev"
echo ""
echo "Backend will be at:  http://localhost:5000"
echo "Frontend will be at: http://localhost:5173"
echo ""
