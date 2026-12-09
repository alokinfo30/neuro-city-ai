# Neuro City AI

Browser-based **3D open-world city simulation** with AI-powered NPCs (**Raju**, **Maya**, and **Kabir**), built with **React + TypeScript + Vite + Tailwind CSS + Three.js + React Three Fiber + Drei + Rapier Physics** on the frontend, and **Node.js + Express + TypeScript + Prisma (SQLite) + Google Gemini (`@google/genai`)** on the backend.

## Project Structure

```text
neuro_city_ai/
├── .env.example
├── package.json              # Root scripts (dev, build, db:push, db:seed)
├── client/                   # React + Vite + Tailwind + Three.js / R3F / Rapier
│   ├── .env.example
│   └── src/
│       ├── api/client.ts
│       ├── components/       # TopBar, NpcPanel, CityDashboardModal
│       ├── scene/            # cityLayout, CityEnvironment, PlayerController, NpcActor, CityCanvas
│       └── types/game.ts
└── server/                   # Express + TypeScript + Prisma + @google/genai
    ├── .env.example
    ├── .env                  # Pre-configured with SQLite DATABASE_URL="file:./dev.db"
    ├── prisma/
    │   ├── schema.prisma     # 9 tables (players, npcs, conversations, messages, npc_memories, npc_relationships, npc_moods, player_events, missions)
    │   └── seed.ts           # Seeds player_001 + Raju, Maya, Kabir
    └── src/
        ├── data/npcs.json    # Initial NPC JSON profiles
        ├── routes/           # /api/health, /api/npcs, /api/chat, /api/relationships, /api/missions, /api/actions, /api/city/events
        └── services/gemini.ts
```

## Controls (3D Open World)

- **W / A / S / D** or **Arrow Keys**: Walk
- **Shift**: Sprint
- **Space**: Jump
- **Left/Right Mouse Drag**: Orbit camera around player
- **Mouse Wheel**: Zoom camera
- **E** (when near an NPC) or **Click NPC / Quick-Travel**: Start dialogue

## Quick Start (Local SQLite — No Docker/PostgreSQL Required)

1. **Install dependencies** (if not already installed):
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
2. **Initialize & seed the local SQLite database**:
   ```bash
   npm run db:push
   npm run db:seed
   ```
3. **Add your Gemini API key** in `server/.env`:
   ```env
   GEMINI_API_KEY="your_actual_gemini_api_key"
   GEMINI_MODEL="gemini-3.8-flash"
   ```
   *(If `GEMINI_API_KEY` is left blank, the app runs in **Offline Fallback Mode** so you can still test the 3D city, persistence, and trust rules.)*
4. **Run both backend and frontend**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3001`

## Switching to PostgreSQL Later

When ready for PostgreSQL:
1. Update `provider = "postgresql"` in `server/prisma/schema.prisma`.
2. Update `DATABASE_URL` in `server/.env` to your PostgreSQL connection string.
3. Run `npm run db:push` and `npm run db:seed`.
