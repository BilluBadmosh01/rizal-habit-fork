import { AnimatePresence } from "motion/react";
import type { Habit } from "../types";
import { EmptyState } from "./EmptyState";
import { HabitCard } from "./HabitCard";

interface HabitListProps {
  habits: Habit[];
  isCompletedToday: (id: string) => boolean;
  progressValues: Record<string, number>;
  onToggle: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  onProgressChange: (id: string, value: number) => void;
  onAddFirst: () => void;
}

export function HabitList({
  habits,
  isCompletedToday,
  progressValues,
  onToggle,
  onDelete,
  onProgressChange,
  onAddFirst,
}: HabitListProps) {
  if (habits.length === 0) {
    return <EmptyState onAdd={onAddFirst} />;
  }

  // Sort: incomplete first, then completed (so done habits sink gracefully)
  const sorted = [...habits].sort((a, b) => {
    const aD = isCompletedToday(a.id) ? 1 : 0;
    const bD = isCompletedToday(b.id) ? 1 : 0;
    return aD - bD;
  });

  return (
    <div className="space-y-3" data-ocid="habit.list">
      <AnimatePresence initial={false}>
        {sorted.map((habit, i) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            index={i}
            completed={isCompletedToday(habit.id)}
            progressValue={progressValues[habit.id]}
            onToggle={onToggle}
            onDelete={onDelete}
            onProgressChange={onProgressChange}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
