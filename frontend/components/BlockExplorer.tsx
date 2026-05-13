"use client";

import { useMemo, useState } from "react";

import { BlockRow } from "./BlockRow";
import { eventLabel } from "@/lib/format";
import type { Block } from "@/types/chain";

const FILTERS = [
  "all",
  "genesis",
  "certificate_issued",
  "ownership_transfer",
  "decommissioned",
  "command",
];

export function BlockExplorer({ blocks }: { blocks: Block[] }) {
  const [filter, setFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Block | null>(null);

  const filtered = useMemo(() => {
    if (filter === "all") return blocks;
    return blocks.filter((b) => b.event_type === filter);
  }, [blocks, filter]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 rounded-lg ring-1 ring-slate-800 bg-slate-950/40 overflow-hidden">
        <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-800 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-[11px] px-2 py-1 rounded ring-1 transition whitespace-nowrap ${
                filter === f
                  ? "ring-ledger-500/60 bg-ledger-500/15 text-ledger-200"
                  : "ring-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {f === "all" ? "All" : eventLabel(f)}
            </button>
          ))}
        </div>
        <div className="p-2 max-h-[36rem] overflow-y-auto flex flex-col gap-1.5">
          {filtered.length === 0 ? (
            <div className="text-center text-xs text-slate-500 py-8">
              No blocks match that filter.
            </div>
          ) : (
            filtered.map((b) => (
              <BlockRow
                key={b.index}
                block={b}
                onClick={() => setSelected(b)}
              />
            ))
          )}
        </div>
      </div>

      <div className="rounded-lg ring-1 ring-slate-800 bg-slate-950/40 p-4">
        <h3 className="text-sm font-semibold text-slate-200 mb-2">
          {selected ? `Block #${selected.index}` : "Block detail"}
        </h3>
        {!selected ? (
          <p className="text-xs text-slate-500">
            Pick a block on the left to inspect its payload, signature, and
            hash linkage.
          </p>
        ) : (
          <dl className="text-[12px] space-y-2">
            <Row label="Event">{eventLabel(selected.event_type)}</Row>
            <Row label="Timestamp">{selected.timestamp}</Row>
            <Row label="Actor" mono>
              {selected.actor_did}
            </Row>
            <Row label="Prev hash" mono>
              {selected.prev_hash}
            </Row>
            <Row label="Hash" mono>
              {selected.hash}
            </Row>
            <Row label="Signature" mono>
              {selected.signature}
            </Row>
            <div>
              <dt className="text-slate-500 mb-1">Payload</dt>
              <pre className="hash-mono text-[11px] text-slate-300 bg-slate-900/60 ring-1 ring-slate-800 rounded p-2 overflow-x-auto">
                {JSON.stringify(selected.payload, null, 2)}
              </pre>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}

function Row({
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
      <dt className="text-slate-500 text-[10px] uppercase tracking-wider">
        {label}
      </dt>
      <dd
        className={`text-slate-200 break-all ${
          mono ? "hash-mono text-[11px]" : ""
        }`}
      >
        {children}
      </dd>
    </div>
  );
}
