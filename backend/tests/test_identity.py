from app.services import identity as identity_svc


def test_keypair_round_trip():
    sk, pk, did = identity_svc.generate_keypair()
    assert did.startswith("did:vr:")
    assert len(sk) == 64
    assert len(pk) == 64


def test_sign_and_verify():
    sk, pk, _did = identity_svc.generate_keypair()
    payload = {"type": "test", "n": 7, "label": "alpha"}
    sig = identity_svc.sign_payload(sk, payload)
    assert identity_svc.verify_signature(pk, payload, sig)


def test_tampered_payload_fails_verification():
    sk, pk, _did = identity_svc.generate_keypair()
    payload = {"type": "test", "n": 7}
    sig = identity_svc.sign_payload(sk, payload)
    payload["n"] = 8
    assert not identity_svc.verify_signature(pk, payload, sig)


def test_wrong_key_fails_verification():
    sk_a, _pk_a, _did_a = identity_svc.generate_keypair()
    _sk_b, pk_b, _did_b = identity_svc.generate_keypair()
    payload = {"type": "test", "n": 1}
    sig = identity_svc.sign_payload(sk_a, payload)
    assert not identity_svc.verify_signature(pk_b, payload, sig)


def test_issuer_seed_is_deterministic():
    sk1, pk1, did1 = identity_svc.keypair_from_seed("ab" * 32)
    sk2, pk2, did2 = identity_svc.keypair_from_seed("ab" * 32)
    assert (sk1, pk1, did1) == (sk2, pk2, did2)
