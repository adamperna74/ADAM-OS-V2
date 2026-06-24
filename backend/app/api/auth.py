from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from app.core import db
from app.core.security import verify_password, make_token
from app.core.auth import current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
async def login(body: LoginRequest):
    row = await db.fetchrow(
        "SELECT id, email, hashed_password, first_name, last_name FROM users WHERE email=$1 AND is_active=true",
        body.email.lower().strip()
    )
    if not row or not verify_password(body.password, row["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = make_token(str(row["id"]), row["email"])
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(row["id"]),
            "email": row["email"],
            "first_name": row["first_name"],
            "last_name": row["last_name"],
        }
    }

@router.get("/me")
async def me(user: dict = Depends(current_user)):
    return user
