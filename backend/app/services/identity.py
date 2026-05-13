import hashlib
import json
from datetime import datetime
from typing import Optional

from nacl.encoding import HexEncoder
from nacl.exceptions import BadSignatureError
from nacl.signing import SigningKey, VerifyKey

from ..config import settings
from ..security import canonical_json


def _seed_to_bytes(seed: str) -> bytes:
    raw = bytes.fromhex(seed)
    if len(raw) >= 32:
        return raw[:32]
    return hashlib.sha256(raw).digest()


def fingerprint(public_key_hex: str) -> str:
    digest = hashlib.sha256(bytes.fromhex(public_key_hex)).hexdigest()
    return digest[:16]


def did_from_public_key(public_key_hex: str) -> str:
    return f"did:vr:{fingerprint(public_key_hex)}"


def generate_keypair() -> tuple[str, str, str]:
    signing = SigningKey.generate()
    verify = signing.verify_key
    sk_hex = signing.encode(encoder=HexEncoder).decode("ascii")
    pk_hex = verify.encode(encoder=HexEncoder).decode("ascii")
    return sk_hex, pk_hex, did_from_public_key(pk_hex)


def keypair_from_seed(seed: str) -> tuple[str, str, str]:
    signing = SigningKey(_seed_to_bytes(seed))
    verify = signing.verify_key
    sk_hex = signing.encode(encoder=HexEncoder).decode("ascii")
    pk_hex = verify.encode(encoder=HexEncoder).decode("ascii")
    return sk_hex, pk_hex, did_from_public_key(pk_hex)


def issuer_keypair() -> tuple[str, str, str]:
    return keypair_from_seed(settings.issuer_seed)


def sign_payload(secret_key_hex: str, payload: dict) -> str:
    signing = SigningKey(bytes.fromhex(secret_key_hex))
    signed = signing.sign(canonical_json(payload))
    return signed.signature.hex()


def verify_signature(public_key_hex: str, payload: dict, signature_hex: str) -> bool:
    try:
        VerifyKey(bytes.fromhex(public_key_hex)).verify(
            canonical_json(payload), bytes.fromhex(signature_hex)
        )
    except (BadSignatureError, ValueError):
        return False
    return True


def issue_certificate(
    issuer_secret_hex: str,
    issuer_did: str,
    subject_did: str,
    subject_public_key: str,
    subject_name: str,
    owner: str,
) -> tuple[dict, str]:
    document = {
        "type": "VerirootCertificate",
        "version": 1,
        "subject_did": subject_did,
        "subject_name": subject_name,
        "subject_public_key": subject_public_key,
        "owner": owner,
        "issuer_did": issuer_did,
        "issued_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
    }
    signature = sign_payload(issuer_secret_hex, document)
    return document, signature


def parse_document(document_json: str) -> dict:
    return json.loads(document_json)


def short_did(did: str) -> str:
    return did.split(":")[-1] if did else did


__all__ = [
    "fingerprint",
    "did_from_public_key",
    "generate_keypair",
    "keypair_from_seed",
    "issuer_keypair",
    "sign_payload",
    "verify_signature",
    "issue_certificate",
    "parse_document",
    "short_did",
]
