"""Adam OS v2 — Clean, simple, bulletproof."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, ai, data, google

app = FastAPI(title="Adam OS", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(ai.router)
app.include_router(data.router)
app.include_router(google.router)

@app.get("/health")
async def health():
    return {"status": "ok", "version": "2.0.0"}
