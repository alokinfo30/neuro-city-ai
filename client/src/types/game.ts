export type NpcId = "raju" | "maya" | "kabir";

export interface NpcProfile {
  id: NpcId;
  name: string;
  age: number;
  role: string;
  locationId: string;
  locationName: string;
  accentColor: string;
  personality: string;
  background: string;
  behaviorRules: string[];
  starterGreeting: string;
  trust: number;
  relationship: string;
  interactions: number;
  mood: string;
  moodReason: string | null;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: "player" | "npc";
  content: string;
  moodAtTime: string | null;
  createdAt: string;
}

export interface NpcMemory {
  id: string;
  npcId: string;
  memoryType: string;
  content: string;
  importance: number;
  createdAt: string;
}

export interface MissionItem {
  id: string;
  npcId: string;
  title: string;
  description: string;
  minTrust: number;
  rewardTrust: number;
  status: "locked" | "available" | "completed";
  currentTrust: number;
  npc: {
    id: string;
    name: string;
    locationName: string;
  };
}

export interface CityEvent {
  id: string;
  npcId: string | null;
  actionType: string;
  description: string;
  trustDelta: number;
  createdAt: string;
  npc: {
    id: string;
    name: string;
    locationName: string;
  } | null;
}

export interface HealthStatus {
  status: string;
  database: string;
  geminiConfigured: boolean;
  geminiModel: string;
}
