from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session

from .config import settings
from .db import create_tables, engine
from .routers import chain, identity, robots, stream
from .services import seed as seed_svc


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_tables()
    with Session(engine) as session:
        seed_svc.bootstrap(session)
    yield


app = FastAPI(
    title="Veriroot API",
    version="1.0.0",
    description="Verifiable identity & tamper-evident provenance for robot fleets.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(robots.router, prefix="/robots", tags=["robots"])
app.include_router(chain.router, prefix="/chain", tags=["chain"])
app.include_router(identity.router, prefix="/identity", tags=["identity"])
app.include_router(stream.router, tags=["stream"])


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "chain": settings.chain_name}
