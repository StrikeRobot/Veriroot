"use client";

import Link from "next/link";
import { Cpu, ShieldAlert, ShieldCheck } from "lucide-react";

import { shortDid, formatTime } from "@/lib/format";
import type { Robot } from "@/types/chain";

export function RobotCard({ robot }: { robot: Robot }) {
  const isActive = robot.status === "active";
  return (
    <Link
      href={`/robots/${encodeURIComponent(robot.did)}`}
      className="group rounded-lg ring-1 ring-slate-800 bg-slate-900/40 p-4 hover:ring-ledger-500/60 hover:bg-slate-900/70 transition block"
    >
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-md bg-ledger-600/20 ring-1 ring-ledger-500/30 inline-flex items-center justify-center">
          <Cpu className="h-5 w-5 text-ledger-200" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-slate-100 truncate">
              {robot.name}
            </h3>
            <span
              className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full ring-1 ${
                isActive
                  ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                  : "bg-rose-500/15 text-rose-300 ring-rose-500/30"
              }`}
            >
              {isActive ? (
                <ShieldCheck className="h-3 w-3" />
              ) : (
                <ShieldAlert className="h-3 w-3" />
              )}
              {robot.status}
            </span>
          </div>
          <p className="text-xs hash-mono text-slate-400 truncate">
            {shortDid(robot.did)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Owner · <span className="text-slate-300">{robot.owner}</span>
          </p>
          <p className="text-[11px] text-slate-600 mt-1">
            Commissioned {formatTime(robot.created_at)}
          </p>
        </div>
      </div>
    </Link>
  );
}
