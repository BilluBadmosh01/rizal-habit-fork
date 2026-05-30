import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format, subDays } from "date-fns";
import { motion } from "motion/react";
import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { HabitStatCard } from "../components/HabitStatCard";
import { useHabitStore } from "../store/habitStore";
import { useUserStore } from "../store/userStore";

type ViewMode = "7" | "30";

/* ── Summary donut (overall) ─────────────────────────── */
function SummaryDonut({ percentage }: { percentage: number }) {
  const safePct = Number.isFinite(percentage)
    ? Math.max(0, Math.min(100, percentage))
    : 0;
  const data = [{ value: safePct }, { value: Math.max(0, 100 - safePct) }];
  return (
    <div className="w-[80px] h-[80px] flex-shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={27}
            outerRadius={38}
            startAngle={90}
            endAngle={-270}
            dataKey="value"
            strokeWidth={0}
          >
            <Cell fill="oklch(0.52 0.22 240)" />
            <Cell fill="oklch(0.92 0.04 220)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ── Main page ───────────────────────────────────────── */
export function StatsPage() {
  const [view, setView] = useState<ViewMode>("7");
  const activeUserId = useUserStore((s) => s.activeUserId) ?? "";
  const habits = useHabitStore((s) => s.habits[activeUserId] ?? []);
  const store = useHabitStore();

  const days = Number(view);
  const today = format(new Date(), "yyyy-MM-dd");
  const startDate = format(subDays(new Date(), days - 1), "yyyy-MM-dd");

  const completions =
    habits.length > 0
      ? store.getCompletionsByDateRange(activeUserId, startDate, today)
      : [];

  /* Per-habit stats, sorted descending by % */
  const habitStats = habits
    .map((habit) => {
      const completed = completions.filter(
        (c) => c.habitId === habit.id,
      ).length;
      const pct = days > 0 ? Math.round((completed / days) * 100) : 0;
      return { habit, completed, pct: Number.isFinite(pct) ? pct : 0 };
    })
    .sort((a, b) => b.pct - a.pct);

  /* Summary metrics — all safe for empty habits array */
  const totalHabits = habits.length;
  const overallDone = completions.length;
  const overallPossible = totalHabits > 0 ? totalHabits * days : 0;
  const avgPct =
    overallPossible > 0
      ? Math.min(100, Math.round((overallDone / overallPossible) * 100))
      : 0;
  const maxStreak =
    habits.length > 0
      ? habits.reduce(
          (max, h) =>
            Math.max(max, Number.isFinite(h.streak) ? (h.streak ?? 0) : 0),
          0,
        )
      : 0;

  return (
    <div data-ocid="stats.page">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pt-2">
        <h1 className="text-2xl font-display font-bold text-foreground">
          Statistics
        </h1>
        <Tabs value={view} onValueChange={(v) => setView(v as ViewMode)}>
          <TabsList className="rounded-xl h-8">
            <TabsTrigger
              data-ocid="stats.week_tab"
              value="7"
              className="text-xs rounded-lg h-6 px-3"
            >
              7 days
            </TabsTrigger>
            <TabsTrigger
              data-ocid="stats.month_tab"
              value="30"
              className="text-xs rounded-lg h-6 px-3"
            >
              30 days
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Summary bar */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-card rounded-2xl shadow-card border border-border p-5 mb-5"
        data-ocid="stats.summary_card"
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Last {days} days
        </p>
        <div className="flex items-center gap-5">
          <SummaryDonut percentage={avgPct} />
          <div className="flex-1 min-w-0">
            <p className="text-4xl font-display font-bold text-foreground leading-none">
              {Number.isFinite(avgPct) ? avgPct : 0}%
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              avg. completion
            </p>
            <div className="flex gap-4 mt-3">
              <div>
                <p className="text-lg font-display font-bold text-foreground leading-none">
                  {Number(totalHabits) || 0}
                </p>
                <p className="text-[11px] text-muted-foreground">habits</p>
              </div>
              <div>
                <p className="text-lg font-display font-bold text-foreground leading-none">
                  {Number(overallDone) || 0}
                </p>
                <p className="text-[11px] text-muted-foreground">completions</p>
              </div>
              <div>
                <p className="text-lg font-display font-bold text-foreground leading-none flex items-center gap-0.5">
                  {maxStreak > 0 && <span>🔥</span>}
                  {Number(maxStreak) || 0}
                </p>
                <p className="text-[11px] text-muted-foreground">best streak</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Per-habit cards */}
      {habits.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="stats.empty_state"
          className="text-center py-16"
        >
          <div className="text-5xl mb-3">📊</div>
          <p className="font-semibold text-foreground mb-1 text-lg">
            No habits tracked yet
          </p>
          <p className="text-sm text-muted-foreground">
            Add habits from the Home tab to see your statistics here.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-3" data-ocid="stats.habit_list">
          {habitStats.filter(Boolean).map(({ habit, completed, pct }, i) => (
            <HabitStatCard
              key={habit.id}
              habit={habit}
              completed={completed}
              totalDays={days}
              percentage={pct}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}
