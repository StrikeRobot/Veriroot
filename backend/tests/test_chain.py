from app.services import chain as chain_svc
from app.services import identity as identity_svc


def test_genesis_block_appended(session):
    issuer_secret, issuer_public, issuer_did = identity_svc.issuer_keypair()
    chain_svc.append_genesis(
        session,
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        issuer_public_key=issuer_public,
        chain_name="veriroot-test",
        note="hello",
    )
    assert chain_svc.height(session) == 0
    ok, issues = chain_svc.validate_chain(session, issuer_did, issuer_public)
    assert ok, issues


def test_hash_chain_linkage(session):
    issuer_secret, issuer_public, issuer_did = identity_svc.issuer_keypair()
    chain_svc.append_genesis(
        session, issuer_did, issuer_secret, issuer_public, "veriroot-test", "g"
    )
    for i in range(3):
        payload = {"type": "note", "index": i, "subject_did": issuer_did}
        sig = identity_svc.sign_payload(issuer_secret, payload)
        chain_svc.append_block(
            session,
            event_type="note",
            payload=payload,
            signature=sig,
            actor_did=issuer_did,
            issuer_did=issuer_did,
            issuer_public_key=issuer_public,
        )
    assert chain_svc.height(session) == 3
    ok, issues = chain_svc.validate_chain(session, issuer_did, issuer_public)
    assert ok, issues


def test_tamper_detection(session):
    import json

    from sqlmodel import select

    from app.models import Block

    issuer_secret, issuer_public, issuer_did = identity_svc.issuer_keypair()
    chain_svc.append_genesis(
        session, issuer_did, issuer_secret, issuer_public, "veriroot-test", "g"
    )
    payload = {"type": "note", "subject_did": issuer_did, "msg": "ok"}
    sig = identity_svc.sign_payload(issuer_secret, payload)
    chain_svc.append_block(
        session,
        event_type="note",
        payload=payload,
        signature=sig,
        actor_did=issuer_did,
        issuer_did=issuer_did,
        issuer_public_key=issuer_public,
    )
    block = session.exec(select(Block).where(Block.index == 1)).first()
    tampered = json.loads(block.payload)
    tampered["msg"] = "TAMPERED"
    block.payload = json.dumps(tampered, sort_keys=True)
    session.add(block)
    session.commit()

    ok, issues = chain_svc.validate_chain(session, issuer_did, issuer_public)
    assert not ok
    assert any("hash mismatch" in i or "bad signature" in i for i in issues)
