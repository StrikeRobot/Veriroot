import { create } from "zustand";

import type { Block, ChainStatus, Robot } from "@/types/chain";

interface VerirootState {
  status: ChainStatus | null;
  robots: Robot[];
  blocks: Block[];
  selectedDid: string | null;
  wsConnected: boolean;
  setStatus: (status: ChainStatus) => void;
  setRobots: (robots: Robot[]) => void;
  upsertRobot: (robot: Robot) => void;
  setBlocks: (blocks: Block[]) => void;
  prependBlock: (block: Block) => void;
  setSelectedDid: (did: string | null) => void;
  setWsConnected: (v: boolean) => void;
}

const MAX_BLOCKS = 80;

export const useVerirootStore = create<VerirootState>((set) => ({
  status: null,
  robots: [],
  blocks: [],
  selectedDid: null,
  wsConnected: false,

  setStatus: (status) => set({ status }),

  setRobots: (robots) => set({ robots }),

  upsertRobot: (robot) =>
    set((s) => {
      const idx = s.robots.findIndex((r) => r.did === robot.did);
      if (idx === -1) return { robots: [...s.robots, robot] };
      const copy = s.robots.slice();
      copy[idx] = robot;
      return { robots: copy };
    }),

  setBlocks: (blocks) => set({ blocks: blocks.slice(0, MAX_BLOCKS) }),

  prependBlock: (block) =>
    set((s) => {
      if (s.blocks.some((b) => b.index === block.index)) return {};
      return { blocks: [block, ...s.blocks].slice(0, MAX_BLOCKS) };
    }),

  setSelectedDid: (did) => set({ selectedDid: did }),

  setWsConnected: (wsConnected) => set({ wsConnected }),
}));
