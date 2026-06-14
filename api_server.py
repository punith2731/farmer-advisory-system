"""
FastAPI Backend Server for Farmer Query System
Provides REST API endpoints for the React frontend
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from rag.qa_chain import ask, generate_follow_up_questions
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Farmer Query System API",
    description="API for the Farmer Query System",
    version="1.0.0"
)

# Add CORS middleware BEFORE creating routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    max_age=3600,
)

# Request/Response Models
class ChatRequest(BaseModel):
    prompt: str
    response_language: str = "English"
    chat_history: List[dict] = []

class ChatResponse(BaseModel):
    response: str
    follow_up_questions: Optional[List[str]] = None

class WeatherRequest(BaseModel):
    location: str
    days: int = 7

class WeatherResponse(BaseModel):
    location: str
    temperature: float
    humidity: float
    rainfall: float
    wind_speed: float
    forecast: Optional[List[dict]] = None

class PriceRequest(BaseModel):
    crop: str
    mandi: str
    location: str
    current_price: float
    quantity: float
    days: int = 7

class PriceResponse(BaseModel):
    crop: str
    location: str
    current_price: float
    predicted_price: float
    price_change_percent: float
    expected_revenue: float
    recommendation: str

# Endpoints
@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "message": "Farmer Query System API is running"}

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """
    Chat endpoint for farmer queries
    """
    try:
        logger.info(f"Processing chat request: {request.prompt}")
        
        # Call the RAG chain
        response = ask(
            query=request.prompt,
            response_language=request.response_language
        )
        
        # Generate follow-up questions
        follow_up_qs = generate_follow_up_questions(
            query=request.prompt,
            answer=response,
            response_language=request.response_language,
            chat_history=request.chat_history
        )
        
        return ChatResponse(
            response=response,
            follow_up_questions=follow_up_qs
        )
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/weather", response_model=WeatherResponse)
async def weather_endpoint(request: WeatherRequest):
    """
    Weather prediction endpoint
    """
    try:
        logger.info(f"Processing weather request for {request.location}")
        
        # TODO: Integrate with actual weather service
        # This is a placeholder response
        return WeatherResponse(
            location=request.location,
            temperature=25.0,
            humidity=65.0,
            rainfall=5.0,
            wind_speed=12.0,
            forecast=[
                {"day": "Mon", "temp": 28, "humidity": 60, "rain": 0},
                {"day": "Tue", "temp": 27, "humidity": 65, "rain": 5},
                {"day": "Wed", "temp": 26, "humidity": 70, "rain": 10},
            ]
        )
    except Exception as e:
        logger.error(f"Weather error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/prices", response_model=PriceResponse)
async def prices_endpoint(request: PriceRequest):
    """
    Price prediction endpoint
    """
    try:
        logger.info(f"Processing price prediction request for {request.crop}")
        
        # TODO: Integrate with actual price forecasting service
        # This is a placeholder response
        predicted_price = request.current_price * 1.08  # 8% increase
        expected_revenue = predicted_price * request.quantity
        
        return PriceResponse(
            crop=request.crop,
            location=request.location,
            current_price=request.current_price,
            predicted_price=predicted_price,
            price_change_percent=8.2,
            expected_revenue=expected_revenue,
            recommendation="Good time to hold and wait for price increase"
        )
    except Exception as e:
        logger.error(f"Price prediction error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Error handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return {
        "error": exc.detail,
        "status_code": exc.status_code
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=5001,
        log_level="info"
    )
