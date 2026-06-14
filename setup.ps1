#!/usr/bin/env powershell
<#
.SYNOPSIS
Setup script for Farmer Query System - Complete Environment Setup

.DESCRIPTION
This script sets up and runs both the Python backend API and React frontend

.EXAMPLE
.\setup.ps1
#>

$ErrorActionPreference = "Stop"

Write-Host "🌾 Farmer Query System - Complete Setup" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Check Python
Write-Host "Checking Python installation..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version
    Write-Host "✅ Python: $pythonVersion" -ForegroundColor Green
}
catch {
    Write-Host "❌ Python not found. Please install Python 3.7+" -ForegroundColor Red
    exit 1
}

# Check Node.js
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
}
catch {
    Write-Host "❌ Node.js not found. Please install Node.js 16+" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 1: Setting up Python Virtual Environment..." -ForegroundColor Yellow
if (-not (Test-Path ".\.venv")) {
    python -m venv .venv
    Write-Host "✅ Virtual environment created" -ForegroundColor Green
}
else {
    Write-Host "✅ Virtual environment already exists" -ForegroundColor Green
}

# Activate venv
& ".\.venv\Scripts\Activate.ps1"
Write-Host "✅ Virtual environment activated" -ForegroundColor Green

# Install Python dependencies
Write-Host ""
Write-Host "Step 2: Installing Python dependencies..." -ForegroundColor Yellow
pip install -q fastapi uvicorn langchain openai chromadb faiss-cpu python-multipart
Write-Host "✅ Python dependencies installed" -ForegroundColor Green

# Setup frontend
Write-Host ""
Write-Host "Step 3: Setting up React frontend..." -ForegroundColor Yellow
Set-Location frontend
if (-not (Test-Path "node_modules")) {
    npm install
    Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
}
else {
    Write-Host "✅ Frontend dependencies already exist" -ForegroundColor Green
}
Set-Location ..

# Create .env files if they don't exist
Write-Host ""
Write-Host "Step 4: Creating environment files..." -ForegroundColor Yellow
if (-not (Test-Path "frontend\.env.local")) {
    @"
REACT_APP_API_URL=http://localhost:5000/api
"@ | Out-File "frontend\.env.local" -Encoding UTF8
    Write-Host "✅ Created frontend\.env.local" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Setup Complete! ✅" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "To start the system:" -ForegroundColor Yellow
Write-Host "  1. Backend:  python api_server.py" -ForegroundColor Cyan
Write-Host "  2. Frontend: cd frontend && npm run dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend will be at: http://localhost:5000" -ForegroundColor Gray
Write-Host "Frontend will be at: http://localhost:5173" -ForegroundColor Gray
Write-Host ""
