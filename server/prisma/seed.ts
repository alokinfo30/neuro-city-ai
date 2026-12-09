import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface NpcSeedProfile {
  id: string;
  name: string;
  age: number;
  role: string;
  locationId: string;
  locationName: string;
  accentColor: string;
  personality: string;
  background: string;
  behaviorRules: string[];
  defaultMood: string;
  defaultTrust: number;
  starterGreeting: string;
  starterMission: {
    title: string;
    description: string;
    minTrust: number;
    rewardTrust: number;
  };
}

function getTier(trust: number): string {
  if (trust <= 30) return "stranger";
  if (trust <= 70) return "acquaintance";
  return "friend";
}

function buildBasePrompt(npc: NpcSeedProfile): string {
  const rules = npc.behaviorRules.map((rule) => `- ${rule}`).join("\n");
  return [
    `You are ${npc.name}, a ${npc.age}-year-old ${npc.role} living in Neuro City.`,
    `LOCATION: ${npc.locationName}`,
    `PERSONALITY: ${npc.personality}.`,
    `BACKGROUND: ${npc.background}`,
    `BEHAVIOUR:\n${rules}`,
  ].join("\n\n");
}

async function main() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const npcsPath = path.resolve(__dirname, "../src/data/npcs.json");
  const profiles = JSON.parse(fs.readFileSync(npcsPath, "utf-8")) as NpcSeedProfile[];

  const defaultPlayerId = "player_001";

  await prisma.player.upsert({
    where: { id: defaultPlayerId },
    update: {},
    create: {
      id: defaultPlayerId,
      name: "Alex",
      role: "Street Runner",
      credits: 250,
    },
  });

  for (const profile of profiles) {
    const systemPrompt = buildBasePrompt(profile);

    await prisma.npc.upsert({
      where: { id: profile.id },
      update: {
        name: profile.name,
        age: profile.age,
        role: profile.role,
        locationId: profile.locationId,
        locationName: profile.locationName,
        accentColor: profile.accentColor,
        personality: profile.personality,
        background: profile.background,
        behaviorRules: JSON.stringify(profile.behaviorRules),
        systemPrompt,
        defaultMood: profile.defaultMood,
        defaultTrust: profile.defaultTrust,
        starterGreeting: profile.starterGreeting,
      },
      create: {
        id: profile.id,
        name: profile.name,
        age: profile.age,
        role: profile.role,
        locationId: profile.locationId,
        locationName: profile.locationName,
        accentColor: profile.accentColor,
        personality: profile.personality,
        background: profile.background,
        behaviorRules: JSON.stringify(profile.behaviorRules),
        systemPrompt,
        defaultMood: profile.defaultMood,
        defaultTrust: profile.defaultTrust,
        starterGreeting: profile.starterGreeting,
      },
    });

    await prisma.npcRelationship.upsert({
      where: {
        playerId_npcId: { playerId: defaultPlayerId, npcId: profile.id },
      },
      update: {},
      create: {
        playerId: defaultPlayerId,
        npcId: profile.id,
        trust: profile.defaultTrust,
        relationshipTier: getTier(profile.defaultTrust),
        interactions: 0,
      },
    });

    await prisma.npcMood.upsert({
      where: {
        playerId_npcId: { playerId: defaultPlayerId, npcId: profile.id },
      },
      update: {},
      create: {
        playerId: defaultPlayerId,
        npcId: profile.id,
        mood: profile.defaultMood,
        reason: "Initial encounter baseline",
      },
    });

    const conversation = await prisma.conversation.upsert({
      where: {
        playerId_npcId: { playerId: defaultPlayerId, npcId: profile.id },
      },
      update: {},
      create: {
        playerId: defaultPlayerId,
        npcId: profile.id,
      },
    });

    const existingMessages = await prisma.message.count({
      where: { conversationId: conversation.id },
    });

    if (existingMessages === 0) {
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          sender: "npc",
          content: profile.starterGreeting,
          moodAtTime: profile.defaultMood,
        },
      });
    }

    const existingMissions = await prisma.mission.count({
      where: { npcId: profile.id },
    });

    if (existingMissions === 0) {
      await prisma.mission.create({
        data: {
          npcId: profile.id,
          title: profile.starterMission.title,
          description: profile.starterMission.description,
          minTrust: profile.starterMission.minTrust,
          rewardTrust: profile.starterMission.rewardTrust,
          status:
            profile.defaultTrust >= profile.starterMission.minTrust
              ? "available"
              : "locked",
        },
      });
    }
  }

  const existingEvents = await prisma.playerEvent.count({
    where: { playerId: defaultPlayerId },
  });

  if (existingEvents === 0) {
    await prisma.playerEvent.create({
      data: {
        playerId: defaultPlayerId,
        actionType: "city_arrival",
        description: "Entered Neuro City. Three districts are active: Auto Garage, Tech Hub, and Night Lounge.",
        trustDelta: 0,
      },
    });
  }

  console.log("Seeded Neuro City AI SQLite database with Raju, Maya, and Kabir.");
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
