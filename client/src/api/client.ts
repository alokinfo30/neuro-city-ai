import type {
  ChatMessage,
  CityEvent,
  HealthStatus,
  MissionItem,
  NpcMemory,
  NpcProfile,
} from "../types/game";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const PLAYER_ID = "player_001";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  getHealth: () => requestJson<HealthStatus>("/api/health"),

  getNpcs: () =>
    requestJson<{ npcs: NpcProfile[] }>(
      `/api/npcs?playerId=${encodeURIComponent(PLAYER_ID)}`
    ),

  getChatHistory: (npcId: string) =>
    requestJson<{ npcId: string; messages: ChatMessage[] }>(
      `/api/chat/${encodeURIComponent(npcId)}/history?playerId=${encodeURIComponent(PLAYER_ID)}`
    ),

  sendMessage: (npcId: string, message: string) =>
    requestJson<{
      npcId: string;
      reply: string;
      mood: string;
      trust: number;
      relationship: string;
      trustDelta?: number;
      extractedMemory?: NpcMemory | null;
      mode: "gemini" | "offline-fallback";
      messages: ChatMessage[];
    }>(`/api/chat/${encodeURIComponent(npcId)}`, {
      method: "POST",
      body: JSON.stringify({ playerId: PLAYER_ID, message }),
    }),

  getMemories: (npcId: string) =>
    requestJson<{ npcId: string; memories: NpcMemory[] }>(
      `/api/npcs/${encodeURIComponent(npcId)}/memories?playerId=${encodeURIComponent(PLAYER_ID)}`
    ),

  getMissions: () =>
    requestJson<{ missions: MissionItem[] }>(
      `/api/missions?playerId=${encodeURIComponent(PLAYER_ID)}`
    ),

  completeMission: (missionId: string) =>
    requestJson<{
      npcId: string;
      trust: number;
      relationship: string;
      mood: string;
    }>(`/api/missions/${encodeURIComponent(missionId)}/complete`, {
      method: "POST",
      body: JSON.stringify({ playerId: PLAYER_ID }),
    }),

  getCityEvents: () =>
    requestJson<{ events: CityEvent[] }>(
      `/api/city/events?playerId=${encodeURIComponent(PLAYER_ID)}`
    ),

  resetCity: () =>
    requestJson<{ status: string; playerId: string }>("/api/city/reset", {
      method: "POST",
      body: JSON.stringify({ playerId: PLAYER_ID }),
    }),

  triggerAction: (
    npcId: string,
    actionType: "help" | "keep_promise" | "insult" | "break_promise",
    summary?: string
  ) =>
    requestJson<{
      npcId: string;
      trust: number;
      relationship: string;
      mood: string;
    }>("/api/actions", {
      method: "POST",
      body: JSON.stringify({
        playerId: PLAYER_ID,
        npcId,
        actionType,
        summary,
      }),
    }),
};
