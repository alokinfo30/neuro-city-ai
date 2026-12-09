import { createApp } from "./app.js";
import { env, isGeminiConfigured } from "./config/env.js";

const app = createApp();

app.listen(env.port, () => {
  console.log(`Neuro City AI server listening on http://localhost:${env.port}`);
  console.log(
    `Gemini mode: ${isGeminiConfigured() ? `live (${env.geminiModel})` : "offline fallback (set GEMINI_API_KEY in server/.env)"}`
  );
});
