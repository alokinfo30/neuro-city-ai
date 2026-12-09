import { Router } from "express";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";

export const npcsRouter = Router();

function formatNpcRecord(
  npc: {
    id: string;
    name: string;
    age: number;
    role: string;
    locationId: string;
    locationName: string;
    accentColor: string;
    personality: string;
    background: string;
    behaviorRules: string;
    defaultMood: string;
    defaultTrust: number;
    starterGreeting: string;
    relationships: Array<{
      trust: number;
      relationshipTier: string;
      interactions: number;
    }>;
    moods: Array<{ mood: string; reason: string | null }>;
  }
) {
  const rel = npc.relationships[0];
  const moodRecord = npc.moods[0];
  let parsedRules: string[] = [];
  try {
    parsedRules = JSON.parse(npc.behaviorRules) as string[];
  } catch {
    parsedRules = [];
  }

  return {
    id: npc.id,
    name: npc.name,
    age: npc.age,
    role: npc.role,
    locationId: npc.locationId,
    locationName: npc.locationName,
    accentColor: npc.accentColor,
    personality: npc.personality,
    background: npc.background,
    behaviorRules: parsedRules,
    starterGreeting: npc.starterGreeting,
    trust: rel?.trust ?? npc.defaultTrust,
    relationship: rel?.relationshipTier ?? "stranger",
    interactions: rel?.interactions ?? 0,
    mood: moodRecord?.mood ?? npc.defaultMood,
    moodReason: moodRecord?.reason ?? null,
  };
}

npcsRouter.get("/", async (req, res) => {
  const playerId =
    typeof req.query.playerId === "string"
      ? req.query.playerId
      : env.defaultPlayerId;

  const npcs = await prisma.npc.findMany({
    orderBy: { id: "asc" },
    include: {
      relationships: { where: { playerId } },
      moods: { where: { playerId } },
    },
  });

  res.json({ npcs: npcs.map(formatNpcRecord) });
});

npcsRouter.get("/:id", async (req, res) => {
  const playerId =
    typeof req.query.playerId === "string"
      ? req.query.playerId
      : env.defaultPlayerId;

  const npc = await prisma.npc.findUnique({
    where: { id: req.params.id },
    include: {
      relationships: { where: { playerId } },
      moods: { where: { playerId } },
    },
  });

  if (!npc) {
    res.status(404).json({ error: `NPC '${req.params.id}' not found.` });
    return;
  }

  res.json({ npc: formatNpcRecord(npc) });
});

npcsRouter.get("/:id/memories", async (req, res) => {
  const playerId =
    typeof req.query.playerId === "string"
      ? req.query.playerId
      : env.defaultPlayerId;

  const memories = await prisma.npcMemory.findMany({
    where: { npcId: req.params.id, playerId },
    orderBy: [{ importance: "desc" }, { createdAt: "desc" }],
    take: 25,
  });

  res.json({ npcId: req.params.id, memories });
});
