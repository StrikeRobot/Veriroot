"use client";

import { AnimatePresence } from "framer-motion";

import { BlockRow } from "./BlockRow";
import type { Block } from "@/types/chain";

export function BlockTicker({ blocks }: { blocks: Block[] }) {
  return (
    <div className="rounded-lg ring-1 ring-slate-800 bg-slate-950/40 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800">
        <h2 className="text-sm font-semibold text-slate-200">
          Live block stream
        </h2>
        <span className="text-[11px] text-slate-500">
          last {blocks.length}
        </span>
      </div>
      <div className="p-2 max-h-[28rem] overflow-y-auto flex flex-col gap-1.5">
        <AnimatePresence initial={false}>
          {blocks.length === 0 ? (
            <div className="text-center text-xs text-slate-500 py-6">
              Waiting for blocks…
            </div>
          ) : (
            blocks.map((b, i) => (
              <BlockRow key={b.index} block={b} highlight={i === 0} />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
