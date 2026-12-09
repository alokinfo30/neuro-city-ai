import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { env, isGeminiConfigured } from "../config/env.js";

export type MoodValue = "happy" | "neutral" | "suspicious" | "angry" | "sad";

export interface MemoryAnalysisInput {
  npcName: string;
  currentMood: string;
  playerMessage: string;
  npcReply: string;
  existingMemories: string[];
}

export interface MemoryAnalysisResult {
  memoryContent: string | null;
  memoryType: "episodic" | "relationship";
  importance: number;
  nextMood: MoodValue;
  moodReason: string | null;
  trustDelta: number;
}

const analysisSchema = z.object({
  memoryContent: z.string().nullable().default(null),
  memoryType: z.enum(["episodic", "relationship"]).default("episodic"),
  importance: z.number().int().min(1).max(10).default(6),
  nextMood: z
    .enum(["happy", "neutral", "suspicious", "angry", "sad"])
    .default("neutral"),
  moodReason: z.string().nullable().default(null),
  trustDelta: z.number().int().min(-8).max(5).default(1),
});

function analyzeOffline(input: MemoryAnalysisInput): MemoryAnalysisResult {
  const lower = input.playerMessage.toLowerCase();

  let trustDelta = 1;
  let nextMood: MoodValue =
    (["happy", "neutral", "suspicious", "angry", "sad"].includes(
      input.currentMood
    )
      ? input.currentMood
      : "neutral") as MoodValue;
  let moodReason: string | null = null;
  let memoryContent: string | null = null;
  let memoryType: "episodic" | "relationship" = "episodic";
  let importance = 5;

  const insultKeywords = ["stupid", "idiot", "useless", "scam", "liar", "hate"];
  const helpKeywords = [
    "help",
    "customer",
    "customers",
    "fix",
    "deal",
    "prototype",
    "promise",
    "bring",
    "thank",
  ];

  if (insultKeywords.some((k) => lower.includes(k))) {
    trustDelta = -5;
    nextMood = "angry";
    moodReason = "Player used hostile language";
    memoryContent = `Player spoke rudely to ${input.npcName}: "${input.playerMessage.slice(0, 100)}"`;
    memoryType = "relationship";
    importance = 8;
  } else if (
    lower.includes("my name is ") ||
    lower.includes("i am ") ||
    lower.includes("i'm ")
  ) {
    trustDelta = 2;
    nextMood = "happy";
    moodReason = "Player introduced themselves";
    memoryContent = `Player shared personal info: "${input.playerMessage.slice(0, 110)}"`;
    memoryType = "relationship";
    importance = 7;
  } else if (helpKeywords.some((k) => lower.includes(k))) {
    trustDelta = 3;
    nextMood = "happy";
    moodReason = "Constructive conversation";
    memoryContent = `Player discussed helping or working with ${input.npcName}: "${input.playerMessage.slice(0, 110)}"`;
    memoryType = "episodic";
    importance = 7;
  }

  return {
    memoryContent,
    memoryType,
    importance,
    nextMood,
    moodReason,
    trustDelta,
  };
}

export async function analyzeConversationTurn(
  input: MemoryAnalysisInput
): Promise<MemoryAnalysisResult> {
  if (!isGeminiConfigured()) {
    return analyzeOffline(input);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
    const prompt = [
      `Analyze this single dialogue exchange between the player and NPC "${input.npcName}" (current mood: ${input.currentMood}).`,
      `Existing memories:\n${
        input.existingMemories.length > 0
          ? input.existingMemories.map((m) => `- ${m}`).join("\n")
          : "- None"
      }`,
      `Player said: "${input.playerMessage}"`,
      `${input.npcName} replied: "${input.npcReply}"`,
      `Extract:`,
      `1. memoryContent: a concise 1-sentence third-person fact worth persisting long-term ONLY if the player revealed a name, promise, favor, threat, or key story fact not already in Existing memories; otherwise null.`,
      `2. memoryType: "episodic" for events/favors, "relationship" for personal facts/attitudes.`,
      `3. importance: integer 1-10.`,
      `4. nextMood: one of "happy", "neutral", "suspicious", "angry", "sad" based on the interaction.`,
      `5. moodReason: brief reason if mood changed or reinforced, else null.`,
      `6. trustDelta: integer between -8 and +5 (+1 for normal polite chat, +2..+5 for helpful/kind, -2..-8 for rude/suspicious).`,
    ].join("\n\n");

    const response = await ai.interactions.create({
      model: "gemini-3.5-flash-lite",
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            memoryContent: { type: ["string", "null"] },
            memoryType: { type: "string", enum: ["episodic", "relationship"] },
            importance: { type: "integer" },
            nextMood: {
              type: "string",
              enum: ["happy", "neutral", "suspicious", "angry", "sad"],
            },
            moodReason: { type: ["string", "null"] },
            trustDelta: { type: "integer" },
          },
          required: [
            "memoryContent",
            "memoryType",
            "importance",
            "nextMood",
            "moodReason",
            "trustDelta",
          ],
        },
      },
      generation_config: {
        temperature: 0.2,
        max_output_tokens: 220,
      },
    });

    const raw = response.output_text?.trim();
    if (!raw) {
      return analyzeOffline(input);
    }

    const parsed = analysisSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return analyzeOffline(input);
    }

    const cleanedMemory = parsed.data.memoryContent?.trim() || null;
    return {
      ...parsed.data,
      memoryContent: cleanedMemory,
    };
  } catch (err) {
    console.warn("Memory extraction fallback triggered:", err);
    return analyzeOffline(input);
  }
}
