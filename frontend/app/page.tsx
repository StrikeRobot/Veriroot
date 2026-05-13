"use client";

import { useEffect, useMemo } from "react";
import { ShieldCheck, Database, Cpu, Sigma } from "lucide-react";

import { BlockTicker } from "@/components/BlockTicker";
import { FleetGrid } from "@/components/FleetGrid";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/StatCard";
import { getChainStatus, getRobots } from "@/lib/api";
import { shortHash } from "@/lib/format";
import { useVerirootStore } from "@/lib/store";
import { openBlockStream } from "@/lib/ws";

export default function DashboardPage() {
  const status = useVerirootStore((s) => s.status);
  const robots = useVerirootStore((s) => s.robots);
  const blocks = useVerirootStore((s) => s.blocks);
  const setStatus = useVerirootStore((s) => s.setStatus);
  const setRobots = useVerirootStore((s) => s.setRobots);
  const setBlocks = useVerirootStore((s) => s.setBlocks);
  const prependBlock = useVerirootStore((s) => s.prependBlock);
  const setWsConnected = useVerirootStore((s) => s.setWsConnected);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [s, r] = await Promise.all([getChainStatus(), getRobots()]);
        if (!cancelled) {
          setStatus(s);
          setRobots(r);
        }
      } catch (e) {
        console.error(e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setStatus, setRobots]);

  useEffect(() => {
    const stream = openBlockStream({
      onSnapshot: (snap) => {
        const sorted = snap.slice().sort((a, b) => b.index - a.index);
        setBlocks(sorted);
      },
      onBlock: (b) => prependBlock(b),
      onOpen: () => setWsConnected(true),
      onClose: () => setWsConnected(false),
    });
    return () => stream.close();
  }, [setBlocks, prependBlock, setWsConnected]);

  useEffect(() => {
    if (blocks.length === 0) return;
    const head = blocks[0];
    if (!status) return;
    if (head.index !== status.height || head.hash !== status.head_hash) {
      setStatus({ ...status, height: head.index, head_hash: head.hash });
    }
  }, [blocks, status, setStatus]);

  const activeRobots = useMemo(
    () => robots.filter((r) => r.status === "active"),
    [robots]
  );

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <section className="rounded-xl ring-1 ring-ledger-500/30 bg-gradient-to-br from-ledger-900/40 via-slate-900/40 to-slate-950 p-6 chain-grid">
          <h1 className="text-2xl font-semibold text-slate-100 tracking-tight">
            Fleet identity & ledger overview
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Every commissioning, transfer, and signed command is recorded on
            Veriroot's tamper-evident chain.
          </p>

          <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard
              label="Chain height"
              value={status ? `#${status.height}` : "—"}
              hint={status ? `head ${shortHash(status.head_hash)}` : ""}
              icon={<Database className="h-3.5 w-3.5" />}
              tone="ledger"
            />
            <StatCard
              label="Robots active"
              value={activeRobots.length}
              hint={`${robots.length} total registered`}
              icon={<Cpu className="h-3.5 w-3.5" />}
              tone="signal"
            />
            <StatCard
              label="Issuer"
              value={status ? status.issuer_name : "—"}
              hint={status ? shortHash(status.issuer_did, 10, 6) : ""}
              icon={<ShieldCheck className="h-3.5 w-3.5" />}
            />
            <StatCard
              label="Events captured"
              value={blocks.length === 0 ? "—" : blocks.length}
              hint="last broadcast window"
              icon={<Sigma className="h-3.5 w-3.5" />}
            />
          </div>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-200">
                Robot fleet
              </h2>
              <span className="text-[11px] text-slate-500">
                Tap any card to inspect its certificate & history.
              </span>
            </div>
            <FleetGrid robots={robots} />
          </div>

          <BlockTicker blocks={blocks} />
        </section>
      </main>
    </div>
  );
}
