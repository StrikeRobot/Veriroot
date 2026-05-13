"use client";

import { Fingerprint, ShieldCheck } from "lucide-react";

import { shortDid, shortHash, formatTime } from "@/lib/format";
import type { Certificate, Robot } from "@/types/chain";
import { SignatureBadge } from "./SignatureBadge";

export function IdentityCard({
  robot,
  certificate,
}: {
  robot: Robot;
  certificate: Certificate | null;
}) {
  return (
    <div className="rounded-lg ring-1 ring-ledger-500/30 bg-gradient-to-br from-ledger-900/60 via-slate-900/60 to-slate-950 p-5">
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 rounded-md bg-ledger-500/20 ring-1 ring-ledger-500/40 inline-flex items-center justify-center">
          <Fingerprint className="h-6 w-6 text-ledger-200" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-100">
              {robot.name}
            </h2>
            <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full ring-1 bg-emerald-500/15 text-emerald-300 ring-emerald-500/30">
              <ShieldCheck className="h-3 w-3" />
              {robot.status}
            </span>
          </div>
          <p className="hash-mono text-xs text-slate-400 mt-1 break-all">
            {robot.did}
          </p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
        <Field label="Owner">{robot.owner}</Field>
        <Field label="Commissioned">{formatTime(robot.created_at)}</Field>
        <Field label="Public key" mono>
          {shortHash(robot.public_key, 12, 8)}
        </Field>
        <Field label="Fingerprint" mono>
          {shortDid(robot.did)}
        </Field>
      </dl>

      {certificate && (
        <div className="mt-4 rounded-md ring-1 ring-slate-800 bg-slate-950/50 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase tracking-wider text-slate-400">
              Root-signed certificate
            </span>
            <SignatureBadge signature={certificate.signature} label="root" />
          </div>
          <p className="text-[11px] text-slate-500 mb-2">
            Issued by{" "}
            <span className="hash-mono text-slate-300">
              {shortDid(certificate.issuer_did)}
            </span>{" "}
            on {formatTime(certificate.issued_at)}.
          </p>
          <pre className="hash-mono text-[11px] text-slate-300 bg-slate-900/60 ring-1 ring-slate-800 rounded p-2 overflow-x-auto">
            {JSON.stringify(certificate.document, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  children,
  mono,
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wider text-slate-500">
        {label}
      </dt>
      <dd
        className={`text-slate-200 ${mono ? "hash-mono text-[11px]" : ""}`}
      >
        {children}
      </dd>
    </div>
  );
}
