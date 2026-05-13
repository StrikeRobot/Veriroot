"use client";

import { KeyRound } from "lucide-react";

import { shortHash } from "@/lib/format";

export function SignatureBadge({
  signature,
  label = "sig",
}: {
  signature: string;
  label?: string;
}) {
  return (
    <span
      className="inline-flex items-center gap-1 text-[11px] hash-mono px-1.5 py-0.5 rounded ring-1 ring-ledger-500/30 bg-ledger-500/10 text-ledger-200"
      title={signature}
    >
      <KeyRound className="h-3 w-3" />
      <span className="uppercase tracking-wider text-[9px] text-ledger-300">
        {label}
      </span>
      <span>{shortHash(signature, 6, 4)}</span>
    </span>
  );
}
