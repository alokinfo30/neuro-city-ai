export function clampTrust(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getRelationshipTier(trust: number): string {
  if (trust <= 30) return "stranger";
  if (trust <= 70) return "acquaintance";
  return "friend";
}

export const ACTION_RULES: Record<
  string,
  { trustDelta: number; mood: string; label: string }
> = {
  help: {
    trustDelta: 10,
    mood: "happy",
    label: "Helped NPC with a district task",
  },
  keep_promise: {
    trustDelta: 15,
    mood: "happy",
    label: "Kept a promise",
  },
  insult: {
    trustDelta: -10,
    mood: "angry",
    label: "Insulted NPC",
  },
  break_promise: {
    trustDelta: -20,
    mood: "suspicious",
    label: "Broke a promise",
  },
};
