import type { Block, WsMessage } from "@/types/chain";

const WS_BASE =
  process.env.NEXT_PUBLIC_WS_BASE ?? "ws://localhost:8000";

export interface BlockStreamCallbacks {
  onSnapshot: (blocks: Block[]) => void;
  onBlock: (block: Block) => void;
  onOpen?: () => void;
  onClose?: () => void;
}

export function openBlockStream(callbacks: BlockStreamCallbacks): {
  close: () => void;
} {
  let stopped = false;
  let ws: WebSocket | null = null;
  let retry = 0;

  const connect = () => {
    if (stopped) return;
    ws = new WebSocket(`${WS_BASE}/ws/blocks`);

    ws.onopen = () => {
      retry = 0;
      callbacks.onOpen?.();
    };

    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data) as WsMessage;
        if (data.type === "snapshot") {
          callbacks.onSnapshot(data.blocks);
        } else if (data.type === "block") {
          callbacks.onBlock(data.block);
        }
      } catch {
        // ignore malformed frames
      }
    };

    ws.onclose = () => {
      callbacks.onClose?.();
      if (stopped) return;
      retry = Math.min(retry + 1, 6);
      const delay = Math.min(1000 * 2 ** retry, 15000);
      setTimeout(connect, delay);
    };

    ws.onerror = () => {
      ws?.close();
    };
  };

  connect();

  return {
    close: () => {
      stopped = true;
      ws?.close();
    },
  };
}
