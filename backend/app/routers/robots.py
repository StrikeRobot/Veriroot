import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..db import get_session
from ..events import bus
from ..models import Block, CertificateRecord
from ..schemas import (
    BlockRead,
    CertificateRead,
    RobotCreate,
    RobotRead,
    RobotTransfer,
)
from ..services import chain as chain_svc
from ..services import fleet as fleet_svc
from ..services import identity as identity_svc


router = APIRouter()


def _issuer_context() -> tuple[str, str, str]:
    return identity_svc.issuer_keypair()


@router.get("/", response_model=list[RobotRead])
def list_robots(session: Session = Depends(get_session)) -> list[RobotRead]:
    return [RobotRead.model_validate(r) for r in fleet_svc.list_robots(session)]


@router.post("/", response_model=RobotRead, status_code=201)
async def register_robot(
    body: RobotCreate, session: Session = Depends(get_session)
) -> RobotRead:
    issuer_secret, issuer_public, issuer_did = _issuer_context()
    robot, _document, _signature = fleet_svc.register_robot(
        session,
        name=body.name,
        owner=body.owner or "fleet-ops",
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        issuer_public_key=issuer_public,
    )
    head = chain_svc.get_head(session)
    if head is not None:
        await bus.publish("blocks", chain_svc.block_to_dict(head))
    return RobotRead.model_validate(robot)


@router.get("/{did}", response_model=RobotRead)
def get_robot(did: str, session: Session = Depends(get_session)) -> RobotRead:
    robot = fleet_svc.get_robot(session, did)
    if robot is None:
        raise HTTPException(404, "robot not found")
    return RobotRead.model_validate(robot)


@router.post("/{did}/transfer", response_model=RobotRead)
async def transfer(
    did: str, body: RobotTransfer, session: Session = Depends(get_session)
) -> RobotRead:
    issuer_secret, issuer_public, issuer_did = _issuer_context()
    try:
        robot = fleet_svc.transfer_ownership(
            session,
            did=did,
            new_owner=body.new_owner,
            issuer_did=issuer_did,
            issuer_secret=issuer_secret,
            issuer_public_key=issuer_public,
        )
    except ValueError as exc:
        raise HTTPException(404, str(exc))
    head = chain_svc.get_head(session)
    if head is not None:
        await bus.publish("blocks", chain_svc.block_to_dict(head))
    return RobotRead.model_validate(robot)


@router.post("/{did}/decommission", response_model=RobotRead)
async def decommission(
    did: str, session: Session = Depends(get_session)
) -> RobotRead:
    issuer_secret, issuer_public, issuer_did = _issuer_context()
    try:
        robot = fleet_svc.decommission(
            session,
            did=did,
            issuer_did=issuer_did,
            issuer_secret=issuer_secret,
            issuer_public_key=issuer_public,
        )
    except ValueError as exc:
        raise HTTPException(404, str(exc))
    head = chain_svc.get_head(session)
    if head is not None:
        await bus.publish("blocks", chain_svc.block_to_dict(head))
    return RobotRead.model_validate(robot)


@router.get("/{did}/certificate", response_model=CertificateRead)
def certificate(did: str, session: Session = Depends(get_session)) -> CertificateRead:
    cert = session.exec(
        select(CertificateRecord).where(CertificateRecord.subject_did == did)
    ).first()
    if cert is None:
        raise HTTPException(404, "certificate not found")
    return CertificateRead(
        subject_did=cert.subject_did,
        issuer_did=cert.issuer_did,
        issued_at=cert.issued_at,
        document=json.loads(cert.document),
        signature=cert.signature,
    )


@router.get("/{did}/history", response_model=list[BlockRead])
def history(did: str, session: Session = Depends(get_session)) -> list[BlockRead]:
    blocks = list(
        session.exec(select(Block).order_by(Block.index.asc()))
    )
    out: list[BlockRead] = []
    for b in blocks:
        payload = json.loads(b.payload)
        if (
            b.actor_did == did
            or payload.get("subject_did") == did
        ):
            out.append(BlockRead(**chain_svc.block_to_dict(b)))
    return out
