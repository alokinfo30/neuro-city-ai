import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import {
  ACTION_RULES,
  clampTrust,
  getRelationshipTier,
} from "../lib/relationship.js";

export const cityRouter = Router();

async function ensurePlayerExists(playerId: string) {
  await prisma.player.upsert({
    where: { id: playerId },
    update: {},
    create: { id: playerId, name: "Alex", role: "Street Runner" },
  });
}

const actionSchema = z.object({
  playerId: z.string().min(1).default(env.defaultPlayerId),
  npcId: z.string().min(1),
  actionType: z.enum(["help", "keep_promise", "insult", "break_promise"]),
  summary: z.string().trim().max(240).optional(),
});

cityRouter.get("/relationships", async (req, res) => {
  const playerId =
    typeof req.query.playerId === "string"
      ? req.query.playerId
      : env.defaultPlayerId;

  const relationships = await prisma.npcRelationship.findMany({
    where: { playerId },
    include: {
      npc: {
        select: {
          id: true,
          name: true,
          role: true,
          locationName: true,
          accentColor: true,
        },
      },
    },
    orderBy: { trust: "desc" },
  });

  res.json({ relationships });
});

cityRouter.get("/missions", async (req, res) => {
  const playerId =
    typeof req.query.playerId === "string"
      ? req.query.playerId
      : env.defaultPlayerId;

  const [missions, relationships] = await Promise.all([
    prisma.mission.findMany({
      include: {
        npc: { select: { id: true, name: true, locationName: true } },
      },
      orderBy: { minTrust: "asc" },
    }),
    prisma.npcRelationship.findMany({
      where: { playerId },
    }),
  ]);

  const trustByNpc = new Map(relationships.map((r) => [r.npcId, r.trust]));

  const hydrated = missions.map((mission) => {
    const currentTrust = trustByNpc.get(mission.npcId) ?? 0;
    const effectiveStatus =
      mission.status === "completed"
        ? "completed"
        : currentTrust >= mission.minTrust
          ? "available"
          : "locked";
    return {
      ...mission,
      status: effectiveStatus,
      currentTrust,
    };
  });

  res.json({ missions: hydrated });
});

cityRouter.post("/actions", async (req, res) => {
  const parsed = actionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid action payload",
      details: parsed.error.flatten(),
    });
    return;
  }

  const { playerId, npcId, actionType, summary } = parsed.data;
  const rule = ACTION_RULES[actionType];

  const npc = await prisma.npc.findUnique({ where: { id: npcId } });
  if (!npc) {
    res.status(404).json({ error: `NPC '${npcId}' not found.` });
    return;
  }

  await ensurePlayerExists(playerId);

  const existingRel = await prisma.npcRelationship.upsert({
    where: { playerId_npcId: { playerId, npcId } },
    update: {},
    create: {
      playerId,
      npcId,
      trust: npc.defaultTrust,
      relationshipTier: getRelationshipTier(npc.defaultTrust),
    },
  });

  const nextTrust = clampTrust(existingRel.trust + rule.trustDelta);
  const nextTier = getRelationshipTier(nextTrust);
  const eventDescription = summary || `${rule.label} (${npc.name})`;

  const [relationship, mood, event, memory] = await prisma.$transaction([
    prisma.npcRelationship.update({
      where: { id: existingRel.id },
      data: {
        trust: nextTrust,
        relationshipTier: nextTier,
      },
    }),
    prisma.npcMood.upsert({
      where: { playerId_npcId: { playerId, npcId } },
      update: { mood: rule.mood, reason: eventDescription },
      create: { playerId, npcId, mood: rule.mood, reason: eventDescription },
    }),
    prisma.playerEvent.create({
      data: {
        playerId,
        npcId,
        actionType,
        description: eventDescription,
        trustDelta: rule.trustDelta,
      },
    }),
    prisma.npcMemory.create({
      data: {
        playerId,
        npcId,
        memoryType: "episodic",
        content: eventDescription,
        importance: Math.abs(rule.trustDelta) >= 15 ? 9 : 7,
      },
    }),
  ]);

  res.json({
    npcId,
    trust: relationship.trust,
    relationship: relationship.relationshipTier,
    mood: mood.mood,
    event,
    memory,
  });
});

cityRouter.post("/missions/:id/complete", async (req, res) => {
  const playerId =
    typeof req.body?.playerId === "string"
      ? req.body.playerId
      : env.defaultPlayerId;

  const mission = await prisma.mission.findUnique({
    where: { id: req.params.id },
    include: { npc: true },
  });

  if (!mission) {
    res.status(404).json({ error: "Mission not found." });
    return;
  }

  if (mission.status === "completed") {
    res.status(409).json({ error: "Mission already completed." });
    return;
  }

  await ensurePlayerExists(playerId);

  const existingRel = await prisma.npcRelationship.upsert({
    where: { playerId_npcId: { playerId, npcId: mission.npcId } },
    update: {},
    create: {
      playerId,
      npcId: mission.npcId,
      trust: mission.npc.defaultTrust,
      relationshipTier: getRelationshipTier(mission.npc.defaultTrust),
    },
  });

  if (existingRel.trust < mission.minTrust) {
    res.status(403).json({
      error: `Requires trust ${mission.minTrust}+ with ${mission.npc.name}.`,
    });
    return;
  }

  const nextTrust = clampTrust(existingRel.trust + mission.rewardTrust);
  const nextTier = getRelationshipTier(nextTrust);
  const description = `Completed mission "${mission.title}" for ${mission.npc.name}`;

  const [updatedMission, relationship, mood, event, memory] =
    await prisma.$transaction([
      prisma.mission.update({
        where: { id: mission.id },
        data: { status: "completed" },
      }),
      prisma.npcRelationship.update({
        where: { id: existingRel.id },
        data: {
          trust: nextTrust,
          relationshipTier: nextTier,
        },
      }),
      prisma.npcMood.upsert({
        where: { playerId_npcId: { playerId, npcId: mission.npcId } },
        update: { mood: "happy", reason: description },
        create: {
          playerId,
          npcId: mission.npcId,
          mood: "happy",
          reason: description,
        },
      }),
      prisma.playerEvent.create({
        data: {
          playerId,
          npcId: mission.npcId,
          actionType: "mission_completed",
          description,
          trustDelta: mission.rewardTrust,
        },
      }),
      prisma.npcMemory.create({
        data: {
          playerId,
          npcId: mission.npcId,
          memoryType: "episodic",
          content: description,
          importance: 9,
        },
      }),
    ]);

  res.json({
    mission: updatedMission,
    npcId: mission.npcId,
    trust: relationship.trust,
    relationship: relationship.relationshipTier,
    mood: mood.mood,
    event,
    memory,
  });
});

cityRouter.post("/city/reset", async (req, res) => {
  const playerId =
    typeof req.body?.playerId === "string"
      ? req.body.playerId
      : env.defaultPlayerId;

  const npcs = await prisma.npc.findMany();

  await prisma.$transaction(async (tx) => {
    await tx.player.upsert({
      where: { id: playerId },
      update: {},
      create: { id: playerId, name: "Alex", role: "Street Runner" },
    });

    await tx.conversation.deleteMany({ where: { playerId } });
    await tx.npcMemory.deleteMany({ where: { playerId } });
    await tx.playerEvent.deleteMany({ where: { playerId } });

    for (const npc of npcs) {
      await tx.npcRelationship.upsert({
        where: { playerId_npcId: { playerId, npcId: npc.id } },
        update: {
          trust: npc.defaultTrust,
          relationshipTier: getRelationshipTier(npc.defaultTrust),
          interactions: 0,
        },
        create: {
          playerId,
          npcId: npc.id,
          trust: npc.defaultTrust,
          relationshipTier: getRelationshipTier(npc.defaultTrust),
          interactions: 0,
        },
      });

      await tx.npcMood.upsert({
        where: { playerId_npcId: { playerId, npcId: npc.id } },
        update: {
          mood: npc.defaultMood,
          reason: "Session reset baseline",
        },
        create: {
          playerId,
          npcId: npc.id,
          mood: npc.defaultMood,
          reason: "Session reset baseline",
        },
      });

      const conversation = await tx.conversation.create({
        data: { playerId, npcId: npc.id },
      });

      await tx.message.create({
        data: {
          conversationId: conversation.id,
          sender: "npc",
          content: npc.starterGreeting,
          moodAtTime: npc.defaultMood,
        },
      });
    }

    const missions = await tx.mission.findMany();
    for (const mission of missions) {
      const npc = npcs.find((n) => n.id === mission.npcId);
      const baseTrust = npc?.defaultTrust ?? 0;
      await tx.mission.update({
        where: { id: mission.id },
        data: { status: baseTrust >= mission.minTrust ? "available" : "locked" },
      });
    }

    await tx.playerEvent.create({
      data: {
        playerId,
        actionType: "city_arrival",
        description:
          "Entered Neuro City. Three districts are active: Auto Garage, Tech Hub, and Night Lounge.",
        trustDelta: 0,
      },
    });
  });

  res.json({ status: "reset", playerId });
});

cityRouter.get("/city/events", async (req, res) => {
  const playerId =
    typeof req.query.playerId === "string"
      ? req.query.playerId
      : env.defaultPlayerId;

  const events = await prisma.playerEvent.findMany({
    where: { playerId },
    include: {
      npc: { select: { id: true, name: true, locationName: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  res.json({ events });
});
