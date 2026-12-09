import { GoogleGenAI } from "@google/genai";
import { env, isGeminiConfigured } from "../config/env.js";

export interface NpcDialogueContext {
  npcId: string;
  npcName: string;
  baseSystemPrompt: string;
  mood: string;
  trust: number;
  relationshipTier: string;
  memories: Array<{ memoryType: string; content: string }>;
  cityRumors?: string[];
  recentMessages: Array<{ sender: string; content: string }>;
  playerMessage: string;
  previousInteractionId?: string | null;
}

export interface NpcDialogueResult {
  reply: string;
  interactionId: string | null;
  mode: "gemini" | "offline-fallback";
}

const OFFLINE_REPLIES: Record<string, (mood: string, trust: number) => string> = {
  raju: (mood, trust) =>
    `[Offline Demo • Mood: ${mood}, Trust: ${trust}/100] Hey! My neural comms link (GEMINI_API_KEY) isn't plugged in yet, so I'm running on garage diagnostics—but I heard you loud and clear. Add your key in server/.env to unlock full Gemini dialogue!`,
  maya: (mood, trust) =>
    `[Offline Demo • Mood: ${mood}, Trust: ${trust}/100] My Tech Hub terminal is running in local fallback mode because GEMINI_API_KEY is unset in server/.env. Once you configure it, we can negotiate real ventures.`,
  kabir: (mood, trust) =>
    `[Offline Demo • Mood: ${mood}, Trust: ${trust}/100] Shadows keep quiet when the Gemini relay is offline. Set GEMINI_API_KEY in server/.env when you're ready to hear what Neuro City really whispers.`,
};

function buildSystemInstruction(ctx: NpcDialogueContext): string {
  const memoryLines =
    ctx.memories.length > 0
      ? ctx.memories.map((m) => `- [${m.memoryType}] ${m.content}`).join("\n")
      : "- No significant long-term memories recorded yet.";

  const rumorLines =
    ctx.cityRumors && ctx.cityRumors.length > 0
      ? ctx.cityRumors.map((r) => `- ${r}`).join("\n")
      : "- No notable recent rumors around Neuro City.";

  const recentLines =
    ctx.recentMessages.length > 0
      ? ctx.recentMessages
          .map((m) => `${m.sender === "player" ? "Player" : ctx.npcName}: ${m.content}`)
          .join("\n")
      : "No prior messages.";

  return [
    ctx.baseSystemPrompt,
    `CURRENT STATE:\nMood: ${ctx.mood}\nTrust: ${ctx.trust}/100\nRelationship: ${ctx.relationshipTier}`,
    `PERSISTENT MEMORIES:\n${memoryLines}`,
    `RECENT CITY RUMORS:\n${rumorLines}`,
    `RECENT CONVERSATION:\n${recentLines}`,
    `Respond naturally and concisely (2-4 sentences) as ${ctx.npcName} to the player's latest message.`,
  ].join("\n\n");
}

function getClient(): GoogleGenAI {
  return new GoogleGenAI({ apiKey: env.geminiApiKey });
}

export async function generateNpcReply(
  ctx: NpcDialogueContext
): Promise<NpcDialogueResult> {
  if (!isGeminiConfigured()) {
    const latestMemory = ctx.memories[0]?.content;
    const memoryHook = latestMemory
      ? ` I still remember: "${latestMemory}".`
      : "";
    const fallbackBuilder =
      OFFLINE_REPLIES[ctx.npcId] ??
      ((mood, trust) =>
        `[Offline Demo • Mood: ${mood}, Trust: ${trust}/100] Set GEMINI_API_KEY in server/.env for live Gemini responses.`);

    return {
      reply: `${fallbackBuilder(ctx.mood, ctx.trust)}${memoryHook}`,
      interactionId: null,
      mode: "offline-fallback",
    };
  }

  const ai = getClient();
  const systemInstruction = buildSystemInstruction(ctx);

  const runInteraction = async (previousInteractionId?: string) => {
    return ai.interactions.create({
      model: env.geminiModel,
      system_instruction: systemInstruction,
      input: ctx.playerMessage,
      ...(previousInteractionId
        ? { previous_interaction_id: previousInteractionId }
        : {}),
      generation_config: {
        temperature: 0.8,
        max_output_tokens: 320,
      },
    });
  };

  try {
    const interaction = await runInteraction(
      ctx.previousInteractionId ?? undefined
    );
    const reply =
      interaction.output_text?.trim() ||
      "Hmm... give me a second to gather my thoughts.";

    return {
      reply,
      interactionId: interaction.id ?? null,
      mode: "gemini",
    };
  } catch (err) {
    // Retry once without previous_interaction_id in case the stored server-side interaction expired.
    if (ctx.previousInteractionId) {
      const retryInteraction = await runInteraction(undefined);
      const reply =
        retryInteraction.output_text?.trim() ||
        "Hmm... give me a second to gather my thoughts.";
      return {
        reply,
        interactionId: retryInteraction.id ?? null,
        mode: "gemini",
      };
    }
    throw err;
  }
}
