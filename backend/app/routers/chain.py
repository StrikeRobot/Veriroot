import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select

from ..db import get_session
from ..events import bus
from ..models import Block
from ..schemas import AppendRequest, BlockRead, ChainStatus, VerifyResult
from ..services import chain as chain_svc
from ..services import identity as identity_svc


router = APIRouter()


def _issuer_context() -> tuple[str, str, str]:
    return identity_svc.issuer_keypair()


@router.get("/status", response_model=ChainStatus)
def status(session: Session = Depends(get_session)) -> ChainStatus:
    from ..config import settings

    _secret, public, did = _issuer_context()
    return ChainStatus(
        chain_name=settings.chain_name,
        issuer_did=did,
        issuer_name=settings.issuer_name,
        height=chain_svc.height(session),
        head_hash=chain_svc.head_hash(session),
        healthy=True,
    )


@router.get("/", response_model=list[BlockRead])
def list_blocks(
    session: Session = Depends(get_session),
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    event_type: Optional[str] = None,
) -> list[BlockRead]:
    stmt = select(Block).order_by(Block.index.desc())
    if event_type:
        stmt = stmt.where(Block.event_type == event_type)
    stmt = stmt.offset(offset).limit(limit)
    return [BlockRead(**chain_svc.block_to_dict(b)) for b in session.exec(stmt)]


@router.get("/{index}", response_model=BlockRead)
def get_block(index: int, session: Session = Depends(get_session)) -> BlockRead:
    block = session.exec(select(Block).where(Block.index == index)).first()
    if block is None:
        raise HTTPException(404, "block not found")
    return BlockRead(**chain_svc.block_to_dict(block))


@router.get("/verify/all", response_model=VerifyResult)
def verify(session: Session = Depends(get_session)) -> VerifyResult:
    _secret, public, did = _issuer_context()
    ok, issues = chain_svc.validate_chain(session, did, public)
    return VerifyResult(
        valid=ok,
        height=chain_svc.height(session),
        head_hash=chain_svc.head_hash(session),
        issues=issues,
    )


@router.post("/append", response_model=BlockRead, status_code=201)
async def append(
    body: AppendRequest, session: Session = Depends(get_session)
) -> BlockRead:
    _secret, public, did = _issuer_context()
    try:
        block = chain_svc.append_block(
            session,
            event_type=body.event_type,
            payload=body.payload,
            signature=body.signature,
            actor_did=body.actor_did,
            issuer_did=did,
            issuer_public_key=public,
        )
    except ValueError as exc:
        raise HTTPException(400, str(exc))
    block_dict = chain_svc.block_to_dict(block)
    await bus.publish("blocks", block_dict)
    return BlockRead(**block_dict)
