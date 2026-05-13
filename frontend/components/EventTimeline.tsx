"use client";

import { BlockRow } from "./BlockRow";
import type { Block } from "@/types/chain";

export function EventTimeline({ blocks }: { blocks: Block[] }) {
  return (
    <div className="rounded-lg ring-1 ring-slate-800 bg-slate-950/40 overflow-hidden">
      <div className="px-4 py-2 border-b border-slate-800">
        <h3 className="text-sm font-semibold text-slate-200">
          Event timeline
        </h3>
        <p className="text-[11px] text-slate-500">
          Every block referencing this robot, in chain order.
        </p>
      </div>
      <div className="p-2 flex flex-col gap-1.5 max-h-[28rem] overflow-y-auto">
        {blocks.length === 0 ? (
          <div className="text-center text-xs text-slate-500 py-6">
            No events yet.
          </div>
        ) : (
          blocks.map((b) => <BlockRow key={b.index} block={b} compact />)
        )}
      </div>
    </div>
  );
}
