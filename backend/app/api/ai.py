from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import anthropic
import json
from app.core.auth import current_user
from app.core.config import settings

router = APIRouter(prefix="/api/ai", tags=["ai"])

SYSTEM = """You are Adam, Executive Assistant for Adam Perna at Stoic Holdings / CH Projects, San Diego.
You manage two restaurants: The Reading Club and Seneca Trattoria.
Be direct, specific, and data-driven. Current labor: Reading Club 36.8% (target 32%), Seneca 30.2% (on target).
You can help with operations, labor, finance, scheduling, email drafting, and business analysis."""

class ChatRequest(BaseModel):
    message: str
    history: list = []

@router.post("/chat")
async def chat(body: ChatRequest, user: dict = Depends(current_user)):
    """Non-streaming chat for simple responses."""
    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
    messages = body.history[-10:] + [{"role": "user", "content": body.message}]
    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=2000,
        system=SYSTEM,
        messages=messages,
    )
    return {"response": response.content[0].text}

@router.get("/stream")
async def stream(message: str, user: dict = Depends(current_user)):
    """SSE streaming chat."""
    async def generate():
        client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
        async with client.messages.stream(
            model="claude-sonnet-4-6",
            max_tokens=2000,
            system=SYSTEM,
            messages=[{"role": "user", "content": message}],
        ) as stream:
            async for chunk in stream.text_stream:
                yield f"data: {json.dumps({'text': chunk})}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
