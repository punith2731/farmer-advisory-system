# 🌾 Farmer Query System - Getting Started Guide

Welcome! This guide will help you set up and run the complete Farmer Query System with the new React UI.

## 📋 System Overview

The Farmer Query System consists of two main components:

### 1. **Python Backend** (FastAPI)
- Location: `api_server.py` (project root)
- Runs on: `http://localhost:5000`
- Provides REST API endpoints for:
  - AI-powered chat (with RAG)
  - Weather predictions
  - Price forecasting
  - Health checks

### 2. **React Frontend**
- Location: `frontend/` directory
- Runs on: `http://localhost:5173` (Vite dev server)
- Features:
  - Modern, responsive UI
  - Chat interface with follow-up questions
  - Weather and price dashboards
  - User profile management

## 🚀 Quick Start (5 minutes)

### Step 1: Run Setup Script
```powershell
# In PowerShell, from project root
.\setup.ps1
```

This script will:
✅ Check Python and Node.js installation
✅ Create virtual environment
✅ Install all dependencies
✅ Create environment files

### Step 2: Start Backend
```bash
# From project root (venv should be active)
python api_server.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:5000
```

### Step 3: Start Frontend (in a new terminal)
```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v4.3.x  ready in 123 ms

  ➜  Local:   http://localhost:5173/
```

### Step 4: Open in Browser
Go to `http://localhost:5173` and you'll see the Farmer Query System!

## 📦 Manual Setup (if setup script doesn't work)

### Backend Setup

1. **Create Virtual Environment:**
```bash
python -m venv .venv
```

2. **Activate Virtual Environment:**
```bash
# Windows
.\.venv\Scripts\Activate.ps1

# macOS/Linux
source .venv/bin/activate
```

3. **Install Python Packages:**
```bash
pip install fastapi uvicorn langchain openai chromadb faiss-cpu python-multipart
```

### Frontend Setup

1. **Navigate to frontend:**
```bash
cd frontend
```

2. **Install Node Packages:**
```bash
npm install
```

3. **Create .env.local (optional):**
```
REACT_APP_API_URL=http://localhost:5000/api
```

## 🎯 What Each Page Does

### 🏠 Home Page
- **Registration Form**: First-time users register with their name, village, mobile, and language preference
- **Features Overview**: Quick access to main features
- **Already Registered**: Shows feature cards for quick navigation

### 💬 Farmer Query Chat
- **AI Assistant**: Ask agricultural questions in your preferred language
- **Smart Responses**: RAG-based answers using agricultural knowledge base
- **Follow-up Questions**: LLM-generated suggestions for continuing the conversation
- **Chat History**: Maintains context across messages

### ⛅ Weather Prediction
- **Location Input**: Enter your village/city
- **Forecast Duration**: Choose 3, 7, or 10-day forecast
- **Weather Details**: Temperature, humidity, rainfall, wind speed
- **Farming Advisory**: Contextual recommendations based on weather

### 📈 Price Prediction
- **Crop Selection**: Choose from wheat, rice, maize, cotton, etc.
- **Market Tracking**: Track prices across different mandis
- **Price Forecast**: Predicted prices for your selected timeframe
- **Revenue Estimation**: Calculate expected revenue based on quantity
- **Smart Recommendations**: When to hold or sell based on trends

### 👤 Profile
- **User Information**: Edit name, place, mobile, language
- **Statistics**: Track your interactions (questions asked, weather checks, etc.)
- **Account Management**: One-stop profile management

## 🔌 API Endpoints Reference

### Health Check
```
GET /api/health
Response: {"status": "healthy", "message": "..."}
```

### Chat (Farmer Query)
```
POST /api/chat
Request: {
  "prompt": "How to control fall armyworm?",
  "response_language": "English",
  "chat_history": []
}
Response: {
  "response": "...",
  "follow_up_questions": ["...", "...", "..."]
}
```

### Weather
```
POST /api/weather
Request: {
  "location": "Bengaluru",
  "days": 7
}
Response: {
  "location": "Bengaluru",
  "temperature": 25.0,
  "humidity": 65.0,
  "rainfall": 5.0,
  "wind_speed": 12.0,
  "forecast": [...]
}
```

### Prices
```
POST /api/prices
Request: {
  "crop": "Wheat",
  "mandi": "Delhi",
  "location": "Haryana",
  "current_price": 2200,
  "quantity": 20,
  "days": 7
}
Response: {
  "crop": "Wheat",
  "location": "Haryana",
  "current_price": 2200,
  "predicted_price": 2376.0,
  "price_change_percent": 8.2,
  "expected_revenue": 47520.0,
  "recommendation": "..."
}
```

## 🛠️ Development

### Project Structure
```
farmer query system/
├── app.py                          # Original Streamlit app (optional)
├── api_server.py                   # NEW: FastAPI backend
├── requirements.txt                # Python dependencies
├── translation_service.py          # Language support
├── rag/
│   ├── qa_chain.py                # RAG Question-Answer chain
│   ├── retriever.py               # Vector store retrieval
│   └── embeddings.py              # Embedding service
├── price_forecasting/
│   └── engine.py                  # Price prediction engine
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Top navigation
│   │   │   └── Sidebar.jsx       # Side menu
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── ChatPage.jsx
│   │   │   ├── WeatherPage.jsx
│   │   │   ├── PricePage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── services/
│   │   │   └── api.js            # API client
│   │   ├── App.jsx               # Main component
│   │   ├── App.css               # Styling
│   │   └── main.jsx              # Entry point
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── data/
    └── mandi_prices_daily_...    # Price data
```

### Common Development Tasks

**Update Chat Page:**
```
Edit: frontend/src/pages/ChatPage.jsx
Calls: POST /api/chat
```

**Update Backend Chat Logic:**
```
Edit: rag/qa_chain.py
Restart: python api_server.py
```

**Customize Colors:**
```
Edit: frontend/src/App.css
Look for: :root { --primary-color: #4f46e5; ... }
```

**Add New Page:**
1. Create `frontend/src/pages/NewPage.jsx`
2. Add route in `App.jsx`
3. Add sidebar menu item in `Sidebar.jsx`

## 🐛 Troubleshooting

### "Can't connect to backend" Error

**Check 1:** Backend is running
```bash
# Should show "running on http://0.0.0.0:5000"
python api_server.py
```

**Check 2:** API URL is correct
```bash
# In frontend/.env.local
REACT_APP_API_URL=http://localhost:5000/api
```

**Check 3:** CORS is enabled
- The api_server.py already has CORS enabled
- Check browser console for CORS errors

### "Port already in use" Error

**Backend on 5000:**
```bash
# Find process
netstat -ano | findstr :5000

# Kill process (replace PID)
taskkill /PID 1234 /F
```

**Frontend on 5173:**
```bash
# Find process
netstat -ano | findstr :5173

# Kill process
taskkill /PID 1234 /F
```

### Module not found errors

**Python:**
```bash
# Ensure venv is active
.\.venv\Scripts\Activate.ps1
# Reinstall
pip install -r requirements.txt
```

**Node.js:**
```bash
cd frontend
rm -r node_modules package-lock.json
npm install
```

### Pages not loading

1. Check browser console (F12) for errors
2. Check backend logs for API errors
3. Verify .env.local has correct API_URL
4. Try clearing browser cache

## 📱 Responsive Design Testing

The UI is responsive for:
- ✅ Desktop (1920px+)
- ✅ Laptop (1366px)
- ✅ Tablet (768px)
- ✅ Mobile (320px)

Test responsiveness:
```javascript
// In browser DevTools console
window.innerWidth  // Check current width
```

## 🚢 Deployment

### Frontend (to Vercel)
```bash
npm run build
# Push frontend/ folder to GitHub
# Connect GitHub repo to Vercel
```

### Backend (to Railway/Heroku)
```bash
# Create requirements.txt if needed
pip freeze > requirements.txt

# Deploy api_server.py with Procfile:
# web: python api_server.py
```

## 📚 Additional Resources

- **React Docs**: https://react.dev
- **Tailwind CSS**: https://tailwindcss.com
- **Framer Motion**: https://www.framer.com/motion/
- **FastAPI**: https://fastapi.tiangolo.com/
- **Vite**: https://vitejs.dev/

## 💬 Getting Help

If you encounter issues:

1. **Check logs**: Look at terminal output for error messages
2. **Search**: Google the error message
3. **Check docs**: See links above
4. **Debug**: Use browser DevTools (F12)

## ✨ Next Steps

After everything is working:

1. **Customize**: Modify colors, fonts, layout
2. **Add Features**: Extend with new pages/components
3. **Connect Real APIs**: Integrate real weather/price APIs
4. **Deploy**: Push to production
5. **Monitor**: Track usage and errors

---

**Happy Farming! 🌾🚀**

For more help, check the README files in each folder (frontend/, rag/, etc.).
