import asyncio
import json

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlmodel import Session, select

from ..db import engine
from ..events import bus
from ..models import Block
from ..services import chain as chain_svc


router = APIRouter()


def _recent_blocks(limit: int = 20) -> list[dict]:
    with Session(engine) as session:
        rows = list(
            session.exec(
                select(Block).order_by(Block.index.desc()).limit(limit)
            )
        )
    rows.reverse()
    return [chain_svc.block_to_dict(b) for b in rows]


@router.websocket("/ws/blocks")
async def blocks(ws: WebSocket) -> None:
    await ws.accept()
    queue = bus.subscribe("blocks")
    try:
        await ws.send_text(
            json.dumps({"type": "snapshot", "blocks": _recent_blocks()})
        )
        while True:
            try:
                event = await asyncio.wait_for(queue.get(), timeout=20)
                await ws.send_text(json.dumps({"type": "block", "block": event}))
            except asyncio.TimeoutError:
                await ws.send_text(json.dumps({"type": "ping"}))
    except WebSocketDisconnect:
        return
    finally:
        bus.unsubscribe("blocks", queue)
