"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";

import { BlockExplorer } from "@/components/BlockExplorer";
import { Header } from "@/components/Header";
import { getBlocks, getChainStatus, verifyChain } from "@/lib/api";
import { shortHash } from "@/lib/format";
import { useVerirootStore } from "@/lib/store";
import { openBlockStream } from "@/lib/ws";
import type { Block, VerifyResult } from "@/types/chain";

export default function ExplorerPage() {
  const setStatus = useVerirootStore((s) => s.setStatus);
  const setWsConnected = useVerirootStore((s) => s.setWsConnected);

  const [blocks, setLocalBlocks] = useState<Block[]>([]);
  const [verify, setVerify] = useState<VerifyResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [status, list, v] = await Promise.all([
          getChainStatus(),
          getBlocks({ limit: 200 }),
          verifyChain(),
        ]);
        if (cancelled) return;
        setStatus(status);
        setLocalBlocks(list);
        setVerify(v);
      } catch (e) {
        console.error(e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setStatus]);

  useEffect(() => {
    const stream = openBlockStream({
      onSnapshot: () => undefined,
      onBlock: (b) =>
        setLocalBlocks((prev) =>
          prev.some((x) => x.index === b.index) ? prev : [b, ...prev]
        ),
      onOpen: () => setWsConnected(true),
      onClose: () => setWsConnected(false),
    });
    return () => stream.close();
  }, [setWsConnected]);

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold text-slate-100 tracking-tight">
              Block explorer
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Every block in the Veriroot ledger, with payload and signature
              inspection.
            </p>
          </div>
          {verify && (
            <div
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-md ring-1 text-xs ${
                verify.valid
                  ? "ring-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "ring-rose-500/40 bg-rose-500/10 text-rose-300"
              }`}
            >
              {verify.valid ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
              <span className="font-medium">
                {verify.valid ? "Chain verified" : "Integrity issues found"}
              </span>
              <span className="hash-mono text-slate-300">
                · h{verify.height} · {shortHash(verify.head_hash)}
              </span>
            </div>
          )}
        </div>

        <BlockExplorer blocks={blocks} />
      </main>
    </div>
  );
}
