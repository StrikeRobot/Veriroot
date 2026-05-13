from datetime import datetime
from typing import Any, Optional
from pydantic import BaseModel


class RobotRead(BaseModel):
    id: int
    did: str
    name: str
    public_key: str
    owner: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class RobotCreate(BaseModel):
    name: str
    owner: Optional[str] = "fleet-ops"


class RobotTransfer(BaseModel):
    new_owner: str


class BlockRead(BaseModel):
    index: int
    timestamp: datetime
    prev_hash: str
    payload: dict
    signature: str
    actor_did: str
    event_type: str
    hash: str


class ChainStatus(BaseModel):
    chain_name: str
    issuer_did: str
    issuer_name: str
    height: int
    head_hash: str
    healthy: bool


class CommandRequest(BaseModel):
    robot_did: str
    command: str
    args: dict[str, Any] = {}


class SignedEnvelope(BaseModel):
    payload: dict
    signature: str
    signer_did: str


class AppendRequest(BaseModel):
    event_type: str
    payload: dict
    signature: str
    actor_did: str


class CertificateRead(BaseModel):
    subject_did: str
    issuer_did: str
    issued_at: datetime
    document: dict
    signature: str


class VerifyResult(BaseModel):
    valid: bool
    height: int
    head_hash: str
    issues: list[str] = []
