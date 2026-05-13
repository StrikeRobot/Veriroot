import json
from datetime import datetime
from typing import Optional

from sqlmodel import Session, select

from ..config import settings
from ..models import CertificateRecord, Robot
from . import chain as chain_svc
from . import identity as identity_svc


def list_robots(session: Session) -> list[Robot]:
    return list(session.exec(select(Robot).order_by(Robot.created_at.asc())))


def get_robot(session: Session, did: str) -> Optional[Robot]:
    return session.exec(select(Robot).where(Robot.did == did)).first()


def register_robot(
    session: Session,
    name: str,
    owner: str,
    issuer_did: str,
    issuer_secret: str,
    issuer_public_key: str,
) -> tuple[Robot, dict, str]:
    sk, pk, did = identity_svc.generate_keypair()
    robot = Robot(
        did=did,
        name=name,
        public_key=pk,
        secret_key=sk,
        owner=owner,
        status="active",
    )
    session.add(robot)
    session.commit()
    session.refresh(robot)

    document, signature = identity_svc.issue_certificate(
        issuer_secret_hex=issuer_secret,
        issuer_did=issuer_did,
        subject_did=did,
        subject_public_key=pk,
        subject_name=name,
        owner=owner,
    )

    cert = CertificateRecord(
        subject_did=did,
        issuer_did=issuer_did,
        document=json.dumps(document, sort_keys=True),
        signature=signature,
    )
    session.add(cert)
    session.commit()

    chain_svc.append_block(
        session,
        event_type="certificate_issued",
        payload=document,
        signature=signature,
        actor_did=issuer_did,
        issuer_did=issuer_did,
        issuer_public_key=issuer_public_key,
    )
    return robot, document, signature


def transfer_ownership(
    session: Session,
    did: str,
    new_owner: str,
    issuer_did: str,
    issuer_secret: str,
    issuer_public_key: str,
) -> Robot:
    robot = get_robot(session, did)
    if robot is None:
        raise ValueError(f"unknown robot: {did}")
    old_owner = robot.owner
    robot.owner = new_owner
    session.add(robot)
    session.commit()
    session.refresh(robot)

    payload = {
        "type": "ownership_transfer",
        "subject_did": did,
        "from_owner": old_owner,
        "to_owner": new_owner,
        "occurred_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
    }
    signature = identity_svc.sign_payload(issuer_secret, payload)
    chain_svc.append_block(
        session,
        event_type="ownership_transfer",
        payload=payload,
        signature=signature,
        actor_did=issuer_did,
        issuer_did=issuer_did,
        issuer_public_key=issuer_public_key,
    )
    return robot


def decommission(
    session: Session,
    did: str,
    issuer_did: str,
    issuer_secret: str,
    issuer_public_key: str,
) -> Robot:
    robot = get_robot(session, did)
    if robot is None:
        raise ValueError(f"unknown robot: {did}")
    robot.status = "decommissioned"
    session.add(robot)
    session.commit()
    session.refresh(robot)

    payload = {
        "type": "decommissioned",
        "subject_did": did,
        "occurred_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
    }
    signature = identity_svc.sign_payload(issuer_secret, payload)
    chain_svc.append_block(
        session,
        event_type="decommissioned",
        payload=payload,
        signature=signature,
        actor_did=issuer_did,
        issuer_did=issuer_did,
        issuer_public_key=issuer_public_key,
    )
    return robot


def sign_command(
    robot: Robot,
    issuer_did: str,
    issuer_secret: str,
    command: str,
    args: dict,
) -> tuple[dict, str]:
    payload = {
        "type": "command",
        "subject_did": robot.did,
        "command": command,
        "args": args,
        "issued_by": issuer_did,
        "issued_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
    }
    signature = identity_svc.sign_payload(issuer_secret, payload)
    return payload, signature
