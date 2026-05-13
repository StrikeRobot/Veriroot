from app.services import chain as chain_svc
from app.services import fleet as fleet_svc
from app.services import identity as identity_svc


def test_register_robot_emits_certificate_block(session):
    issuer_secret, issuer_public, issuer_did = identity_svc.issuer_keypair()
    chain_svc.append_genesis(
        session, issuer_did, issuer_secret, issuer_public, "veriroot-test", "g"
    )

    robot, document, signature = fleet_svc.register_robot(
        session,
        name="Atlas-7",
        owner="fleet-ops",
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        issuer_public_key=issuer_public,
    )

    assert robot.did.startswith("did:vr:")
    assert document["subject_did"] == robot.did
    assert identity_svc.verify_signature(issuer_public, document, signature)
    assert chain_svc.height(session) == 1
    ok, issues = chain_svc.validate_chain(session, issuer_did, issuer_public)
    assert ok, issues


def test_transfer_appends_block(session):
    issuer_secret, issuer_public, issuer_did = identity_svc.issuer_keypair()
    chain_svc.append_genesis(
        session, issuer_did, issuer_secret, issuer_public, "veriroot-test", "g"
    )
    robot, _doc, _sig = fleet_svc.register_robot(
        session,
        name="Helix-3",
        owner="fleet-ops",
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        issuer_public_key=issuer_public,
    )
    fleet_svc.transfer_ownership(
        session,
        did=robot.did,
        new_owner="autonomy-lab",
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        issuer_public_key=issuer_public,
    )
    refreshed = fleet_svc.get_robot(session, robot.did)
    assert refreshed.owner == "autonomy-lab"
    assert chain_svc.height(session) == 2


def test_decommission_marks_robot(session):
    issuer_secret, issuer_public, issuer_did = identity_svc.issuer_keypair()
    chain_svc.append_genesis(
        session, issuer_did, issuer_secret, issuer_public, "veriroot-test", "g"
    )
    robot, _doc, _sig = fleet_svc.register_robot(
        session,
        name="Sentry-12",
        owner="perimeter-ops",
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        issuer_public_key=issuer_public,
    )
    fleet_svc.decommission(
        session,
        did=robot.did,
        issuer_did=issuer_did,
        issuer_secret=issuer_secret,
        issuer_public_key=issuer_public,
    )
    assert fleet_svc.get_robot(session, robot.did).status == "decommissioned"
