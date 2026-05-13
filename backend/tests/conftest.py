import os
import tempfile

import pytest

# Use a per-process temp DB so the tests don't touch /data/.
_TMP = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_TMP.close()
os.environ.setdefault("DB_PATH", _TMP.name)
os.environ.setdefault("ALLOWED_ORIGINS", "http://localhost:3000")
os.environ.setdefault(
    "ISSUER_SEED",
    "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff",
)
os.environ.setdefault("CHAIN_NAME", "veriroot-test")


@pytest.fixture()
def session():
    from app.db import create_tables, engine
    from sqlmodel import Session, SQLModel

    # Reset schema for isolation.
    SQLModel.metadata.drop_all(engine)
    create_tables()
    with Session(engine) as s:
        yield s
