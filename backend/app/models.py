from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field


class Robot(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    did: str = Field(index=True, unique=True)
    name: str
    public_key: str
    secret_key: str
    owner: str = "fleet-ops"
    status: str = "active"
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Block(SQLModel, table=True):
    index: int = Field(primary_key=True)
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    prev_hash: str
    payload: str
    signature: str
    actor_did: str = Field(index=True)
    event_type: str = Field(index=True)
    hash: str


class CertificateRecord(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    subject_did: str = Field(index=True, unique=True)
    issuer_did: str
    issued_at: datetime = Field(default_factory=datetime.utcnow)
    document: str
    signature: str
