from __future__ import annotations

import smtplib
from email.message import EmailMessage

from .config import settings


class EmailService:
    def send_otp_email(self, recipient_email: str, otp: str) -> None:
        if not settings.smtp_username or not settings.smtp_password:
            raise RuntimeError("SMTP credentials are missing. Set SMTP_USERNAME and SMTP_PASSWORD in .env")

        message = EmailMessage()
        message["Subject"] = "Your Farmer Query System verification code"
        message["From"] = settings.smtp_sender
        message["To"] = recipient_email
        message.set_content(
            f"""Hello,

Your verification code for the Farmer Query System is: {otp}

This code expires in {settings.otp_ttl_minutes} minutes.
If you did not request this code, you can safely ignore this email.
"""
        )

        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=20) as server:
            if settings.smtp_use_tls:
                server.starttls()
            server.login(settings.smtp_username, settings.smtp_password)
            server.send_message(message)


email_service = EmailService()
