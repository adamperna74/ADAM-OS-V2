"""Password hashing using PBKDF2-SHA256. No bcrypt. No external deps."""
import hashlib
import hmac
import os
from datetime import datetime, timedelta, timezone
from jose import jwt
from app.core.config import settings

ITERATIONS = 260000

def hash_password(password: str) -> str:
    salt = os.urandom(32)
    key = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)
    return f"$pbkdf2${ITERATIONS}${salt.hex()}${key.hex()}"

def verify_password(plain: str, hashed: str) -> bool:
    try:
        parts = hashed.split("$")
        iterations = int(parts[2])
        salt = bytes.fromhex(parts[3])
        stored = parts[4]
        key = hashlib.pbkdf2_hmac("sha256", plain.encode(), salt, iterations)
        return hmac.compare_digest(key.hex(), stored)
    except Exception:
        return False

def make_token(user_id: str, email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    return jwt.encode(
        {"sub": user_id, "email": email, "exp": expire},
        settings.secret_key, algorithm="HS256"
    )

def decode_token(token: str) -> dict:
    return jwt.decode(token, settings.secret_key, algorithms=["HS256"])
