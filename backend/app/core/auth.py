"""FastAPI auth dependency — extracts user from JWT."""
from fastapi import HTTPException, Security, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.core.security import decode_token
from app.core import db

bearer = HTTPBearer(auto_error=False)

async def current_user(creds: HTTPAuthorizationCredentials = Security(bearer)) -> dict:
    if not creds:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = decode_token(creds.credentials)
        user_id = payload["sub"]
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

    row = await db.fetchrow(
        "SELECT id, email, first_name, last_name FROM users WHERE id=$1 AND is_active=true",
        user_id
    )
    if not row:
        raise HTTPException(status_code=401, detail="User not found")

    return dict(row)
