# 🌾 Farmer Query System - Quick Reference

## ⚡ Quick Start (30 seconds)

```powershell
# 1. Run setup (installs everything)
.\setup.ps1

# 2. Terminal 1: Start backend
python api_server.py

# 3. Terminal 2: Start frontend
cd frontend && npm run dev

# 4. Open browser: http://localhost:5173
```

---

## 🗺️ Application Map

### Home Page
```
┌─────────────────────────────┐
│ 🌾 Farmer AI                │ ← Logo & Title
├─────────────────────────────┤
│ Welcome to Farmer AI        │
│ Get expert advice, weather, │
│ and market insights         │
│                             │
│ ✓ AI-Powered              │ ← Features
│ ✓ Real-Time Data          │
│ ✓ Multi-Language          │
├─────────────────────────────┤
│ [Register Form]             │ ← Registration
│ Name, Place, Mobile, Lang   │
│ [Register & Get Started]    │
└─────────────────────────────┘
```

### Chat Page
```
┌─────────────────────────────┐
│ 💬 Farmer Query Assistant   │
├─────────────────────────────┤
│ 👨‍🌾: How to control fall     │
│ armyworm in maize?          │
│                             │
│ 🤖: To control fall...      │
│ [explanation]               │
│                             │
│ Continue the conversation:  │ ← Follow-ups
│ [Q1] [Q2] [Q3]             │
├─────────────────────────────┤
│ [Input field] [Send button] │
│ 💡 Example: How to...      │
└─────────────────────────────┘
```

### Weather Page
```
┌─────────────────────────────┐
│ ⛅ Weather Prediction       │
├─────────────────────────────┤
│ Location: [Bengaluru]       │
│ Days: [7 days]              │
│ [Get Forecast]              │
├─────────────────────────────┤
│ 📊 Current Weather:         │
│ Temp: 25°C | Rain: 5mm      │
│                             │
│ 7-Day Forecast:             │
│ [Mon] [Tue] [Wed] [Thu]     │
│ [Fri] [Sat] [Sun]           │
│                             │
│ 🌾 Farming Advisory:        │
│ Good conditions for irri... │
└─────────────────────────────┘
```

### Price Page
```
┌─────────────────────────────┐
│ 📈 Price Prediction         │
├─────────────────────────────┤
│ Crop: [Wheat]               │
│ Mandi: [Delhi]              │
│ Location: [Haryana]         │
│ Price: [2200/q]             │
│ Quantity: [20q]             │
│ [Get Price Forecast]        │
├─────────────────────────────┤
│ 💰 Analysis:                │
│ Current: ₹2200              │
│ Predicted: ₹2376 (↑ 8.2%)   │
│                             │
│ 💡 Recommendation:          │
│ Good time to hold...        │
└─────────────────────────────┘
```

---

## 🎯 File Locations Quick Guide

| What? | Where? | Edit? |
|-------|--------|-------|
| Change colors | `frontend/src/App.css` (line 8-18) | ✏️ CSS |
| Add navigation item | `frontend/src/components/Sidebar.jsx` | ✏️ JSX |
| Chat styling | `frontend/src/pages/ChatPage.jsx` | ✏️ JSX |
| Backend endpoints | `api_server.py` (line 50+) | ✏️ Python |
| Chat AI logic | `rag/qa_chain.py` | ✏️ Python |
| Environment vars | `frontend/.env.local` | ✏️ Text |

---

## 🔌 API Endpoints Cheat Sheet

```bash
# Check backend is running
curl http://localhost:5000/api/health

# Test chat endpoint
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "How to grow wheat?",
    "response_language": "English",
    "chat_history": []
  }'

# Test weather endpoint
curl -X POST http://localhost:5000/api/weather \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Bengaluru",
    "days": 7
  }'

# Test prices endpoint
curl -X POST http://localhost:5000/api/prices \
  -H "Content-Type: application/json" \
  -d '{
    "crop": "Wheat",
    "mandi": "Delhi",
    "location": "Haryana",
    "current_price": 2200,
    "quantity": 20,
    "days": 7
  }'
```

---

## 🎨 Component Tree

```
App.jsx
├── Navbar
├── Sidebar
└── PageComponent (one of below)
    ├── HomePage
    │   ├── HeroSection
    │   ├── RegistrationCard
    │   │   ├── FormGroup (x4)
    │   │   └── SubmitButton
    │   └── FeaturesGrid
    │       ├── FeatureCard (x3)
    │
    ├── ChatPage
    │   ├── ChatHeader
    │   ├── MessageList
    │   │   └── Message (x many)
    │   ├── FollowUpQuestions
    │   │   └── Button (x3)
    │   └── ChatInput
    │       └── TextInput + SendButton
    │
    ├── WeatherPage
    │   ├── SearchForm
    │   │   ├── Input (location)
    │   │   ├── Select (days)
    │   │   └── Button
    │   └── WeatherResults
    │       ├── StatCard (x4)
    │       ├── ForecastGrid
    │       │   └── ForecastDay (x7)
    │       └── Advisory
    │
    ├── PricePage
    │   ├── PriceForm
    │   │   ├── Select (crop, mandi)
    │   │   ├── Input (location, price, qty)
    │   │   └── Button
    │   └── PriceResults
    │       ├── StatCard (x4)
    │       ├── ChartPlaceholder
    │       └── Recommendation
    │
    └── ProfilePage
        ├── ProfileCard
        │   ├── Avatar
        │   ├── Form
        │   │   ├── Input (x4)
        │   │   └── SaveButton
        │   └── Stats
        │       └── StatBox (x4)
```

---

## 🎭 User Journey

```
User Visits App
    ↓
Is Registered?
    ├─→ NO  → HomePage (Registration form)
    │         ↓
    │       Register
    │         ↓
    │       Success → Main Menu
    │
    └─→ YES → HomePage (Features)
              ↓
              Select Feature
              ├─→ Farmer Query    → ChatPage
              ├─→ Weather         → WeatherPage
              ├─→ Price           → PricePage
              └─→ Profile         → ProfilePage

In ChatPage:
    Ask Question
        ↓
    API Call to /api/chat
        ↓
    Display Response
        ↓
    Show Follow-up Questions
        ↓
    Click Follow-up
        ↓
    (Repeat)
```

---

## 🛠️ Common Tasks

### Change App Title
Edit: `frontend/index.html` (line 6)
```html
<title>Farmer AI - Agricultural Expert</title>
```

### Change Logo
Edit: `frontend/src/components/Navbar.jsx` (line 13)
```jsx
<span className="logo-emoji">🌾</span>  // Change emoji
```

### Change Primary Color
Edit: `frontend/src/App.css` (line 9)
```css
--primary-color: #4f46e5;  // Change color code
```

### Add New Menu Item
Edit: `frontend/src/components/Sidebar.jsx` (line 23)
```jsx
{ id: 'NewPage', label: 'New Page', icon: '🆕', public: false }
```

### Add New API Endpoint
Edit: `api_server.py` (add new route)
```python
@app.post("/api/new-endpoint")
async def new_endpoint(request: RequestModel):
    # Your logic here
    return ResponseModel(...)
```

---

## 🐛 Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| "Can't reach API" | Backend not running | Run `python api_server.py` |
| "Port already in use" | Port 5000/5173 occupied | Kill process on port |
| "Module not found" | Dependencies not installed | Run `pip install` / `npm install` |
| "Blank page" | React not loaded | Check console (F12) for errors |
| "401 Unauthorized" | Auth not implemented | Skip for now, basic version |
| "No results" | API endpoint returning empty | Check backend response |

---

## 📱 Responsive Breakpoints

```css
Mobile:  320px  - 480px   /* Phones */
Tablet:  480px  - 768px   /* Small tablets */
Small:   768px  - 1024px  /* Tablets/Small laptops */
Medium:  1024px - 1366px  /* Laptops */
Large:   1366px - 1920px  /* Desktop */
XL:      1920px+          /* Large displays */
```

---

## 🎯 Feature Checklist

### Core Features
- ✅ User Registration
- ✅ Multi-page navigation
- ✅ AI Chat interface
- ✅ Follow-up suggestions
- ✅ Weather dashboard
- ✅ Price predictions
- ✅ Profile management
- ✅ Mobile responsive

### Enhancement Ideas
- ⬜ Dark mode toggle
- ⬜ Voice input/output
- ⬜ Offline support
- ⬜ Chat history
- ⬜ Export reports
- ⬜ Notifications
- ⬜ Real-time updates
- ⬜ Mobile app (React Native)

---

## 🚀 Deployment Checklist

### Before Deploying
- [ ] Test all pages work
- [ ] Test API endpoints
- [ ] Set production API URL
- [ ] Build frontend: `npm run build`
- [ ] Test production build locally
- [ ] Update .env for production
- [ ] Add error tracking (Sentry)
- [ ] Set up logging

### Deploy Frontend
```bash
cd frontend
npm run build
# Upload dist/ folder to hosting
```

### Deploy Backend
```bash
# Create requirements.txt
pip freeze > requirements.txt

# Deploy to your platform
# (Railway, Heroku, AWS, etc.)
```

---

## 📚 Documentation Files

- **GETTING_STARTED.md** - Complete setup guide
- **TRANSFORMATION_SUMMARY.md** - What changed & why
- **frontend/README.md** - Frontend docs
- **This file** - Quick reference

---

## 💡 Pro Tips

1. **Use browser DevTools (F12)** to debug
   - Console tab for JS errors
   - Network tab to see API calls
   - Elements tab to inspect HTML

2. **Use React DevTools extension**
   - See component tree
   - Inspect component props/state
   - Track re-renders

3. **Use VS Code extensions**
   - ES7+ React snippets
   - Tailwind CSS IntelliSense
   - Thunder Client (API testing)

4. **Keep .env.local out of git**
   - Add to .gitignore
   - Share .env.example instead

5. **Use responsive design mode (Ctrl+Shift+M)**
   - Test on different screen sizes
   - Check touch interactions

---

## 🎓 Learning Path

1. **Understand the structure** - Read GETTING_STARTED.md
2. **Run the app** - Execute setup.ps1
3. **Play with components** - Change colors/text in App.css
4. **Extend functionality** - Add new API endpoints
5. **Deploy** - Push to production
6. **Monitor** - Track usage and errors

---

## 📞 When You're Stuck

1. **Read the error message carefully**
   - It usually tells you what's wrong

2. **Check the logs**
   - Terminal output for backend
   - Browser console (F12) for frontend

3. **Search the error online**
   - Most common issues are solved online

4. **Review the code comments**
   - They explain what's happening

5. **Ask for help**
   - Stack Overflow for code issues
   - GitHub Issues for project help

---

**You're all set! 🎉 Happy farming with your new AI assistant! 🌾**
