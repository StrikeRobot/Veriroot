from sqlmodel import Session, select

from ..config import settings
from ..models import Block, Robot
from . import chain as chain_svc
from . import fleet as fleet_svc
from . import identity as identity_svc


SEED_ROBOTS = [
    ("Atlas-7", "fleet-ops"),
    ("Helix-3", "fleet-ops"),
    ("Sentry-12", "perimeter-ops"),
    ("Pioneer-4", "research-lab"),
]


def bootstrap(session: Session) -> None:
    issuer_secret, issuer_public, issuer_did = identity_svc.issuer_keypair()

    if chain_svc.get_head(session) is None:
        chain_svc.append_genesis(
            session,
            issuer_did=issuer_did,
            issuer_secret=issuer_secret,
            issuer_public_key=issuer_public,
            chain_name=settings.chain_name,
            note=settings.genesis_note,
        )

    existing = session.exec(select(Robot)).first()
    if existing is not None:
        return

    for name, owner in SEED_ROBOTS:
        fleet_svc.register_robot(
            session,
            name=name,
            owner=owner,
            issuer_did=issuer_did,
            issuer_secret=issuer_secret,
            issuer_public_key=issuer_public,
        )

    fleet_svc.transfer_ownership(
        session,
        did=session.exec(select(Robot).where(Robot.name == "Pioneer-4")).first().did,
        new_owner="autonomy-lab",
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        issuer_public_key=issuer_public,
    )
