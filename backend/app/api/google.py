"""Google OAuth integration."""
from fastapi import APIRouter, Query
from fastapi.responses import RedirectResponse
import httpx, json, base64, secrets
from app.core.config import settings
from app.core import db
from datetime import datetime, timezone, timedelta
import uuid

router = APIRouter(prefix="/api/auth/google", tags=["google"])

SCOPES = "https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/gmail.readonly openid email profile"

@router.get("/connect")
async def connect(user_id: str = ""):
    state = base64.urlsafe_b64encode(json.dumps({"uid": user_id, "nonce": secrets.token_hex(8)}).encode()).decode()
    url = (
        "https://accounts.google.com/o/oauth2/v2/auth"
        f"?client_id={settings.google_client_id}"
        f"&redirect_uri={settings.google_redirect_uri}"
        f"&response_type=code"
        f"&scope={SCOPES}"
        f"&state={state}"
        f"&access_type=offline&prompt=consent"
    )
    return RedirectResponse(url=url)

@router.get("/callback")
async def callback(code: str = Query(...), state: str = Query(...), error: str = Query(None)):
    if error:
        return RedirectResponse(f"http://localhost:3000/dashboard/settings?error={error}")

    # Extract user_id from state
    try:
        state_data = json.loads(base64.urlsafe_b64decode(state.encode()).decode())
        user_id = state_data.get("uid", "")
    except Exception:
        user_id = ""

    # Exchange code for tokens
    async with httpx.AsyncClient() as client:
        resp = await client.post("https://oauth2.googleapis.com/token", data={
            "code": code,
            "client_id": settings.google_client_id,
            "client_secret": settings.google_client_secret,
            "redirect_uri": settings.google_redirect_uri,
            "grant_type": "authorization_code",
        })
        tokens = resp.json()

    if "access_token" not in tokens:
        return RedirectResponse("http://localhost:3000/dashboard/settings?error=token_failed")

    expires_at = datetime.now(timezone.utc) + timedelta(seconds=tokens.get("expires_in", 3600))

    # Store tokens for both calendar and gmail
    for service in ["calendar", "gmail"]:
        await db.execute("""
            INSERT INTO integrations (id, user_id, provider, service, access_token, refresh_token, expires_at, status)
            VALUES ($1, $2, 'google', $3, $4, $5, $6, 'connected')
            ON CONFLICT (user_id, provider, service)
            DO UPDATE SET access_token=$4, refresh_token=COALESCE($5, integrations.refresh_token),
                          expires_at=$6, status='connected'
        """, str(uuid.uuid4()), user_id, service,
            tokens["access_token"], tokens.get("refresh_token"), expires_at)

    return RedirectResponse("http://localhost:3000/dashboard/settings?connected=google")

@router.get("/status")
async def status(user_id: str = ""):
    rows = await db.fetch(
        "SELECT service, status, expires_at FROM integrations WHERE user_id=$1 AND provider='google'",
        user_id
    )
    result = {}
    for r in rows:
        result[r["service"]] = {
            "connected": r["status"] == "connected",
            "expires_at": r["expires_at"].isoformat() if r["expires_at"] else None
        }
    return result
