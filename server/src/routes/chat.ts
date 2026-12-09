import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { clampTrust, getRelationshipTier } from "../lib/relationship.js";
import { generateNpcReply } from "../services/gemini.js";
import { analyzeConversationTurn } from "../services/memoryEngine.js";

export const chatRouter = Router();

const chatBodySchema = z.object({
  playerId: z.string().min(1).default(env.defaultPlayerId),
  message: z.string().trim().min(1, "Message cannot be empty").max(1000),
});

chatRouter.get("/:npcId/history", async (req, res) => {
  const playerId =
    typeof req.query.playerId === "string"
      ? req.query.playerId
      : env.defaultPlayerId;

  const conversation = await prisma.conversation.findUnique({
    where: {
      playerId_npcId: {
        playerId,
        npcId: req.params.npcId,
      },
    },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
        take: 50,
      },
    },
  });

  res.json({
    npcId: req.params.npcId,
    conversationId: conversation?.id ?? null,
    messages: conversation?.messages ?? [],
  });
});

chatRouter.post("/:npcId", async (req, res) => {
  const parsed = chatBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid chat request",
      details: parsed.error.flatten(),
    });
    return;
  }

  const { playerId, message } = parsed.data;
  const { npcId } = req.params;

  const npc = await prisma.npc.findUnique({
    where: { id: npcId },
  });

  if (!npc) {
    res.status(404).json({ error: `NPC '${npcId}' not found.` });
    return;
  }

  // Ensure player exists for guest sessions
  await prisma.player.upsert({
    where: { id: playerId },
    update: {},
    create: { id: playerId, name: "Alex", role: "Street Runner" },
  });

  const conversation = await prisma.conversation.upsert({
    where: { playerId_npcId: { playerId, npcId } },
    update: {},
    create: { playerId, npcId },
  });

  const relationship = await prisma.npcRelationship.upsert({
    where: { playerId_npcId: { playerId, npcId } },
    update: {},
    create: {
      playerId,
      npcId,
      trust: npc.defaultTrust,
      relationshipTier: getRelationshipTier(npc.defaultTrust),
    },
  });

  const moodRecord = await prisma.npcMood.upsert({
    where: { playerId_npcId: { playerId, npcId } },
    update: {},
    create: {
      playerId,
      npcId,
      mood: npc.defaultMood,
    },
  });

  const [recentMessages, memories, cityEvents] = await Promise.all([
    prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.npcMemory.findMany({
      where: { playerId, npcId },
      orderBy: [{ importance: "desc" }, { createdAt: "desc" }],
      take: 6,
    }),
    prisma.playerEvent.findMany({
      where: {
        playerId,
        actionType: { not: "city_arrival" },
      },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const orderedRecent = [...recentMessages].reverse();

  try {
    const aiResult = await generateNpcReply({
      npcId: npc.id,
      npcName: npc.name,
      baseSystemPrompt: npc.systemPrompt,
      mood: moodRecord.mood,
      trust: relationship.trust,
      relationshipTier: relationship.relationshipTier,
      memories: memories.map((m) => ({
        memoryType: m.memoryType,
        content: m.content,
      })),
      cityRumors: cityEvents.map((e) => e.description),
      recentMessages: orderedRecent.map((m) => ({
        sender: m.sender,
        content: m.content,
      })),
      playerMessage: message,
      previousInteractionId: conversation.lastInteractionId,
    });

    const analysis = await analyzeConversationTurn({
      npcName: npc.name,
      currentMood: moodRecord.mood,
      playerMessage: message,
      npcReply: aiResult.reply,
      existingMemories: memories.map((m) => m.content),
    });

    const nextTrust = clampTrust(relationship.trust + analysis.trustDelta);
    const nextTier = getRelationshipTier(nextTrust);
    const nextMood = analysis.nextMood || moodRecord.mood;

    const isDuplicateMemory =
      analysis.memoryContent !== null &&
      memories.some(
        (m) =>
          m.content.toLowerCase() === analysis.memoryContent!.toLowerCase()
      );

    const [playerMsg, npcMsg, updatedRel, updatedMood] =
      await prisma.$transaction([
        prisma.message.create({
          data: {
            conversationId: conversation.id,
            sender: "player",
            content: message,
            moodAtTime: moodRecord.mood,
          },
        }),
        prisma.message.create({
          data: {
            conversationId: conversation.id,
            sender: "npc",
            content: aiResult.reply,
            moodAtTime: nextMood,
          },
        }),
        prisma.npcRelationship.update({
          where: { id: relationship.id },
          data: {
            trust: nextTrust,
            relationshipTier: nextTier,
            interactions: { increment: 1 },
          },
        }),
        prisma.npcMood.update({
          where: { id: moodRecord.id },
          data: {
            mood: nextMood,
            reason: analysis.moodReason ?? moodRecord.reason,
          },
        }),
      ]);

    let extractedMemory = null;
    if (analysis.memoryContent && !isDuplicateMemory) {
      extractedMemory = await prisma.npcMemory.create({
        data: {
          playerId,
          npcId,
          memoryType: analysis.memoryType,
          content: analysis.memoryContent,
          importance: analysis.importance,
        },
      });
    }

    if (aiResult.interactionId) {
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { lastInteractionId: aiResult.interactionId },
      });
    }

    res.json({
      npcId,
      conversationId: conversation.id,
      reply: aiResult.reply,
      mood: updatedMood.mood,
      trust: updatedRel.trust,
      relationship: updatedRel.relationshipTier,
      trustDelta: analysis.trustDelta,
      extractedMemory,
      mode: aiResult.mode,
      messages: [playerMsg, npcMsg],
    });
  } catch (error) {
    console.error(`Error generating reply for ${npcId}:`, error);
    res.status(502).json({
      error: "Failed to generate NPC response from Gemini API.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
});
