"use client";

import { ReactNode } from "react";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "signal" | "ledger";
}) {
  const toneClass =
    tone === "signal"
      ? "ring-signal-500/30 bg-signal-500/5"
      : tone === "ledger"
      ? "ring-ledger-500/30 bg-ledger-500/5"
      : "ring-slate-800 bg-slate-900/40";

  return (
    <div
      className={`rounded-lg ring-1 ${toneClass} p-4 flex flex-col gap-1.5`}
    >
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-400">
        {icon}
        <span>{label}</span>
      </div>
      <div className="text-2xl font-semibold text-slate-100 hash-mono">
        {value}
      </div>
      {hint && <div className="text-xs text-slate-500">{hint}</div>}
    </div>
  );
}
