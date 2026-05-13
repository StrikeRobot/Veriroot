import hashlib
import json
from datetime import datetime
from typing import Optional

from sqlmodel import Session, select

from ..models import Block, Robot
from ..security import canonical_json
from . import identity as identity_svc


GENESIS_PREV_HASH = "0" * 64


def block_hash(
    index: int,
    timestamp_iso: str,
    prev_hash: str,
    payload: dict,
    signature: str,
) -> str:
    material = b"|".join(
        [
            str(index).encode(),
            timestamp_iso.encode(),
            prev_hash.encode(),
            canonical_json(payload),
            signature.encode(),
        ]
    )
    return hashlib.sha256(material).hexdigest()


def get_head(session: Session) -> Optional[Block]:
    return session.exec(select(Block).order_by(Block.index.desc())).first()


def height(session: Session) -> int:
    head = get_head(session)
    return head.index if head else -1


def head_hash(session: Session) -> str:
    head = get_head(session)
    return head.hash if head else GENESIS_PREV_HASH


def _resolve_actor_public_key(
    session: Session, actor_did: str, issuer_did: str, issuer_public_key: str
) -> Optional[str]:
    if actor_did == issuer_did:
        return issuer_public_key
    robot = session.exec(select(Robot).where(Robot.did == actor_did)).first()
    return robot.public_key if robot else None


def append_block(
    session: Session,
    event_type: str,
    payload: dict,
    signature: str,
    actor_did: str,
    issuer_did: str,
    issuer_public_key: str,
    timestamp: Optional[datetime] = None,
) -> Block:
    public_key = _resolve_actor_public_key(
        session, actor_did, issuer_did, issuer_public_key
    )
    if public_key is None:
        raise ValueError(f"unknown actor: {actor_did}")
    if not identity_svc.verify_signature(public_key, payload, signature):
        raise ValueError("signature verification failed")

    head = get_head(session)
    index = (head.index + 1) if head else 0
    prev_hash = head.hash if head else GENESIS_PREV_HASH
    ts = timestamp or datetime.utcnow()
    ts_iso = ts.isoformat(timespec="seconds") + "Z"

    h = block_hash(index, ts_iso, prev_hash, payload, signature)

    block = Block(
        index=index,
        timestamp=ts,
        prev_hash=prev_hash,
        payload=json.dumps(payload, sort_keys=True),
        signature=signature,
        actor_did=actor_did,
        event_type=event_type,
        hash=h,
    )
    session.add(block)
    session.commit()
    session.refresh(block)
    return block


def append_genesis(
    session: Session,
    issuer_did: str,
    issuer_secret: str,
    issuer_public_key: str,
    chain_name: str,
    note: str,
) -> Block:
    if get_head(session) is not None:
        raise RuntimeError("chain already initialized")
    payload = {
        "type": "genesis",
        "chain": chain_name,
        "issuer_did": issuer_did,
        "note": note,
        "created_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
    }
    signature = identity_svc.sign_payload(issuer_secret, payload)
    return append_block(
        session,
        event_type="genesis",
        payload=payload,
        signature=signature,
        actor_did=issuer_did,
        issuer_did=issuer_did,
        issuer_public_key=issuer_public_key,
    )


def block_to_dict(block: Block) -> dict:
    return {
        "index": block.index,
        "timestamp": block.timestamp.isoformat(timespec="seconds") + "Z",
        "prev_hash": block.prev_hash,
        "payload": json.loads(block.payload),
        "signature": block.signature,
        "actor_did": block.actor_did,
        "event_type": block.event_type,
        "hash": block.hash,
    }


def validate_chain(
    session: Session, issuer_did: str, issuer_public_key: str
) -> tuple[bool, list[str]]:
    issues: list[str] = []
    blocks = list(session.exec(select(Block).order_by(Block.index.asc())))
    prev_hash = GENESIS_PREV_HASH
    for i, block in enumerate(blocks):
        if block.index != i:
            issues.append(f"block {i}: index mismatch ({block.index})")
        if block.prev_hash != prev_hash:
            issues.append(f"block {block.index}: prev_hash mismatch")
        payload = json.loads(block.payload)
        ts_iso = block.timestamp.isoformat(timespec="seconds") + "Z"
        recomputed = block_hash(block.index, ts_iso, block.prev_hash, payload, block.signature)
        if recomputed != block.hash:
            issues.append(f"block {block.index}: hash mismatch")
        public_key = _resolve_actor_public_key(
            session, block.actor_did, issuer_did, issuer_public_key
        )
        if public_key is None:
            issues.append(f"block {block.index}: unknown actor {block.actor_did}")
        elif not identity_svc.verify_signature(public_key, payload, block.signature):
            issues.append(f"block {block.index}: bad signature")
        prev_hash = block.hash
    return (not issues, issues)
