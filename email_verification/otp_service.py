from __future__ import annotations

import hashlib
import hmac
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Dict, Optional

from .config import settings


@dataclass
class OTPRecord:
    email: str
    otp_hash: str
    expires_at: datetime
    attempts_left: int = 5
    verified: bool = False


class OTPService:
    def __init__(self) -> None:
        self._store: Dict[str, OTPRecord] = {}

    def generate_otp(self, email: str) -> str:
        otp = "".join(str(secrets.randbelow(10)) for _ in range(settings.otp_length))
        otp_hash = self._hash_otp(email, otp)
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.otp_ttl_minutes)
        self._store[email.lower()] = OTPRecord(
            email=email.lower(),
            otp_hash=otp_hash,
            expires_at=expires_at,
        )
        return otp

    def verify_otp(self, email: str, otp: str) -> bool:
        record = self._store.get(email.lower())
        if not record or record.verified:
            return False

        if datetime.now(timezone.utc) > record.expires_at:
            self._store.pop(email.lower(), None)
            return False

        if record.attempts_left <= 0:
            self._store.pop(email.lower(), None)
            return False

        record.attempts_left -= 1
        candidate_hash = self._hash_otp(email, otp)
        if hmac.compare_digest(record.otp_hash, candidate_hash):
            record.verified = True
            return True
        return False

    def is_verified(self, email: str) -> bool:
        record = self._store.get(email.lower())
        return bool(record and record.verified)

    def get_status(self, email: str) -> dict:
        record = self._store.get(email.lower())
        if not record:
            return {"exists": False, "verified": False}
        return {
            "exists": True,
            "verified": record.verified,
            "attempts_left": record.attempts_left,
            "expires_at": record.expires_at.isoformat(),
        }

    def _hash_otp(self, email: str, otp: str) -> str:
        payload = f"{email.lower()}::{otp}".encode("utf-8")
        return hashlib.sha256(payload).hexdigest()


otp_service = OTPService()
