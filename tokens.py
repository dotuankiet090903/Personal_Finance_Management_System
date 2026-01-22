from datetime import datetime, timedelta, timezone
import uuid
from jose import jwt
from config import settings
from cache import r

def create_access_token(subject: str, expires_minutes: int = None):
    now = datetime.now(timezone.utc)
    exp = now + timedelta(minutes=expires_minutes or settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    jti = str(uuid.uuid4())
    payload = {
        "sub": subject,
        "iat": int(now.timestamp()),
        "exp": int(exp.timestamp()),
        "jti": jti,
    }
    token = jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return token, jti

def create_refresh_token(subject: str):
    now = datetime.now(timezone.utc)
    exp = now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    jti = str(uuid.uuid4())
    payload = {"sub": subject, "iat": int(now.timestamp()), "exp": int(exp.timestamp()), "jti": jti, "type":"refresh"}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM), jti

# revoke by storing jti in redis with TTL equal to token remaining lifetime
def revoke_token(jti: str, expires_seconds: int):
    r.setex(f"revoked:{jti}", expires_seconds, "1")

def is_token_revoked(jti: str) -> bool:
    return r.exists(f"revoked:{jti}") == 1