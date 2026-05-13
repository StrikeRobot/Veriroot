export function shortHash(hash: string, head = 6, tail = 4): string {
  if (!hash) return "—";
  if (hash.length <= head + tail + 1) return hash;
  return `${hash.slice(0, head)}…${hash.slice(-tail)}`;
}

export function shortDid(did: string): string {
  if (!did) return "—";
  const parts = did.split(":");
  const id = parts[parts.length - 1];
  return `${parts.slice(0, -1).join(":")}:${id.slice(0, 8)}`;
}

export function formatTime(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function timeAgo(iso: string): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const diff = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (diff < 5) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function eventLabel(eventType: string): string {
  return eventType
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function eventTone(eventType: string): string {
  switch (eventType) {
    case "genesis":
      return "bg-amber-500/20 text-amber-300 border-amber-500/30";
    case "certificate_issued":
      return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
    case "ownership_transfer":
      return "bg-sky-500/20 text-sky-300 border-sky-500/30";
    case "decommissioned":
      return "bg-rose-500/20 text-rose-300 border-rose-500/30";
    case "command":
      return "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
    default:
      return "bg-slate-500/20 text-slate-300 border-slate-500/30";
  }
}
