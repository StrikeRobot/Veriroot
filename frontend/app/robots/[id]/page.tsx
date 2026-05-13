"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { CommandConsole } from "@/components/CommandConsole";
import { EventTimeline } from "@/components/EventTimeline";
import { Header } from "@/components/Header";
import { IdentityCard } from "@/components/IdentityCard";
import {
  getCertificate,
  getRobot,
  getRobotHistory,
} from "@/lib/api";
import { openBlockStream } from "@/lib/ws";
import { useVerirootStore } from "@/lib/store";
import type { Block, Certificate, Robot } from "@/types/chain";

export default function RobotDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const setWsConnected = useVerirootStore((s) => s.setWsConnected);
  const [robot, setRobot] = useState<Robot | null>(null);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [history, setHistory] = useState<Block[]>([]);
  const [error, setError] = useState<string | null>(null);

  const did = decodeURIComponent(params.id);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await getRobot(did);
        if (cancelled) return;
        setRobot(r);
        const [cert, hist] = await Promise.all([
          getCertificate(did).catch(() => null),
          getRobotHistory(did),
        ]);
        if (cancelled) return;
        setCertificate(cert);
        setHistory(hist);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [did]);

  useEffect(() => {
    const stream = openBlockStream({
      onSnapshot: () => undefined,
      onBlock: (b) => {
        if (
          b.actor_did === did ||
          (b.payload as { subject_did?: string })?.subject_did === did
        ) {
          setHistory((prev) =>
            prev.some((x) => x.index === b.index) ? prev : [...prev, b]
          );
        }
      },
      onOpen: () => setWsConnected(true),
      onClose: () => setWsConnected(false),
    });
    return () => stream.close();
  }, [did, setWsConnected]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to fleet
        </Link>

        {error && (
          <div className="rounded-md ring-1 ring-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {!robot ? (
          <div className="rounded-lg ring-1 ring-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-500">
            Loading…
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <IdentityCard robot={robot} certificate={certificate} />
              <EventTimeline blocks={history} />
            </div>
            <div className="space-y-6">
              <CommandConsole robot={robot} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
