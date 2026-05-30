import { motion } from "motion/react";
import type React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import type { Habit } from "../types";

interface HabitStatCardProps {
  habit: Habit;
  completed: number;
  totalDays: number;
  percentage: number;
  index: number;
}

const FILL_COLORS = [
  "oklch(0.52 0.22 240)",
  "oklch(0.6 0.18 150)",
  "oklch(0.68 0.18 260)",
  "oklch(0.72 0.16 45)",
  "oklch(0.64 0.12 30)",
];

const DIFFICULTY_BADGE: Record<string, { label: string; cls: string }> = {
  easy: { label: "Easy", cls: "bg-emerald-100 text-emerald-700" },
  medium: { label: "Medium", cls: "bg-amber-100 text-amber-700" },
  hard: { label: "Hard", cls: "bg-rose-100 text-rose-700" },
};

function makeCenterLabel(percentage: number) {
  // Recharts calls this as a render function with a merged props object.
  // viewBox may be absent; cx/cy may be top-level or nested — handle both.
  return function CenterLabel(
    props: Record<string, unknown>,
  ): React.ReactElement {
    const vb = props.viewBox as { cx?: number; cy?: number } | undefined;
    const rawCx = typeof props.cx === "number" ? props.cx : vb?.cx;
    const rawCy = typeof props.cy === "number" ? props.cy : vb?.cy;
    const cx = Number.isFinite(rawCx) ? (rawCx as number) : 50;
    const cy = Number.isFinite(rawCy) ? (rawCy as number) : 50;
    const safePct = Number.isFinite(percentage)
      ? Math.max(0, Math.min(100, percentage))
      : 0;
    return (
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
        <tspan
          x={cx}
          dy="-4"
          fontSize={safePct === 100 ? 13 : 15}
          fontWeight={700}
          fill="oklch(0.22 0 0)"
        >
          {safePct}%
        </tspan>
        <tspan x={cx} dy="16" fontSize={9} fill="oklch(0.55 0 0)">
          done
        </tspan>
      </text>
    );
  };
}

export function HabitStatCard({
  habit,
  completed,
  totalDays,
  percentage,
  index,
}: HabitStatCardProps) {
  const fillColor = FILL_COLORS[index % FILL_COLORS.length];
  const badge = DIFFICULTY_BADGE[habit.difficulty];
  const safePct = Number.isFinite(percentage)
    ? Math.max(0, Math.min(100, percentage))
    : 0;
  const safeCompleted = Number.isFinite(completed) ? completed : 0;
  const safeStreak = Number.isFinite(habit.streak) ? habit.streak : 0;

  const chartData = [
    { name: "Completed", value: safePct },
    { name: "Remaining", value: 100 - safePct },
  ];

  return (
    <motion.div
      data-ocid={`stats.habit_card.${index + 1}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35, ease: "easeOut" }}
      className="bg-card rounded-2xl shadow-subtle border border-border p-4 flex items-center gap-4"
    >
      {/* Donut chart */}
      <div className="flex-shrink-0 w-[100px] h-[100px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={33}
              outerRadius={47}
              startAngle={90}
              endAngle={-270}
              dataKey="value"
              strokeWidth={0}
              labelLine={false}
              label={makeCenterLabel(safePct)}
            >
              <Cell key="completed" fill={fillColor} />
              <Cell key="remaining" fill="oklch(0.92 0.04 220)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-semibold text-foreground text-sm truncate leading-tight">
            {habit.name}
          </p>
          {badge && (
            <span
              className={`flex-shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${badge.cls}`}
            >
              {badge.label}
            </span>
          )}
        </div>

        {habit.category && (
          <p className="text-[11px] text-muted-foreground mb-1.5">
            {habit.category}
          </p>
        )}

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>
            <span className="font-semibold text-foreground">
              {safeCompleted}
            </span>
            /{totalDays} days
          </span>
          {safeStreak > 0 && (
            <span className="flex items-center gap-0.5">
              🔥
              <span className="font-semibold text-foreground">
                {safeStreak}
              </span>{" "}
              streak
            </span>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: fillColor }}
            initial={{ width: 0 }}
            animate={{ width: `${safePct}%` }}
            transition={{ duration: 0.8, delay: index * 0.06, ease: "easeOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
}
