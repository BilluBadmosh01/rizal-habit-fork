import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ChevronRight, Flame, Star } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AddHabitSheet } from "../components/AddHabitSheet";
import { HabitList } from "../components/HabitList";
import { useHabits } from "../hooks/useHabits";
import { useRanking } from "../hooks/useRanking";
import { useHabitStore } from "../store/habitStore";
import { useUserStore } from "../store/userStore";
import { RANK_BG_COLORS, RANK_COLORS } from "../types";

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function HomePage() {
  const {
    habits,
    isHabitCompletedToday,
    toggleComplete,
    updateProgress,
    deleteHabit,
  } = useHabits();
  const { getProgressToNextRank, getCurrentRank } = useRanking();
  const activeUser = useUserStore((s) => s.getActiveUser());
  const [sheetOpen, setSheetOpen] = useState(false);
  const store = useHabitStore();
  const completions = store.getCompletions(activeUser?.id ?? "");
  const today = format(new Date(), "yyyy-MM-dd");

  // Derive initial/synced progress values from persisted completions
  const storedProgressValues = useMemo(() => {
    const map: Record<string, number> = {};
    for (const habit of habits) {
      if (!habit.hasQuantity) continue;
      const completion = completions.find(
        (c) => c.habitId === habit.id && c.date === today,
      );
      if (completion?.quantityValue !== undefined) {
        map[habit.id] = completion.quantityValue;
      }
    }
    return map;
  }, [completions, habits, today]);

  const [progressValues, setProgressValues] = useState<Record<string, number>>(
    {},
  );

  const completedCount = habits.filter((h) =>
    isHabitCompletedToday(h.id),
  ).length;
  const totalCount = habits.length;
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const rank = getCurrentRank();
  const {
    nextRank,
    currentPoints,
    pointsNeeded,
    progressPct: rankPct,
  } = getProgressToNextRank();
  const firstName = activeUser?.name?.split(" ")[0] ?? "Friend";

  // Merge persisted store values with any in-session overrides
  const mergedProgressValues = { ...storedProgressValues, ...progressValues };

  const handleProgressChange = (habitId: string, value: number) => {
    setProgressValues((p) => ({ ...p, [habitId]: value }));
    updateProgress(habitId, value);
  };

  const handleDelete = (habitId: string, name: string) => {
    if (window.confirm(`Delete "${name}"?`)) {
      deleteHabit(habitId);
      toast.success("Habit removed");
    }
  };

  return (
    <>
      {/* Date + Greeting header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="pt-2 mb-5"
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-0.5">
          {format(new Date(), "EEEE, MMMM d")}
        </p>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-display font-bold text-foreground leading-tight">
            {getGreeting()}, {firstName}! 👋
          </h1>
          {/* Compact rank badge */}
          <Link
            to="/ranking"
            data-ocid="home.rank_badge_link"
            className={`flex items-center gap-1.5 rounded-2xl px-3 py-1.5 border shadow-subtle flex-shrink-0 transition-smooth hover:shadow-card ${RANK_BG_COLORS[rank]} border-border`}
          >
            <Star
              className={`w-3.5 h-3.5 ${RANK_COLORS[rank]}`}
              strokeWidth={2.5}
            />
            <span className={`text-xs font-bold ${RANK_COLORS[rank]}`}>
              {rank}
            </span>
            <ChevronRight className="w-3 h-3 text-muted-foreground" />
          </Link>
        </div>

        {/* Points summary */}
        <div className="flex items-center gap-3 mt-2">
          <span className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {currentPoints}
            </span>{" "}
            pts
            {nextRank && (
              <span>
                {" "}
                ·{" "}
                <span className="font-semibold text-foreground">
                  {pointsNeeded}
                </span>{" "}
                to {nextRank}
              </span>
            )}
          </span>
        </div>
      </motion.div>

      {/* Daily progress card */}
      {totalCount > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="bg-card border border-border rounded-2xl shadow-subtle px-4 py-3 mb-5"
          data-ocid="home.progress_card"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-semibold text-foreground">
                Today's Progress
              </span>
            </div>
            <span className="text-sm font-bold text-primary">
              {completedCount}/{totalCount}
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <motion.div
              className={`h-full rounded-full transition-smooth ${
                progressPct === 100 ? "bg-emerald-400" : "bg-primary"
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
            />
          </div>
          {progressPct === 100 && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-emerald-600 font-semibold mt-2 text-center"
            >
              🎉 All habits complete! Amazing work!
            </motion.p>
          )}

          {/* Rank progress bar */}
          {nextRank && (
            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-muted-foreground">
                  Rank progress
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {rankPct}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${RANK_BG_COLORS[rank].replace("bg-", "bg-").replace("/10", "")} bg-primary/70`}
                  initial={{ width: 0 }}
                  animate={{ width: `${rankPct}%` }}
                  transition={{ duration: 0.7, ease: "easeOut", delay: 0.3 }}
                />
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Habits list */}
      <HabitList
        habits={habits}
        isCompletedToday={isHabitCompletedToday}
        progressValues={mergedProgressValues}
        onToggle={toggleComplete}
        onDelete={handleDelete}
        onProgressChange={handleProgressChange}
        onAddFirst={() => setSheetOpen(true)}
      />

      {/* FAB */}
      {totalCount > 0 && (
        <motion.button
          type="button"
          data-ocid="habit.add_button"
          onClick={() => setSheetOpen(true)}
          className="fixed bottom-20 right-5 w-14 h-14 rounded-2xl bg-primary shadow-elevated flex items-center justify-center text-primary-foreground z-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Add new habit"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            delay: 0.4,
            type: "spring",
            stiffness: 320,
            damping: 22,
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6"
            aria-hidden="true"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </motion.button>
      )}

      {/* Add Habit Bottom Sheet */}
      <AddHabitSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}
