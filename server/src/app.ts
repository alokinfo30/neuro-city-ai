import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { healthRouter } from "./routes/health.js";
import { npcsRouter } from "./routes/npcs.js";
import { chatRouter } from "./routes/chat.js";
import { cityRouter } from "./routes/city.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    })
  );
  app.use(express.json());

  app.use("/api/health", healthRouter);
  app.use("/api/npcs", npcsRouter);
  app.use("/api/chat", chatRouter);
  app.use("/api", cityRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "API route not found" });
  });

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error("Unhandled API error:", err);
      res.status(500).json({
        error: err instanceof Error ? err.message : "Internal server error",
      });
    }
  );

  return app;
}
