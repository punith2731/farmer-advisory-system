"""
FastAPI Backend Server for Farmer Query System
Provides REST API endpoints for the React frontend
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from functools import lru_cache
from pathlib import Path
import os
from rag.qa_chain import ask, generate_follow_up_questions
from price_forecasting import CropPriceForecastingEngine
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Farmer Query System API",
    description="API for the Farmer Query System",
    version="1.0.0"
)

# Python API is normally internal; restrict direct browser access when exposed.
allowed_origins = [origin.strip() for origin in os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173"
).split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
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
    forecast_days: int
    confidence: float
    lower_price: float
    upper_price: float
    data_source: str


PRICE_DATASET = Path(__file__).resolve().parent / "data" / "mandi_prices_daily_2015_2025.csv"


@lru_cache(maxsize=1)
def get_price_engine() -> CropPriceForecastingEngine:
    """Load and preprocess the historical mandi-price dataset only once."""
    engine = CropPriceForecastingEngine(PRICE_DATASET)
    engine.load_and_preprocess()
    return engine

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
        if request.days not in (7, 14, 30):
            raise HTTPException(status_code=400, detail="Forecast days must be 7, 14, or 30.")
        if request.current_price <= 0 or request.quantity <= 0:
            raise HTTPException(status_code=400, detail="Current price and quantity must be greater than zero.")

        logger.info("Forecasting %s at %s for %s days", request.crop, request.mandi, request.days)
        result = get_price_engine().forecast_crop_mandi(request.crop, request.mandi)
        predicted_price = float(result.forecast[request.days])
        lower_price = float(result.lower_ci[request.days])
        upper_price = float(result.upper_ci[request.days])
        price_change = ((predicted_price - request.current_price) / request.current_price) * 100

        if price_change >= 3:
            recommendation = "Forecast is higher than your entered current price. Consider holding only if storage costs and crop quality permit."
        elif price_change <= -3:
            recommendation = "Forecast is lower than your entered current price. Consider selling earlier after checking local demand and storage costs."
        else:
            recommendation = "Forecast is close to your entered current price. Compare local demand, transport, and storage costs before selling."

        return PriceResponse(
            crop=result.crop,
            location=request.location or result.mandi,
            current_price=round(float(request.current_price), 2),
            predicted_price=round(predicted_price, 2),
            price_change_percent=round(price_change, 2),
            expected_revenue=round(predicted_price * request.quantity, 2),
            recommendation=recommendation,
            forecast_days=request.days,
            confidence=round(float(result.confidence), 1),
            lower_price=round(lower_price, 2),
            upper_price=round(upper_price, 2),
            data_source="Historical mandi price dataset (2015–2025)",
        )
    except HTTPException:
        raise
    except ValueError as e:
        # Unsupported crop/mandi combinations and insufficient history are user-fixable.
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Price prediction error")
        raise HTTPException(status_code=500, detail="Unable to generate a price forecast right now.")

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
