from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session

from ..db import get_session
from ..events import bus
from ..schemas import CommandRequest, SignedEnvelope
from ..services import chain as chain_svc
from ..services import fleet as fleet_svc
from ..services import identity as identity_svc


router = APIRouter()


def _issuer_context() -> tuple[str, str, str]:
    return identity_svc.issuer_keypair()


@router.post("/commands/sign", response_model=SignedEnvelope)
def sign_command(
    body: CommandRequest, session: Session = Depends(get_session)
) -> SignedEnvelope:
    robot = fleet_svc.get_robot(session, body.robot_did)
    if robot is None:
        raise HTTPException(404, "robot not found")
    issuer_secret, _public, issuer_did = _issuer_context()
    payload, signature = fleet_svc.sign_command(
        robot,
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        command=body.command,
        args=body.args,
    )
    return SignedEnvelope(payload=payload, signature=signature, signer_did=issuer_did)


@router.post("/commands/dispatch", response_model=dict)
async def dispatch_command(
    body: CommandRequest, session: Session = Depends(get_session)
) -> dict:
    robot = fleet_svc.get_robot(session, body.robot_did)
    if robot is None:
        raise HTTPException(404, "robot not found")
    issuer_secret, issuer_public, issuer_did = _issuer_context()
    payload, signature = fleet_svc.sign_command(
        robot,
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        command=body.command,
        args=body.args,
    )
    block = chain_svc.append_block(
        session,
        event_type="command",
        payload=payload,
        signature=signature,
        actor_did=issuer_did,
        issuer_did=issuer_did,
        issuer_public_key=issuer_public,
    )
    block_dict = chain_svc.block_to_dict(block)
    await bus.publish("blocks", block_dict)
    return {"block": block_dict, "signer_did": issuer_did}


@router.post("/verify", response_model=dict)
def verify(
    payload: dict, signature: str, public_key: str
) -> dict:
    ok = identity_svc.verify_signature(public_key, payload, signature)
    return {"valid": ok}
