"use client";

import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

import {
  eventLabel,
  eventTone,
  formatTime,
  shortDid,
  shortHash,
  timeAgo,
} from "@/lib/format";
import type { Block } from "@/types/chain";
import { SignatureBadge } from "./SignatureBadge";

interface BlockRowProps {
  block: Block;
  highlight?: boolean;
  compact?: boolean;
  onClick?: () => void;
}

export function BlockRow({ block, highlight, compact, onClick }: BlockRowProps) {
  const subject =
    typeof block.payload?.subject_did === "string"
      ? (block.payload.subject_did as string)
      : null;

  return (
    <motion.div
      layout
      initial={highlight ? { opacity: 0, y: -8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      onClick={onClick}
      className={`group rounded-md ring-1 ring-slate-800 bg-slate-900/40 hover:bg-slate-900/70 transition ${
        onClick ? "cursor-pointer" : ""
      } ${highlight ? "glow-ledger" : ""}`}
    >
      <div
        className={`flex items-center gap-3 px-3 ${
          compact ? "py-1.5" : "py-2.5"
        }`}
      >
        <div className="hash-mono text-[11px] text-slate-500 w-12 tabular-nums">
          #{block.index}
        </div>
        <span
          className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ring-1 ${eventTone(
            block.event_type
          )}`}
        >
          {eventLabel(block.event_type)}
        </span>
        <div className="hash-mono text-[11px] text-slate-400 truncate">
          {shortHash(block.hash, 8, 6)}
        </div>
        {subject && (
          <div className="hidden md:block hash-mono text-[11px] text-slate-500 truncate">
            → {shortDid(subject)}
          </div>
        )}
        <div className="ml-auto flex items-center gap-3">
          <SignatureBadge signature={block.signature} />
          <span
            className="text-[10px] text-slate-500"
            title={formatTime(block.timestamp)}
          >
            {timeAgo(block.timestamp)}
          </span>
          {onClick && (
            <ChevronRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-300 transition" />
          )}
        </div>
      </div>
    </motion.div>
  );
}
