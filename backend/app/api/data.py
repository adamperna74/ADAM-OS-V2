"""Data endpoints for all dashboard modules."""
from fastapi import APIRouter, Depends, UploadFile, File
from app.core.auth import current_user
from app.core import db
import csv, io, uuid
from datetime import datetime, timezone

router = APIRouter(prefix="/api/data", tags=["data"])

# ── Tasks ─────────────────────────────────────────────────────────────────────
@router.get("/tasks")
async def list_tasks(user: dict = Depends(current_user)):
    rows = await db.fetch("SELECT * FROM tasks ORDER BY created_at DESC LIMIT 50")
    return {"tasks": [dict(r) for r in rows]}

@router.post("/tasks")
async def create_task(body: dict, user: dict = Depends(current_user)):
    await db.execute(
        "INSERT INTO tasks (id, user_id, title, priority, due_date, category) VALUES ($1,$2,$3,$4,$5,$6)",
        str(uuid.uuid4()), user["id"], body["title"],
        body.get("priority","medium"), body.get("due_date"), body.get("category","General")
    )
    return {"status": "created"}

@router.patch("/tasks/{task_id}")
async def update_task(task_id: str, body: dict, user: dict = Depends(current_user)):
    await db.execute("UPDATE tasks SET done=$1 WHERE id=$2", body.get("done", False), task_id)
    return {"status": "updated"}

# ── Google integration status ─────────────────────────────────────────────────
@router.get("/integrations")
async def get_integrations(user: dict = Depends(current_user)):
    rows = await db.fetch(
        "SELECT provider, service, status, last_sync_at FROM integrations WHERE user_id=$1",
        user["id"]
    )
    return {"integrations": [dict(r) for r in rows]}

# ── Toast CSV import ──────────────────────────────────────────────────────────
@router.post("/toast/import")
async def import_toast(file: UploadFile = File(...), user: dict = Depends(current_user)):
    content = await file.read()
    try:
        text = content.decode("utf-8-sig")
    except Exception:
        text = content.decode("latin-1")

    reader = csv.DictReader(io.StringIO(text))
    headers = [h.lower().strip() for h in (reader.fieldnames or [])]
    rows = list(reader)

    if any(h in headers for h in ["in time", "clock in", "regular hours"]):
        fmt = "labor"
    elif any(h in headers for h in ["net sales", "covers"]):
        fmt = "sales"
    else:
        return {"status": "error", "message": f"Unrecognized format. Headers: {', '.join(headers[:6])}"}

    import_id = str(uuid.uuid4())
    await db.execute(
        "INSERT INTO toast_imports (id, user_id, format, filename, row_count, imported_at) VALUES ($1,$2,$3,$4,$5,$6)",
        import_id, user["id"], fmt, file.filename, len(rows), datetime.now(timezone.utc)
    )
    return {
        "status": "success",
        "format": fmt,
        "rows": len(rows),
        "message": f"Imported {len(rows)} rows of {fmt} data from {file.filename}"
    }

@router.get("/toast/imports")
async def list_imports(user: dict = Depends(current_user)):
    rows = await db.fetch(
        "SELECT id, format, filename, row_count, imported_at FROM toast_imports WHERE user_id=$1 ORDER BY imported_at DESC LIMIT 20",
        user["id"]
    )
    return {"imports": [dict(r) for r in rows]}
