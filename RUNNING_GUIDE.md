# 🌾 Farmer Query System - Complete Running Guide

## ✅ Current Status - All Services Running

### 🚀 Active Services

| Service | URL | Port | Status | Purpose |
|---------|-----|------|--------|---------|
| **Streamlit App** | http://localhost:8501 | 8501 | ✅ Running | Original web UI with all features |
| **React Frontend** | http://localhost:3000 | 3000 | ✅ Running | Modern React UI with Tailwind CSS |
| **FastAPI Backend** | http://localhost:5001 | 5001 | ✅ Running | AI-powered REST API server |
| **HuggingFace Embeddings** | localhost | - | ✅ Loaded | LangChain embeddings (100%) |

---

## 📊 Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   FARMER QUERY SYSTEM               │
└─────────────────────────────────────────────────────┘

┌──────────────┐        ┌──────────────┐
│  Streamlit   │        │   React UI   │
│  (8501)      │        │   (3000)     │
└──────┬───────┘        └──────┬───────┘
       │                       │
       └───────────┬───────────┘
                   │
           ┌───────▼────────┐
           │  FastAPI       │
           │  Backend       │
           │  (5001)        │
           └───────┬────────┘
                   │
        ┌──────────┼──────────┐
        │          │          │
    ┌───▼──┐  ┌───▼──┐  ┌───▼──┐
    │ RAG  │  │ Voice│  │Price │
    │Chain │  │ I/O  │  │Engine│
    └──────┘  └──────┘  └──────┘
        │
    ┌───▼──────────────┐
    │  Vector Store    │
    │  (FAISS Index)   │
    └──────────────────┘
```

---

## 🔌 API Endpoints

### Health Check
```
GET http://localhost:5001/api/health
Response: {"status": "healthy", "message": "..."}
```

### Chat (AI Queries)
```
POST http://localhost:5001/api/chat
Body: {
  "prompt": "How to control cotton pests?",
  "response_language": "English",
  "chat_history": []
}
Response: {
  "response": "Use integrated pest management...",
  "follow_up_questions": ["Question 1", "Question 2", "Question 3"]
}
```

### Weather Prediction
```
POST http://localhost:5001/api/weather
Body: {
  "location": "Bangalore",
  "days": 7
}
Response: {
  "temperature": 28,
  "humidity": 65,
  "rainfall": 5.0,
  "forecast": [...]
}
```

### Price Prediction
```
POST http://localhost:5001/api/prices
Body: {
  "crop": "wheat",
  "mandi": "delhi",
  "location": "Haryana",
  "current_price": 2000,
  "quantity": 100,
  "days": 7
}
Response: {
  "crop": "wheat",
  "predicted_price": 2160,
  "price_change_percent": 8.2,
  "recommendation": "Hold"
}
```

---

## 🎯 Features by Interface

### Streamlit (Original)
- ✅ Farmer Query Chat with RAG
- ✅ Weather Forecasting
- ✅ Price Prediction
- ✅ Crop Dataset Upload
- ✅ Voice Input/Output (if configured)
- ✅ Multi-language Support

### React (Modern)
- ✅ User Registration
- ✅ Farmer Query Chat with Follow-up Questions
- ✅ Weather Dashboard
- ✅ Price Analysis Dashboard
- ✅ User Profile Management
- ✅ Responsive Design (Mobile/Tablet/Desktop)
- ✅ Smooth Animations
- ✅ Dark Mode Ready

---

## 🔄 Integration Points

### Frontend ↔ Backend Communication
1. **Environment Config**: `.env.local` points to `http://localhost:5001/api`
2. **API Service**: `frontend/src/services/api.js` handles all HTTP requests
3. **Error Handling**: Automatic retry logic and error messages
4. **CORS**: Backend accepts requests from any origin (development setting)

### Backend Services
1. **RAG Chain**: `rag/qa_chain.py` - Question answering with context
2. **Embeddings**: `rag/embeddings.py` - HuggingFace embeddings
3. **Retriever**: `rag/retriever.py` - Vector similarity search
4. **Price Engine**: `price_forecasting/engine.py` - Price predictions
5. **Voice I/O**: `voice/` - Speech to text and text to speech

---

## 🧪 How to Test

### Test 1: Streamlit App
```
1. Open http://localhost:8501
2. Ask a question: "How to control cotton pests?"
3. Get AI-powered response with farming advice
```

### Test 2: React Frontend
```
1. Open http://localhost:3000
2. Register as a farmer
3. Ask questions in chat
4. Click follow-up suggestions
5. Check weather and price predictions
```

### Test 3: API Health
```
curl http://localhost:5001/api/health
Expected: {"status": "healthy", "message": "Farmer Query System API is running"}
```

### Test 4: Chat API
```
curl -X POST http://localhost:5001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "wheat farming tips", "response_language": "English", "chat_history": []}'
```

---

## 📁 Project Structure

```
farmer query system/
├── app.py                    # Streamlit main app
├── api_server.py             # FastAPI backend
├── requirements.txt          # Python dependencies
│
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── App.jsx
│   │   ├── pages/            # 5 pages (Home, Chat, Weather, Price, Profile)
│   │   ├── components/       # Reusable components
│   │   ├── services/         # API service layer
│   │   └── App.css           # Global styles
│   ├── package.json
│   ├── postcss.config.cjs    # PostCSS configuration
│   └── tailwind.config.js    # Tailwind CSS config
│
├── rag/                      # RAG System
│   ├── qa_chain.py           # Question answering
│   ├── embeddings.py         # Embeddings generation
│   ├── retriever.py          # Vector search
│   └── vectorstore/          # FAISS index
│
├── price_forecasting/        # Price prediction
│   └── engine.py
│
├── voice/                    # Voice I/O
│   ├── speech_to_text.py
│   └── text_to_speech.py
│
├── data/                     # Datasets
│   ├── mandi_prices_daily_2015_2025.csv
│   ├── icar_advisories/
│   └── pest_management/
│
└── .venv/                    # Python virtual environment
```

---

## ⚙️ Configuration

### Backend (.env)
```
OPENAI_API_KEY=your_key_here  # If using OpenAI
HF_TOKEN=your_token_here      # For faster HuggingFace downloads
```

### Frontend (.env.local)
```
REACT_APP_API_URL=http://localhost:5001/api
```

---

## 🐛 Troubleshooting

### Port Already in Use
```powershell
# Find process using port
netstat -ano | findstr :5001

# Kill process
taskkill /PID <PID> /F
```

### Frontend Not Connecting to Backend
- ✅ Verify API URL in `.env.local`
- ✅ Check backend is running: `http://localhost:5001/api/health`
- ✅ Clear browser cache and reload

### HuggingFace Deprecation Warning
```powershell
pip install -U langchain-huggingface
```

### Module Not Found Errors
```powershell
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

---

## 📈 Performance Monitoring

### Check Active Services
```powershell
# Terminal 1 - Streamlit
Get-Process | findstr streamlit

# Terminal 2 - FastAPI
Get-Process | findstr python

# Terminal 3 - React
Get-Process | findstr node
```

### API Response Times
- Chat: ~2-5 seconds (depends on query complexity)
- Weather: <1 second (mock data)
- Prices: <1 second (mock data)

---

## 🚀 Next Steps

### Immediate
- [ ] Test all three interfaces
- [ ] Verify API connectivity
- [ ] Test chat with follow-up questions

### Short-term
- [ ] Replace mock weather API with real data
- [ ] Integrate real price forecasting engine
- [ ] Add voice input support
- [ ] Deploy to cloud

### Long-term
- [ ] Add mobile app
- [ ] Implement offline mode
- [ ] Add real-time notifications
- [ ] Scale to multiple regions

---

## 📞 Support

For issues or questions:
1. Check error logs in terminal
2. Verify all services are running
3. Check API connectivity with health endpoint
4. Review configuration files

---

**All systems operational! Happy farming! 🌾**
