export interface Robot {
  id: number;
  did: string;
  name: string;
  public_key: string;
  owner: string;
  status: "active" | "decommissioned" | string;
  created_at: string;
}

export interface BlockPayload {
  type: string;
  [key: string]: unknown;
}

export interface Block {
  index: number;
  timestamp: string;
  prev_hash: string;
  payload: BlockPayload;
  signature: string;
  actor_did: string;
  event_type: string;
  hash: string;
}

export interface ChainStatus {
  chain_name: string;
  issuer_did: string;
  issuer_name: string;
  height: number;
  head_hash: string;
  healthy: boolean;
}

export interface Certificate {
  subject_did: string;
  issuer_did: string;
  issued_at: string;
  document: Record<string, unknown>;
  signature: string;
}

export interface VerifyResult {
  valid: boolean;
  height: number;
  head_hash: string;
  issues: string[];
}

export interface SignedEnvelope {
  payload: Record<string, unknown>;
  signature: string;
  signer_did: string;
}

export type WsMessage =
  | { type: "snapshot"; blocks: Block[] }
  | { type: "block"; block: Block }
  | { type: "ping" };
