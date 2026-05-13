"use client";

import Link from "next/link";
import { ShieldCheck, Activity } from "lucide-react";

import { useVerirootStore } from "@/lib/store";
import { shortHash } from "@/lib/format";

export function Header() {
  const status = useVerirootStore((s) => s.status);
  const wsConnected = useVerirootStore((s) => s.wsConnected);

  return (
    <header className="border-b border-slate-800/80 bg-[#0a1024]/80 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-ledger-600/30 ring-1 ring-ledger-500/40 group-hover:bg-ledger-600/50 transition">
            <ShieldCheck className="h-4 w-4 text-ledger-200" />
          </span>
          <span className="font-semibold tracking-tight text-slate-100">
            Veriroot
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-sm text-slate-400">
          <Link href="/" className="hover:text-slate-100 transition">
            Dashboard
          </Link>
          <Link href="/explorer" className="hover:text-slate-100 transition">
            Explorer
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-4 text-xs text-slate-400">
          {status && (
            <div className="hidden md:flex flex-col items-end leading-tight">
              <span className="text-slate-500 uppercase tracking-wider text-[10px]">
                {status.chain_name} · h{status.height}
              </span>
              <span className="hash-mono text-slate-300">
                head {shortHash(status.head_hash)}
              </span>
            </div>
          )}
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-medium ring-1 ${
              wsConnected
                ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                : "bg-slate-700/40 text-slate-400 ring-slate-600/40"
            }`}
          >
            <Activity className="h-3 w-3" />
            {wsConnected ? "live" : "offline"}
          </span>
        </div>
      </div>
    </header>
  );
}
