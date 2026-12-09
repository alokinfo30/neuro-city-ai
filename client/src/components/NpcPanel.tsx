import { useEffect, useRef, useState } from "react";
import {
  Brain,
  HeartHandshake,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  Sparkles,
  ThumbsUp,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ChatMessage, NpcMemory, NpcProfile } from "../types/game";

interface NpcPanelProps {
  npc: NpcProfile | null;
  messages: ChatMessage[];
  memories: NpcMemory[];
  sending: boolean;
  error: string | null;
  lastMemoryNote: string | null;
  onSendMessage: (text: string) => Promise<void>;
  onTriggerAction: (
    actionType: "help" | "keep_promise" | "insult" | "break_promise"
  ) => Promise<void>;
}

const MOOD_STYLES: Record<string, string> = {
  happy: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  neutral: "border-slate-600/50 bg-slate-800 text-slate-200",
  suspicious: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  angry: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  sad: "border-sky-500/40 bg-sky-500/10 text-sky-300",
};

export function NpcPanel({
  npc,
  messages,
  memories,
  sending,
  error,
  lastMemoryNote,
  onSendMessage,
  onTriggerAction,
}: NpcPanelProps) {
  const [tab, setTab] = useState<"chat" | "profile">("chat");
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceOutput, setVoiceOutput] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const lastSpokenIdRef = useRef<string | null>(null);

  const speechAvailable =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, npc?.id]);

  // Optionally speak new NPC replies via browser SpeechSynthesis
  useEffect(() => {
    if (!voiceOutput || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    const latest = messages[messages.length - 1];
    if (!latest || latest.sender !== "npc" || latest.id === lastSpokenIdRef.current) {
      return;
    }
    lastSpokenIdRef.current = latest.id;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(latest.content);
    utterance.rate = 1.03;
    window.speechSynthesis.speak(utterance);
  }, [messages, voiceOutput]);

  const handleVoiceInput = () => {
    if (!speechAvailable || listening || sending) return;
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (typeof SpeechRec !== "function") return;

    const recognition = new (SpeechRec as new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    })();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    recognition.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setDraft((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  if (!npc) {
    return (
      <aside className="flex min-w-0 flex-col items-center justify-center border-t border-slate-800 bg-slate-950 p-6 text-center lg:border-l lg:border-t-0">
        <User className="mb-3 h-10 w-10 text-slate-600" />
        <h2 className="text-sm font-semibold text-slate-200">
          Select a Neuro City District
        </h2>
        <p className="mt-1 max-w-xs text-xs text-slate-400">
          Click Raju&apos;s Auto Garage, Maya&apos;s Tech Hub, or Kabir&apos;s
          Night Lounge on the isometric map to start talking.
        </p>
      </aside>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setDraft("");
    await onSendMessage(trimmed);
  };

  const moodClass = MOOD_STYLES[npc.mood] ?? MOOD_STYLES.neutral;

  return (
    <aside className="flex min-h-0 min-w-0 flex-col border-t border-slate-800 bg-slate-950 lg:border-l lg:border-t-0">
      {/* NPC Header */}
      <div className="border-b border-slate-800/90 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: npc.accentColor }}
              />
              <h2 className="truncate text-base font-bold text-white">
                {npc.name}
              </h2>
              <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-slate-400">
                {npc.role}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-400">
              {npc.locationName}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setVoiceOutput((v) => {
                  if (v && typeof window !== "undefined" && "speechSynthesis" in window) {
                    window.speechSynthesis.cancel();
                  }
                  return !v;
                });
              }}
              title={voiceOutput ? "Mute NPC voice replies" : "Read NPC replies aloud"}
              aria-label={voiceOutput ? "Mute NPC voice replies" : "Read NPC replies aloud"}
              className={`rounded-lg border p-1.5 transition ${
                voiceOutput
                  ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-300"
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              {voiceOutput ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${moodClass}`}
            >
              {npc.mood}
            </span>
          </div>
        </div>

        {/* Trust bar */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="capitalize text-slate-300">
              Relationship:{" "}
              <strong className="text-white">{npc.relationship}</strong>
            </span>
            <span className="font-mono text-slate-300">{npc.trust}/100</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${npc.trust}%`,
                backgroundColor: npc.accentColor,
              }}
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-lg bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setTab("chat")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition ${
              tab === "chat"
                ? "bg-slate-800 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Dialogue
          </button>
          <button
            type="button"
            onClick={() => setTab("profile")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition ${
              tab === "profile"
                ? "bg-slate-800 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Brain className="h-3.5 w-3.5" />
            Profile &amp; Memory ({memories.length})
          </button>
        </div>
      </div>

      {tab === "chat" ? (
        <>
          {/* Message List */}
          <div className="scroll-region flex-1 space-y-3 p-4">
            {messages.map((msg) => {
              const isPlayer = msg.sender === "player";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isPlayer ? "items-end" : "items-start"
                  }`}
                >
                  <span className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    {isPlayer ? "You" : npc.name}
                  </span>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm ${
                      isPlayer
                        ? "bg-cyan-600/90 text-white"
                        : "border border-slate-800 bg-slate-900 text-slate-100"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}
            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Sparkles className="h-3.5 w-3.5 animate-pulse text-cyan-400" />
                <span>{npc.name} is thinking...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Trust / Event Test Bar */}
          <div className="border-t border-slate-800/80 bg-slate-900/40 px-3 py-2">
            <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Test City Action Rules
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onTriggerAction("help")}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[11px] text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <ThumbsUp className="h-3 w-3" /> Help (+10)
              </button>
              <button
                type="button"
                onClick={() => onTriggerAction("keep_promise")}
                className="inline-flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-[11px] text-cyan-300 transition hover:bg-cyan-500/20"
              >
                <HeartHandshake className="h-3 w-3" /> Keep Promise (+15)
              </button>
              <button
                type="button"
                onClick={() => onTriggerAction("break_promise")}
                className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[11px] text-rose-300 transition hover:bg-rose-500/20"
              >
                <ShieldAlert className="h-3 w-3" /> Break Promise (-20)
              </button>
            </div>
          </div>

          {lastMemoryNote && (
            <div className="flex items-center gap-2 border-t border-cyan-500/30 bg-cyan-950/50 px-3 py-1.5 text-[11px] text-cyan-200">
              <Brain className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span className="truncate">Memory saved: {lastMemoryNote}</span>
            </div>
          )}

          {error && (
            <div className="border-t border-rose-500/30 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Input Box */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-800 p-3"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${npc.name}...`}
              disabled={sending}
              className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none sm:text-sm"
            />
            <button
              type="button"
              onClick={handleVoiceInput}
              disabled={!speechAvailable || sending || listening}
              title={
                speechAvailable
                  ? listening
                    ? "Listening..."
                    : "Speak message (Web Speech API)"
                  : "Voice input not supported in this browser"
              }
              aria-label="Speak message"
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition disabled:cursor-not-allowed disabled:opacity-40 ${
                listening
                  ? "border-rose-500 bg-rose-500/20 text-rose-300 animate-pulse"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/60 hover:text-white"
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500 text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </>
      ) : (
        <div className="scroll-region flex-1 space-y-4 p-4 text-xs">
          <div>
            <h3 className="font-semibold uppercase tracking-wider text-slate-400">
              Personality
            </h3>
            <p className="mt-1 text-slate-200">{npc.personality}</p>
          </div>

          <div>
            <h3 className="font-semibold uppercase tracking-wider text-slate-400">
              Background
            </h3>
            <p className="mt-1 leading-relaxed text-slate-300">
              {npc.background}
            </p>
          </div>

          <div>
            <h3 className="font-semibold uppercase tracking-wider text-slate-400">
              Behaviour Rules
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-300">
              {npc.behaviorRules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold uppercase tracking-wider text-slate-400">
              Persistent Memories ({memories.length})
            </h3>
            {memories.length === 0 ? (
              <p className="mt-1 text-slate-500">
                No episodic memories recorded yet. Trigger an action or continue
                talking to build persistent memories.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {memories.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5"
                  >
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-cyan-400">
                      <span>{m.memoryType}</span>
                      <span>Importance {m.importance}/10</span>
                    </div>
                    <p className="mt-1 text-slate-200">{m.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
