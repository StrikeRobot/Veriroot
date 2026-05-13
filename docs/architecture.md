# Architecture

Veriroot is a small but realistic blueprint for an identity & audit
backbone for autonomous fleets. The design is intentionally simple so
the entire system can be reasoned about end-to-end, but every piece is
load-bearing.

## Components

```
┌─────────────────────────┐         ┌────────────────────────────┐
│  frontend                │         │  backend                    │
│  Next.js 14 + TypeScript │ ◄─REST─►│  FastAPI 0.115 + Python 3.12│
│  Tailwind + Zustand      │ ◄──WS──►│  SQLModel + SQLite          │
│  Framer Motion           │         │  PyNaCl (ed25519)           │
└─────────────────────────┘         └────────────────────────────┘
         :3000                                  :8000
```

## Ledger

Each block is a row in SQLite with the fields:

```
index        — monotonically increasing integer, 0 is genesis
timestamp    — UTC ISO-8601, set on append
prev_hash    — hex SHA-256 of the previous block's canonical payload
payload      — canonical JSON event (type, actor, subject, data)
signature    — ed25519 signature of the canonical payload by the actor
hash         — SHA-256 of (index || timestamp || prev_hash || payload || signature)
```

Appending a block validates the actor's signature against the
registered identity, recomputes `hash`, and rejects any attempt to
replace an earlier block. The chain is verified end-to-end on demand
via `GET /chain/verify`.

## Identity

Each robot registration produces an ed25519 keypair. The public key is
the robot's **DID**, encoded as `did:vr:<8-char-fingerprint>`. The
issuer (the operator running the service) signs a small certificate
binding the DID to a display name and a commissioning timestamp; that
certificate is the first event written for the robot and lives on the
chain alongside its later activity.

## Live updates

`WS /ws/blocks` broadcasts every newly-appended block to subscribed
clients as JSON. The frontend dashboard subscribes on mount and
animates new blocks into the ticker as they arrive.

## Why a custom ledger and not a real blockchain?

The point of the project is to *demonstrate* the shape of a tamper-
evident identity backbone — the smallest implementation that exercises
hash chaining, signature verification, and live replication. A real
deployment would back this with a permissioned distributed ledger
(Hyperledger Fabric, Tendermint, etc.); the API surface stays the same.
