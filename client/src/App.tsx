import { useCallback, useEffect, useState } from "react";
import { api } from "./api/client";
import { CityDashboardModal } from "./components/CityDashboardModal";
import { NpcPanel } from "./components/NpcPanel";
import { TopBar } from "./components/TopBar";
import { CityCanvas } from "./scene/CityCanvas";
import type {
  ChatMessage,
  CityEvent,
  HealthStatus,
  MissionItem,
  NpcId,
  NpcMemory,
  NpcProfile,
} from "./types/game";

export function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [npcs, setNpcs] = useState<NpcProfile[]>([]);
  const [selectedNpcId, setSelectedNpcId] = useState<NpcId | null>("maya");
  const [nearbyNpcId, setNearbyNpcId] = useState<NpcId | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [memories, setMemories] = useState<NpcMemory[]>([]);
  const [missions, setMissions] = useState<MissionItem[]>([]);
  const [events, setEvents] = useState<CityEvent[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastMemoryNote, setLastMemoryNote] = useState<string | null>(null);
  const [dashboardOpen, setDashboardOpen] = useState(false);

  const loadCityOverview = useCallback(async () => {
    const [healthRes, npcsRes] = await Promise.all([
      api.getHealth(),
      api.getNpcs(),
    ]);
    setHealth(healthRes);
    setNpcs(npcsRes.npcs);
  }, []);

  const loadNpcDetails = useCallback(async (npcId: NpcId) => {
    const [historyRes, memoriesRes] = await Promise.all([
      api.getChatHistory(npcId),
      api.getMemories(npcId),
    ]);
    setMessages(historyRes.messages);
    setMemories(memoriesRes.memories);
  }, []);

  const loadDashboardData = useCallback(async () => {
    const [missionsRes, eventsRes] = await Promise.all([
      api.getMissions(),
      api.getCityEvents(),
    ]);
    setMissions(missionsRes.missions);
    setEvents(eventsRes.events);
  }, []);

  useEffect(() => {
    loadCityOverview().catch((err) => {
      setError(
        err instanceof Error ? err.message : "Failed to connect to server"
      );
    });
  }, [loadCityOverview]);

  useEffect(() => {
    if (!selectedNpcId) return;
    setError(null);
    setLastMemoryNote(null);
    loadNpcDetails(selectedNpcId).catch((err) => {
      setError(err instanceof Error ? err.message : "Failed to load NPC");
    });
  }, [selectedNpcId, loadNpcDetails]);

  const handleOpenDashboard = async () => {
    setDashboardOpen(true);
    try {
      await loadDashboardData();
    } catch {
      // Keep existing state if dashboard refresh fails
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!selectedNpcId) return;
    setSending(true);
    setError(null);
    setLastMemoryNote(null);
    try {
      const res = await api.sendMessage(selectedNpcId, text);
      setMessages((prev) => [...prev, ...res.messages]);
      if (res.extractedMemory) {
        setMemories((prev) => [res.extractedMemory!, ...prev]);
        setLastMemoryNote(res.extractedMemory.content);
      }
      setNpcs((prev) =>
        prev.map((npc) =>
          npc.id === selectedNpcId
            ? {
                ...npc,
                trust: res.trust,
                relationship: res.relationship,
                mood: res.mood,
              }
            : npc
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const handleCompleteMission = async (missionId: string) => {
    try {
      const res = await api.completeMission(missionId);
      setNpcs((prev) =>
        prev.map((npc) =>
          npc.id === res.npcId
            ? {
                ...npc,
                trust: res.trust,
                relationship: res.relationship,
                mood: res.mood,
              }
            : npc
        )
      );
      await loadDashboardData();
      if (selectedNpcId === res.npcId) {
        await loadNpcDetails(selectedNpcId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete mission");
    }
  };

  const handleTriggerAction = async (
    actionType: "help" | "keep_promise" | "insult" | "break_promise"
  ) => {
    if (!selectedNpcId) return;
    setError(null);
    try {
      const res = await api.triggerAction(selectedNpcId, actionType);
      setNpcs((prev) =>
        prev.map((npc) =>
          npc.id === selectedNpcId
            ? {
                ...npc,
                trust: res.trust,
                relationship: res.relationship,
                mood: res.mood,
              }
            : npc
        )
      );
      await loadNpcDetails(selectedNpcId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record action");
    }
  };

  const handleResetCity = async () => {
    try {
      await api.resetCity();
      setLastMemoryNote(null);
      await loadCityOverview();
      await loadDashboardData();
      if (selectedNpcId) {
        await loadNpcDetails(selectedNpcId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset city");
    }
  };

  const selectedNpc = npcs.find((n) => n.id === selectedNpcId) ?? null;

  return (
    <div className="grid h-dvh grid-rows-[auto_1fr] bg-slate-950 text-slate-100">
      <TopBar health={health} onOpenDashboard={handleOpenDashboard} />

      <main className="grid min-h-0 grid-cols-1 lg:grid-cols-[1fr_420px]">
        <CityCanvas
          npcs={npcs}
          selectedNpcId={selectedNpcId}
          nearbyNpcId={nearbyNpcId}
          controlsDisabled={dashboardOpen}
          onNearbyNpcChange={setNearbyNpcId}
          onSelectNpc={(id) => setSelectedNpcId(id)}
        />

        <NpcPanel
          npc={selectedNpc}
          messages={messages}
          memories={memories}
          sending={sending}
          error={error}
          lastMemoryNote={lastMemoryNote}
          onSendMessage={handleSendMessage}
          onTriggerAction={handleTriggerAction}
        />
      </main>

      <CityDashboardModal
        open={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
        npcs={npcs}
        missions={missions}
        events={events}
        onCompleteMission={handleCompleteMission}
        onResetCity={handleResetCity}
      />
    </div>
  );
}

export default App;
