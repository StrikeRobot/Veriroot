<div align="center">

# Veriroot

**Verifiable identity & tamper-evident provenance for autonomous robot fleets.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docker.com)
[![ed25519](https://img.shields.io/badge/Signed%20with-ed25519-7C3AED)](https://ed25519.cr.yp.to)

[Demo](#demo) &nbsp;•&nbsp; [Features](#features) &nbsp;•&nbsp; [Quick Start](#quick-start) &nbsp;•&nbsp; [Architecture](#architecture) &nbsp;•&nbsp; [Configuration](#configuration) &nbsp;•&nbsp; [Development](#development) &nbsp;•&nbsp; [Tech Stack](#tech-stack)

</div>

---

## Demo

<div align="center">
<img src="docs/demo/veriroot-demo.gif" alt="Veriroot demo" width="100%">
<br><br>
<em>Operators register a robot, sign a command, and watch the signed event land in the live block ticker — every action is provenance-grade.</em>
</div>

---

## Features

| Feature | Description |
|---------|-------------|
| **Cryptographic identity** | Each robot gets an ed25519 keypair; its DID is `did:vr:<fingerprint>` |
| **Tamper-evident ledger** | Hash-chained append-only log persisted in SQLite, verifiable end-to-end |
| **Signed commands** | The operator signs every dispatched command; bad signatures are rejected |
| **Live block stream** | WebSocket broadcast of every appended block to the dashboard ticker |
| **Block explorer** | Browse the chain, inspect payloads, view signatures |
| **Lifecycle events** | Commissioning, ownership transfer, firmware attestation, decommissioning |
| **Issuer-signed certs** | Every robot's first ledger entry is its certificate, signed by the root |
| **One-command setup** | `docker compose up --build` brings the full stack online |

---

## Quick Start

### Prerequisites

- [Docker Desktop](https://docker.com/products/docker-desktop) or Docker Engine + Compose v2

### Run

```bash
git clone https://github.com/expertdicer/veriroot.git
cd veriroot

cp .env.example .env
# Optional: edit ISSUER_SEED to lock the root authority key.

docker compose up --build
```

Then open **[http://localhost:3000](http://localhost:3000)** — the
Veriroot console is ready. The chain is pre-seeded with a genesis block
and a small example fleet so the dashboard is meaningful on first load.

---

## Architecture

```
┌─────────────────────────┐         ┌────────────────────────────┐
│  frontend                │         │  backend                    │
│  Next.js 14 + TypeScript │ ◄─REST─►│  FastAPI + Python 3.12      │
│  Tailwind + Zustand      │ ◄──WS──►│  SQLModel + SQLite          │
│  Framer Motion           │         │  PyNaCl (ed25519)           │
└─────────────────────────┘         └────────────────────────────┘
         :3000                                  :8000
```

**Flow of a signed command:**

1. Operator opens the dashboard, picks a robot, types a command.
2. `POST /identity/commands/sign` packages the payload, signs it with
   the issuer key, returns the signed envelope.
3. `POST /chain/append` lands a new block referencing the previous
   hash; signature is verified before the block is accepted.
4. The new block is broadcast over `WS /ws/blocks` to every connected
   client.
5. The dashboard ticker animates the new block in; the robot's detail
   page updates its event timeline.

See [docs/architecture.md](docs/architecture.md) for the full design
notes including the block schema and identity model.

---

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `CHAIN_NAME` | `veriroot` | Logical name of this chain instance |
| `ISSUER_NAME` | `Veriroot Root Authority` | Display name of the root issuer |
| `ISSUER_SEED` | *(example value)* | 64-hex seed for the issuer's ed25519 key |
| `GENESIS_NOTE` | *(example)* | Free-text payload of the genesis block |
| `DB_PATH` | `/data/veriroot.db` | SQLite location inside the backend container |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | CORS allowlist (comma-separated) |
| `BLOCK_INTERVAL_SEC` | `8` | Background heartbeat cadence for liveness blocks |

`.env` is gitignored; `.env.example` is tracked.

---

## Development

### Backend

```bash
cd backend
pip install uv
uv pip install --system -e ".[dev]"
cp ../.env.example ../.env
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

### Tests

```bash
cd backend
pytest -v
```

The suite covers hash linkage, tamper detection, signature verification,
and the robot lifecycle endpoints.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend framework | [Next.js 14](https://nextjs.org) (App Router) |
| Language | [TypeScript 5](https://typescriptlang.org) |
| Styling | [Tailwind CSS 3](https://tailwindcss.com) |
| State management | [Zustand 4](https://github.com/pmndrs/zustand) |
| Animation | [Framer Motion 11](https://framer-motion.com) |
| Backend framework | [FastAPI](https://fastapi.tiangolo.com) |
| Backend language | [Python 3.12](https://python.org) |
| ORM / DB | [SQLModel](https://sqlmodel.tiangolo.com) + SQLite |
| Crypto | [PyNaCl](https://pynacl.readthedocs.io) (ed25519) |
| Transport | REST + WebSocket |
| Container | Docker + Docker Compose |

---

## License

MIT © 2026 — see [LICENSE](LICENSE) for details.
