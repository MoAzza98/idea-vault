"use client";

import { useState, useEffect, useRef } from "react";

interface SpeechRecognitionEvent {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  start(): void;
  stop(): void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition: new () => SpeechRecognitionInstance;
  }
}

interface Idea {
  id: string;
  title: string;
  concept: string;
  hook: string;
  playerFeeling: string;
  mechanic: string | null;
  expansion: string | null;
  hookScore: number;
  tags: string[];
  raw: string;
  date: string;
}

const COLORS = {
  bg: "#0d0b08",
  surface: "#141210",
  border: "#2a2420",
  gold: "#c9a84c",
  goldDim: "#8a6e30",
  sand: "#e8d5a3",
  dust: "#6b5a3e",
  ember: "#d4633a",
  text: "#f0e8d8",
  muted: "#7a6a52",
  green: "#4a8c5c",
};

const HOOK_LABELS = ["Weak", "Decent", "Strong", "Magnetic", "Legendary"];
const HOOK_COLORS = ["#6b5a3e", "#8a6e30", "#c9a84c", "#d4633a", "#e8534a"];

function HookMeter({ score }: { score: number }) {
  const label = HOOK_LABELS[Math.min(Math.floor(score / 2), 4)];
  const color = HOOK_COLORS[Math.min(Math.floor(score / 2), 4)];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ display: "flex", gap: 3 }}>
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            style={{
              width: 14,
              height: 6,
              borderRadius: 2,
              background: i < score ? color : COLORS.border,
              transition: "background 0.3s ease",
              transitionDelay: `${i * 30}ms`,
            }}
          />
        ))}
      </div>
      <span
        style={{
          fontFamily: "var(--font-mono), 'DM Mono', monospace",
          fontSize: 11,
          color,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
}

function TagPill({ tag }: { tag: string }) {
  return (
    <span
      style={{
        fontFamily: "var(--font-mono), 'DM Mono', monospace",
        fontSize: 10,
        color: COLORS.goldDim,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 3,
        padding: "2px 8px",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        background: "#1a1610",
      }}
    >
      {tag}
    </span>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <p
      style={{
        fontFamily: "var(--font-mono), 'DM Mono', monospace",
        fontSize: 9,
        color: COLORS.muted,
        margin: "0 0 5px 0",
        letterSpacing: "0.12em",
        textTransform: "uppercase",
      }}
    >
      {label}
    </p>
  );
}

function Section({
  label,
  content,
  accent,
}: {
  label: string;
  content: string;
  accent?: string;
}) {
  return (
    <div>
      <SectionLabel label={label} />
      <p
        style={{
          fontFamily: "var(--font-serif), 'Cormorant Garamond', serif",
          fontSize: 16,
          color: accent || COLORS.sand,
          lineHeight: 1.65,
          margin: 0,
        }}
      >
        {content}
      </p>
    </div>
  );
}

function IdeaCard({
  idea,
  isNew,
  onDelete,
}: {
  idea: Idea;
  isNew: boolean;
  onDelete: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(isNew);
  return (
    <div
      style={{
        background: COLORS.surface,
        border: `1px solid ${isNew ? COLORS.gold : COLORS.border}`,
        borderRadius: 8,
        overflow: "hidden",
        animation: isNew ? "slideIn 0.4s ease" : "none",
        boxShadow: isNew ? `0 0 24px ${COLORS.gold}22` : "none",
        transition: "border-color 1s ease, box-shadow 1s ease",
      }}
    >
      <div
        style={{ padding: "16px 20px", cursor: "pointer", userSelect: "none" }}
        onClick={() => setExpanded(!expanded)}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
          }}
        >
          <div style={{ flex: 1 }}>
            <h3
              style={{
                fontFamily:
                  "var(--font-serif), 'Cormorant Garamond', serif",
                fontSize: 20,
                fontWeight: 600,
                color: COLORS.text,
                margin: "0 0 6px 0",
                lineHeight: 1.2,
              }}
            >
              {idea.title}
            </h3>
            <div
              style={{
                display: "flex",
                gap: 6,
                flexWrap: "wrap",
                marginBottom: 10,
              }}
            >
              {idea.tags?.map((t) => (
                <TagPill key={t} tag={t} />
              ))}
            </div>
            <HookMeter score={idea.hookScore} />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 8,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono), 'DM Mono', monospace",
                fontSize: 10,
                color: COLORS.dust,
              }}
            >
              {idea.date}
            </span>
            <span style={{ color: COLORS.dust, fontSize: 14 }}>
              {expanded ? "\u25B2" : "\u25BC"}
            </span>
          </div>
        </div>
      </div>

      {expanded && (
        <div
          style={{
            padding: "0 20px 20px",
            borderTop: `1px solid ${COLORS.border}`,
          }}
        >
          <div
            style={{
              paddingTop: 16,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <Section label="Core Concept" content={idea.concept} />
            <Section
              label="The Hook"
              content={idea.hook}
              accent={COLORS.ember}
            />
            <Section label="Player Feeling" content={idea.playerFeeling} />
            {idea.mechanic && (
              <Section label="Key Mechanic" content={idea.mechanic} />
            )}
            {idea.expansion && (
              <Section label="Expansion Potential" content={idea.expansion} />
            )}
            <div>
              <SectionLabel label="Raw Dump" />
              <p
                style={{
                  fontFamily: "var(--font-mono), 'DM Mono', monospace",
                  fontSize: 11,
                  color: COLORS.dust,
                  lineHeight: 1.7,
                  margin: 0,
                  background: "#100e0c",
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 4,
                  padding: "10px 12px",
                  whiteSpace: "pre-wrap",
                }}
              >
                {idea.raw}
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(idea.id);
              }}
              style={{
                alignSelf: "flex-start",
                background: "none",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 4,
                color: COLORS.dust,
                fontFamily: "var(--font-mono), 'DM Mono', monospace",
                fontSize: 10,
                padding: "4px 10px",
                cursor: "pointer",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

async function processIdea(rawText: string) {
  const response = await fetch("/api/process", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rawText }),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to process idea");
  }
  return response.json();
}

export default function IdeaVault() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [newId, setNewId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [listening, setListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  function startListening() {
    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setError("Speech recognition not supported in this browser.");
      return;
    }
    const rec = new SpeechRecognitionClass();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    recognitionRef.current = rec;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (e) => {
      let final = "";
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + " ";
      }
      if (final) setInput((prev) => (prev + final).trimStart());
    };
    rec.start();
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  useEffect(() => {
    try {
      const stored = localStorage.getItem("idea-vault-ideas");
      if (stored) setIdeas(JSON.parse(stored));
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  function saveIdeas(updated: Idea[]) {
    setIdeas(updated);
    try {
      localStorage.setItem("idea-vault-ideas", JSON.stringify(updated));
    } catch {
      /* ignore */
    }
  }

  async function handleSubmit() {
    if (!input.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const structured = await processIdea(input.trim());
      const idea: Idea = {
        ...structured,
        id: Date.now().toString(),
        raw: input.trim(),
        date: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      };
      const updated = [idea, ...ideas];
      saveIdeas(updated);
      setNewId(idea.id);
      setInput("");
      setTimeout(() => setNewId(null), 3000);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Unknown error";
      setError(`Error: ${message}`);
    }
    setLoading(false);
  }

  function handleDelete(id: string) {
    saveIdeas(ideas.filter((i) => i.id !== id));
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: COLORS.bg,
        fontFamily: "var(--font-serif), 'Cormorant Garamond', serif",
        padding: "40px 20px",
      }}
    >
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 12,
              marginBottom: 6,
            }}
          >
            <h1
              style={{
                fontFamily:
                  "var(--font-serif), 'Cormorant Garamond', serif",
                fontSize: 36,
                fontWeight: 700,
                color: COLORS.text,
                margin: 0,
                letterSpacing: "-0.01em",
              }}
            >
              Idea Vault
            </h1>
            <span
              style={{
                fontFamily: "var(--font-mono), 'DM Mono', monospace",
                fontSize: 11,
                color: COLORS.dust,
                letterSpacing: "0.1em",
              }}
            >
              {loaded ? `${ideas.length} captured` : "loading..."}
            </span>
          </div>
          <p
            style={{
              fontFamily: "var(--font-mono), 'DM Mono', monospace",
              fontSize: 11,
              color: COLORS.muted,
              margin: 0,
              letterSpacing: "0.04em",
            }}
          >
            Dump raw. Claude structures it. Nothing gets lost.
          </p>
        </div>

        {/* Input */}
        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${loading ? COLORS.goldDim : COLORS.border}`,
            borderRadius: 8,
            overflow: "hidden",
            marginBottom: 32,
            transition: "border-color 0.3s ease",
            boxShadow: loading ? `0 0 20px ${COLORS.gold}18` : "none",
          }}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Just start talking. Stream of consciousness. The idea, the feeling, why it's exciting, what happens when you play it, why someone would get addicted... don't clean it up."
            disabled={loading}
            style={{
              width: "100%",
              minHeight: 140,
              background: "transparent",
              border: "none",
              color: COLORS.text,
              fontFamily:
                "var(--font-serif), 'Cormorant Garamond', serif",
              fontSize: 17,
              lineHeight: 1.65,
              padding: "18px 20px 12px",
              resize: "vertical",
              letterSpacing: "0.01em",
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
            }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 20px 14px",
              borderTop: `1px solid ${COLORS.border}`,
            }}
          >
            <div
              style={{ display: "flex", alignItems: "center", gap: 10 }}
            >
              <button
                onClick={listening ? stopListening : startListening}
                disabled={loading}
                style={{
                  background: listening ? `${COLORS.ember}22` : "transparent",
                  border: `1px solid ${listening ? COLORS.ember : COLORS.border}`,
                  borderRadius: 4,
                  color: listening ? COLORS.ember : COLORS.dust,
                  fontSize: 14,
                  padding: "5px 10px",
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "all 0.2s ease",
                  animation: listening ? "pulse 1.2s infinite" : "none",
                  lineHeight: 1,
                }}
              >
                {listening ? "\u23F9" : "\uD83C\uDF99"}
              </button>
              <span
                style={{
                  fontFamily: "var(--font-mono), 'DM Mono', monospace",
                  fontSize: 10,
                  color: listening ? COLORS.ember : COLORS.dust,
                  letterSpacing: "0.06em",
                  animation: listening ? "pulse 1.2s infinite" : "none",
                }}
              >
                {listening
                  ? "Listening..."
                  : loading
                    ? ""
                    : "\u2318+Enter to capture"}
              </span>
            </div>
            <button
              onClick={handleSubmit}
              disabled={loading || !input.trim()}
              style={{
                background: loading
                  ? "transparent"
                  : input.trim()
                    ? COLORS.gold
                    : "transparent",
                border: `1px solid ${loading ? COLORS.goldDim : input.trim() ? COLORS.gold : COLORS.border}`,
                borderRadius: 4,
                color: loading
                  ? COLORS.goldDim
                  : input.trim()
                    ? COLORS.bg
                    : COLORS.dust,
                fontFamily: "var(--font-mono), 'DM Mono', monospace",
                fontSize: 11,
                fontWeight: 500,
                padding: "7px 18px",
                cursor:
                  loading || !input.trim() ? "not-allowed" : "pointer",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                transition: "all 0.2s ease",
                animation: loading ? "pulse 1.2s infinite" : "none",
              }}
            >
              {loading ? "Processing..." : "Capture"}
            </button>
          </div>
        </div>

        {error && (
          <p
            style={{
              fontFamily: "var(--font-mono), 'DM Mono', monospace",
              fontSize: 11,
              color: COLORS.ember,
              marginBottom: 16,
              letterSpacing: "0.04em",
            }}
          >
            {error}
          </p>
        )}

        {/* Ideas list */}
        <div
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          {ideas.length === 0 && loaded && (
            <div
              style={{
                textAlign: "center",
                padding: "48px 20px",
                color: COLORS.dust,
                fontFamily:
                  "var(--font-serif), 'Cormorant Garamond', serif",
                fontSize: 18,
                fontStyle: "italic",
              }}
            >
              The vault is empty. Fill it.
            </div>
          )}
          {ideas.map((idea) => (
            <IdeaCard
              key={idea.id}
              idea={idea}
              isNew={idea.id === newId}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
