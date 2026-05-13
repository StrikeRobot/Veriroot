import type {
  Block,
  Certificate,
  ChainStatus,
  Robot,
  SignedEnvelope,
  VerifyResult,
} from "@/types/chain";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function getChainStatus(): Promise<ChainStatus> {
  return request<ChainStatus>("/chain/status");
}

export async function getBlocks(opts?: {
  limit?: number;
  offset?: number;
  eventType?: string;
}): Promise<Block[]> {
  const params = new URLSearchParams();
  if (opts?.limit !== undefined) params.set("limit", String(opts.limit));
  if (opts?.offset !== undefined) params.set("offset", String(opts.offset));
  if (opts?.eventType) params.set("event_type", opts.eventType);
  const q = params.toString();
  return request<Block[]>(`/chain/${q ? `?${q}` : ""}`);
}

export async function getBlock(index: number): Promise<Block> {
  return request<Block>(`/chain/${index}`);
}

export async function verifyChain(): Promise<VerifyResult> {
  return request<VerifyResult>("/chain/verify/all");
}

export async function getRobots(): Promise<Robot[]> {
  return request<Robot[]>("/robots/");
}

export async function getRobot(did: string): Promise<Robot> {
  return request<Robot>(`/robots/${encodeURIComponent(did)}`);
}

export async function getRobotHistory(did: string): Promise<Block[]> {
  return request<Block[]>(`/robots/${encodeURIComponent(did)}/history`);
}

export async function getCertificate(did: string): Promise<Certificate> {
  return request<Certificate>(`/robots/${encodeURIComponent(did)}/certificate`);
}

export async function registerRobot(payload: {
  name: string;
  owner?: string;
}): Promise<Robot> {
  return request<Robot>("/robots/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function transferRobot(did: string, newOwner: string): Promise<Robot> {
  return request<Robot>(`/robots/${encodeURIComponent(did)}/transfer`, {
    method: "POST",
    body: JSON.stringify({ new_owner: newOwner }),
  });
}

export async function decommissionRobot(did: string): Promise<Robot> {
  return request<Robot>(`/robots/${encodeURIComponent(did)}/decommission`, {
    method: "POST",
  });
}

export async function signCommand(payload: {
  robot_did: string;
  command: string;
  args?: Record<string, unknown>;
}): Promise<SignedEnvelope> {
  return request<SignedEnvelope>("/identity/commands/sign", {
    method: "POST",
    body: JSON.stringify({ args: {}, ...payload }),
  });
}

export async function dispatchCommand(payload: {
  robot_did: string;
  command: string;
  args?: Record<string, unknown>;
}): Promise<{ block: Block; signer_did: string }> {
  return request<{ block: Block; signer_did: string }>(
    "/identity/commands/dispatch",
    {
      method: "POST",
      body: JSON.stringify({ args: {}, ...payload }),
    }
  );
}
