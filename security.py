# security.py
from passlib.context import CryptContext
from jose import jwt, JWTError
from config import settings
from tokens import is_token_revoked
from fastapi import HTTPException, status

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password[:72])

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain[:72], hashed)

def decode_token(token: str):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        jti = payload.get("jti")
        if not jti or is_token_revoked(jti):
            raise HTTPException(status_code=401, detail="Token revoked or invalid")
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")