from __future__ import annotations

import logging
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

from .config import settings
from .email_service import email_service
from .otp_service import otp_service

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Email Verification Service",
    description="FastAPI backend for user dashboard email verification",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:3000", "http://localhost:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SendOTPRequest(BaseModel):
    email: EmailStr


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str


class VerificationResponse(BaseModel):
    success: bool
    message: str
    email: Optional[EmailStr] = None


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": settings.app_name}


@app.post("/api/email/send-otp", response_model=VerificationResponse)
async def send_otp(request: SendOTPRequest):
    try:
        otp = otp_service.generate_otp(request.email)
        email_service.send_otp_email(request.email, otp)
        logger.info("OTP sent to %s", request.email)
        return VerificationResponse(
            success=True,
            message="Verification code sent successfully.",
            email=request.email,
        )
    except Exception as exc:
        logger.exception("Failed to send OTP")
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/email/verify-otp", response_model=VerificationResponse)
async def verify_otp(request: VerifyOTPRequest):
    try:
        if otp_service.verify_otp(request.email, request.otp):
            return VerificationResponse(
                success=True,
                message="Email verified successfully.",
                email=request.email,
            )
        raise HTTPException(status_code=400, detail="Invalid or expired OTP.")
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Failed to verify OTP")
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/api/email/status/{email}")
async def verification_status(email: str):
    return otp_service.get_status(email)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=5002, reload=True)
