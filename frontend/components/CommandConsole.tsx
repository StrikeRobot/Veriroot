"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles } from "lucide-react";

import { dispatchCommand } from "@/lib/api";
import { shortHash } from "@/lib/format";
import type { Robot } from "@/types/chain";

const COMMAND_PRESETS = [
  "patrol_start",
  "patrol_stop",
  "return_to_dock",
  "report_status",
  "firmware_attest",
];

export function CommandConsole({ robot }: { robot: Robot }) {
  const [command, setCommand] = useState(COMMAND_PRESETS[0]);
  const [busy, setBusy] = useState(false);
  const [lastBlock, setLastBlock] = useState<{
    index: number;
    hash: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (busy || !command.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const { block } = await dispatchCommand({
        robot_did: robot.did,
        command: command.trim(),
        args: {},
      });
      setLastBlock({ index: block.index, hash: block.hash });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-lg ring-1 ring-slate-800 bg-slate-950/40 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="h-4 w-4 text-signal-400" />
        <h3 className="text-sm font-semibold text-slate-200">
          Signed command console
        </h3>
      </div>
      <p className="text-[11px] text-slate-500 mb-3">
        Dispatched commands are signed by the root authority and recorded as a
        new block on the ledger.
      </p>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {COMMAND_PRESETS.map((c) => (
          <button
            key={c}
            onClick={() => setCommand(c)}
            className={`text-[11px] px-2 py-1 rounded ring-1 transition ${
              command === c
                ? "ring-signal-500/60 bg-signal-500/15 text-signal-400"
                : "ring-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="patrol_start"
          className="flex-1 hash-mono text-sm bg-slate-900/60 ring-1 ring-slate-800 rounded px-3 py-2 outline-none focus:ring-ledger-500/60 text-slate-100"
        />
        <button
          onClick={submit}
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-ledger-600 hover:bg-ledger-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-medium transition"
        >
          <Send className="h-3.5 w-3.5" />
          {busy ? "signing…" : "Dispatch"}
        </button>
      </div>

      {error && (
        <p className="mt-3 text-[11px] text-rose-300">{error}</p>
      )}

      {lastBlock && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-[11px] text-emerald-300 hash-mono"
        >
          ✓ Block #{lastBlock.index} appended · {shortHash(lastBlock.hash, 10, 6)}
        </motion.div>
      )}
    </div>
  );
}
