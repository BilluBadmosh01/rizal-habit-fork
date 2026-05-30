import { Button } from "@/components/ui/button";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  Smile,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useDiaryStore } from "../store/diaryStore";
import { useHappinessStore } from "../store/happinessStore";
import { useUserStore } from "../store/userStore";
import type { DiaryEntry, MoodType } from "../types";

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function todayISO(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ─── Mood helpers ─────────────────────────────────────────────────────────────
const MOOD_OPTIONS: {
  type: MoodType;
  emoji: string;
  label: string;
  color: string;
  bg: string;
}[] = [
  {
    type: "happy",
    emoji: "😊",
    label: "Happy",
    color: "text-emerald-600",
    bg: "bg-emerald-50 hover:bg-emerald-100 border-emerald-200",
  },
  {
    type: "proud",
    emoji: "🌟",
    label: "Proud",
    color: "text-violet-600",
    bg: "bg-violet-50  hover:bg-violet-100  border-violet-200",
  },
  {
    type: "regret",
    emoji: "😔",
    label: "Regret",
    color: "text-amber-600",
    bg: "bg-amber-50   hover:bg-amber-100   border-amber-200",
  },
  {
    type: "sad",
    emoji: "😢",
    label: "Sad",
    color: "text-slate-500",
    bg: "bg-slate-50   hover:bg-slate-100   border-slate-200",
  },
];

const MOOD_DONUT_COLORS: Record<MoodType, string> = {
  happy: "#34d399",
  proud: "#a78bfa",
  regret: "#fbbf24",
  sad: "#94a3b8",
};

function getMoodEmoji(mood: MoodType): string {
  return MOOD_OPTIONS.find((m) => m.type === mood)?.emoji ?? "😊";
}

// Simple SVG donut chart — safe with empty data
function DonutChart({
  data,
  label,
}: { data: { mood: MoodType; pct: number }[]; label: string }) {
  const cx = 60;
  const cy = 60;
  const r = 46;
  const strokeW = 18;
  const circ = 2 * Math.PI * r;
  const total = data.reduce((s, d) => s + d.pct, 0);
  const isEmpty = total === 0;

  let offset = 0;
  const segments = data.map((d) => {
    const dash = (d.pct / 100) * circ;
    const seg = { ...d, dash, gap: circ - dash, offset };
    offset += dash;
    return seg;
  });

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        {label}
      </p>
      <svg width="120" height="120" viewBox="0 0 120 120" aria-label={label}>
        <title>{label}</title>
        {isEmpty ? (
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="var(--border)"
            strokeWidth={strokeW}
          />
        ) : (
          segments.map(
            (seg) =>
              seg.dash > 0 && (
                <circle
                  key={seg.mood}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="none"
                  stroke={MOOD_DONUT_COLORS[seg.mood]}
                  strokeWidth={strokeW}
                  strokeDasharray={`${seg.dash} ${seg.gap}`}
                  strokeDashoffset={-seg.offset}
                  style={{
                    transform: "rotate(-90deg)",
                    transformOrigin: "50% 50%",
                  }}
                />
              ),
          )
        )}
        <text
          x={cx}
          y={cy + 5}
          textAnchor="middle"
          fontSize="11"
          fill="var(--muted-foreground)"
          fontWeight="600"
        >
          {isEmpty ? "–" : `${Math.round(total)}%`}
        </text>
      </svg>
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5">
        {MOOD_OPTIONS.map((m) => {
          const found = data.find((d) => d.mood === m.type);
          const pct = found ? found.pct : 0;
          return (
            <div key={m.type} className="flex items-center gap-1">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ background: MOOD_DONUT_COLORS[m.type] }}
              />
              <span className="text-xs text-muted-foreground">
                {m.emoji} {Math.round(pct)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function computeChartData(
  moodHistory: { mood: MoodType }[],
): { mood: MoodType; pct: number }[] {
  if (moodHistory.length === 0) return [];
  const counts: Record<MoodType, number> = {
    happy: 0,
    proud: 0,
    regret: 0,
    sad: 0,
  };
  for (const e of moodHistory) counts[e.mood]++;
  return MOOD_OPTIONS.map((m) => ({
    mood: m.type,
    pct: (counts[m.type] / moodHistory.length) * 100,
  }));
}

interface EntryCardProps {
  entry: DiaryEntry;
  onEdit: (entry: DiaryEntry) => void;
  onDelete: (id: string) => void;
  index: number;
}

function EntryCard({ entry, onEdit, onDelete, index }: EntryCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
      className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border shadow-subtle overflow-hidden"
      data-ocid={`diary.item.${index + 1}`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left transition-smooth hover:bg-primary/5"
        data-ocid={`diary.toggle.${index + 1}`}
      >
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-primary/70 mb-0.5">
            {formatDate(entry.date)}
          </p>
          <p className="text-sm font-display font-semibold text-foreground truncate">
            {entry.title || "Untitled Entry"}
          </p>
          {!expanded && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
              {entry.body || "No content..."}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(entry);
            }}
            className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-smooth"
            aria-label="Edit entry"
            data-ocid={`diary.edit_button.${index + 1}`}
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(entry.id);
            }}
            className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-smooth"
            aria-label="Delete entry"
            data-ocid={`diary.delete_button.${index + 1}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <div className="px-4 pb-4 border-t border-border/50">
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap pt-3">
                {entry.body || (
                  <span className="text-muted-foreground italic">
                    No content written.
                  </span>
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function DiaryPage() {
  const activeUserId = useUserStore((s) => s.activeUserId) ?? "";
  const { getEntries, getEntryByDate, saveEntry, deleteEntry } =
    useDiaryStore();
  const { logMood, getTodayMood, getMoodHistory } = useHappinessStore();

  // Happiness Index state
  const [moodPanelOpen, setMoodPanelOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);

  const todayMood = getTodayMood(activeUserId);
  const history7 = getMoodHistory(activeUserId, 7);
  const history30 = getMoodHistory(activeUserId, 30);

  const chart7Data = useMemo(() => computeChartData(history7), [history7]);
  const chart30Data = useMemo(() => computeChartData(history30), [history30]);

  const handleMoodSelect = useCallback(
    (mood: MoodType) => {
      logMood(activeUserId, mood);
      setMoodPanelOpen(false);
      toast.success(
        `Mood logged: ${getMoodEmoji(mood)} ${mood.charAt(0).toUpperCase() + mood.slice(1)}`,
      );
    },
    [activeUserId, logMood],
  );

  const today = todayISO();
  const allEntries = getEntries(activeUserId);
  const existingToday = getEntryByDate(activeUserId, today);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDate, setEditingDate] = useState(today);
  const [saved, setSaved] = useState(false);

  // Load today's entry on first render using a ref to avoid stale closure
  const initialised = useRef(false);
  useEffect(() => {
    if (!initialised.current && existingToday) {
      initialised.current = true;
      setTitle(existingToday.title);
      setBody(existingToday.body);
      setEditingId(existingToday.id);
      setEditingDate(existingToday.date);
    }
  }, [existingToday]);

  const handleSave = useCallback(() => {
    if (!body.trim()) {
      toast.error("Write something before saving.");
      return;
    }
    const now = Date.now();
    const id = editingId ?? generateId();
    const entry: DiaryEntry = {
      id,
      userId: activeUserId,
      date: editingDate,
      title: title.trim(),
      body: body.trim(),
      createdAt: existingToday?.createdAt ?? now,
      updatedAt: now,
    };
    saveEntry(entry);
    setSaved(true);
    setEditingId(id);
    toast.success("Diary entry saved!");
    setTimeout(() => setSaved(false), 2000);
  }, [
    activeUserId,
    body,
    editingDate,
    editingId,
    existingToday?.createdAt,
    saveEntry,
    title,
  ]);

  const handleEdit = useCallback((entry: DiaryEntry) => {
    setTitle(entry.title);
    setBody(entry.body);
    setEditingId(entry.id);
    setEditingDate(entry.date);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      deleteEntry(activeUserId, id);
      if (editingId === id) {
        setTitle("");
        setBody("");
        setEditingId(null);
        setEditingDate(today);
      }
      toast.success("Entry deleted.");
    },
    [activeUserId, deleteEntry, editingId, today],
  );

  const handleNewEntry = useCallback(() => {
    setTitle("");
    setBody("");
    setEditingId(null);
    setEditingDate(today);
  }, [today]);

  const pastEntries = allEntries.filter((e) => e.id !== editingId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 py-2"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-primary" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-foreground leading-tight">
              My Diary
            </h1>
            <p className="text-xs text-muted-foreground">
              {editingId && editingDate !== today
                ? `Editing · ${formatDate(editingDate)}`
                : formatDate(today)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {editingId && editingDate !== today && (
            <button
              type="button"
              onClick={handleNewEntry}
              className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-smooth bg-primary/10 px-3 py-1.5 rounded-xl"
              data-ocid="diary.new_entry_button"
            >
              <Plus className="w-3.5 h-3.5" />
              Today
            </button>
          )}
          {/* Smile mood button */}
          <button
            type="button"
            onClick={() => setMoodPanelOpen(true)}
            className="relative w-10 h-10 rounded-xl bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-smooth group"
            aria-label="Log today's mood"
            data-ocid="diary.mood_button"
          >
            {todayMood ? (
              <span
                className="text-xl leading-none"
                title={`Today: ${todayMood.mood}`}
              >
                {getMoodEmoji(todayMood.mood)}
              </span>
            ) : (
              <Smile className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
            )}
            {todayMood && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-background" />
            )}
          </button>
        </div>
      </div>

      {/* Mood Check-In Panel */}
      <AnimatePresence>
        {moodPanelOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="mood-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40"
              onClick={() => setMoodPanelOpen(false)}
            />
            {/* Panel */}
            <motion.div
              key="mood-panel"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{ type: "spring", damping: 22, stiffness: 280 }}
              className="fixed left-4 right-4 bottom-24 z-50 bg-card rounded-3xl border border-border shadow-xl p-6 max-w-sm mx-auto"
              data-ocid="diary.mood_dialog"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-base font-display font-bold text-foreground leading-snug">
                    How do you feel about what you've done today?
                  </h2>
                  {todayMood && (
                    <p className="text-xs text-muted-foreground mt-1">
                      You already selected {getMoodEmoji(todayMood.mood)}{" "}
                      <span className="font-semibold capitalize">
                        {todayMood.mood}
                      </span>{" "}
                      today — tap to change.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setMoodPanelOpen(false)}
                  className="ml-3 shrink-0 w-8 h-8 rounded-xl bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground transition-smooth"
                  aria-label="Close mood panel"
                  data-ocid="diary.mood_close_button"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m.type}
                    type="button"
                    onClick={() => handleMoodSelect(m.type)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 active:scale-95 ${
                      todayMood?.mood === m.type
                        ? `${m.bg} ring-2 ring-offset-1 ring-primary/40 border-primary/40`
                        : `${m.bg} border-transparent`
                    }`}
                    data-ocid={`diary.mood_option.${m.type}`}
                  >
                    <span className="text-3xl leading-none">{m.emoji}</span>
                    <span className={`text-sm font-semibold ${m.color}`}>
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mood Stats Toggle */}
      <div className="bg-card/70 backdrop-blur-sm rounded-2xl border border-border overflow-hidden">
        <button
          type="button"
          onClick={() => setStatsOpen((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-primary/5 transition-smooth"
          data-ocid="diary.mood_stats_toggle"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-lg">
              {todayMood ? getMoodEmoji(todayMood.mood) : "📊"}
            </span>
            <span className="text-sm font-display font-semibold text-foreground">
              Happiness Index
            </span>
            {todayMood && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold capitalize">
                {todayMood.mood}
              </span>
            )}
          </div>
          {statsOpen ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </button>
        <AnimatePresence initial={false}>
          {statsOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="px-4 pb-5 pt-2 border-t border-border/50">
                {history30.length === 0 ? (
                  <div
                    className="text-center py-6 space-y-1"
                    data-ocid="diary.mood_stats_empty"
                  >
                    <span className="text-3xl">😶</span>
                    <p className="text-sm font-semibold text-muted-foreground">
                      No mood data yet
                    </p>
                    <p className="text-xs text-muted-foreground/70">
                      Tap the 😊 icon to log your first mood.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <DonutChart data={chart7Data} label="Last 7 Days" />
                    <DonutChart data={chart30Data} label="Last 30 Days" />
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Editor card */}
      <motion.div
        layout
        className="bg-card/90 backdrop-blur-sm rounded-2xl border border-border shadow-card p-5 space-y-4"
        data-ocid="diary.editor"
      >
        <div className="space-y-1">
          <label
            htmlFor="diary-title"
            className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
          >
            Title <span className="font-normal normal-case">(optional)</span>
          </label>
          <input
            id="diary-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give this entry a title…"
            maxLength={100}
            className="w-full bg-input/50 border border-border rounded-xl px-4 py-2.5 text-sm font-display font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-smooth"
            data-ocid="diary.input"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="diary-body"
            className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
          >
            Entry
          </label>
          <textarea
            id="diary-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What's on your mind today? Write freely…"
            rows={10}
            className="w-full bg-input/50 border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-smooth resize-none leading-relaxed font-body"
            data-ocid="diary.textarea"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {body.length > 0 ? `${body.length} characters` : "Start writing…"}
          </p>
          <AnimatePresence mode="wait">
            {saved ? (
              <motion.div
                key="saved"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-xl"
              >
                ✓ Saved
              </motion.div>
            ) : (
              <motion.div
                key="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Button
                  type="button"
                  onClick={handleSave}
                  className="h-9 px-5 text-sm font-semibold rounded-xl"
                  data-ocid="diary.submit_button"
                >
                  {editingId ? "Update Entry" : "Save Entry"}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Past entries */}
      {pastEntries.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-display font-bold text-foreground/70 uppercase tracking-wider px-1">
            Past Entries
          </h2>
          <AnimatePresence initial={false}>
            {pastEntries.map((entry, idx) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                index={idx}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </section>
      )}

      {pastEntries.length === 0 && allEntries.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center py-10 space-y-2"
          data-ocid="diary.empty_state"
        >
          <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto" />
          <p className="text-sm font-semibold text-muted-foreground">
            Your diary is empty
          </p>
          <p className="text-xs text-muted-foreground/70">
            Write your first entry above and hit Save.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
