"use client";

import { RobotCard } from "./RobotCard";
import type { Robot } from "@/types/chain";

export function FleetGrid({ robots }: { robots: Robot[] }) {
  if (robots.length === 0) {
    return (
      <div className="rounded-lg ring-1 ring-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-500">
        No robots registered yet.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
      {robots.map((r) => (
        <RobotCard key={r.did} robot={r} />
      ))}
    </div>
  );
}
