import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Circle, Flame, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { DifficultyLevel, Habit } from "../types";

interface HabitCardProps {
  habit: Habit;
  index: number;
  completed: boolean;
  progressValue: number | undefined;
  onToggle: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  onProgressChange: (id: string, value: number) => void;
}

const DIFFICULTY_STYLES: Record<
  DifficultyLevel,
  { badge: string; label: string; dot: string }
> = {
  easy: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    label: "Easy",
    dot: "bg-emerald-400",
  },
  medium: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    label: "Medium",
    dot: "bg-amber-400",
  },
  hard: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    label: "Hard",
    dot: "bg-rose-400",
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  Health: "bg-teal-50 text-teal-700 border-teal-200",
  Fitness: "bg-orange-50 text-orange-700 border-orange-200",
  Study: "bg-blue-50 text-blue-700 border-blue-200",
  Mindfulness: "bg-purple-50 text-purple-700 border-purple-200",
  Nutrition: "bg-green-50 text-green-700 border-green-200",
  Sleep: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Productivity: "bg-sky-50 text-sky-700 border-sky-200",
  Social: "bg-pink-50 text-pink-700 border-pink-200",
  Creativity: "bg-violet-50 text-violet-700 border-violet-200",
  Finance: "bg-yellow-50 text-yellow-700 border-yellow-200",
};

export function HabitCard({
  habit,
  index,
  completed,
  progressValue,
  onToggle,
  onDelete,
  onProgressChange,
}: HabitCardProps) {
  const diffStyle = DIFFICULTY_STYLES[habit.difficulty];
  const catStyle = habit.category
    ? (CATEGORY_COLORS[habit.category] ??
      "bg-muted text-muted-foreground border-border")
    : null;

  const progressPct =
    habit.hasQuantity && habit.targetQuantity && progressValue !== undefined
      ? Math.min(100, (progressValue / habit.targetQuantity) * 100)
      : 0;

  return (
    <motion.div
      data-ocid={`habit.item.${index + 1}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, scale: 0.95 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      layout
      className={`relative bg-card rounded-2xl border transition-smooth overflow-hidden ${
        completed
          ? "border-emerald-200/60 bg-gradient-to-br from-emerald-50/60 to-card shadow-subtle"
          : "border-border shadow-subtle hover:shadow-card"
      }`}
    >
      {/* Completion accent bar */}
      <AnimatePresence>
        {completed && (
          <motion.div
            key="accent"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            exit={{ scaleY: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-400 rounded-l-2xl origin-top"
          />
        )}
      </AnimatePresence>

      <div className="p-4 pl-5">
        <div className="flex items-start gap-3">
          {/* Circular checkbox (non-quantity only) */}
          {!habit.hasQuantity && (
            <motion.button
              type="button"
              data-ocid={`habit.checkbox.${index + 1}`}
              onClick={() => onToggle(habit.id)}
              className="mt-0.5 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
              aria-label={completed ? "Mark incomplete" : "Mark complete"}
              whileTap={{ scale: 0.85 }}
            >
              <AnimatePresence mode="wait">
                {completed ? (
                  <motion.span
                    key="checked"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  >
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="unchecked"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                  >
                    <Circle className="w-6 h-6 text-muted-foreground hover:text-primary transition-colors" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          )}

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Title row */}
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`font-semibold text-sm leading-snug transition-smooth ${
                  completed && !habit.hasQuantity
                    ? "line-through text-muted-foreground"
                    : "text-foreground"
                }`}
              >
                {habit.name}
              </span>

              {/* Streak badge */}
              {habit.streak > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-0.5 bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold rounded-full px-1.5 py-0.5"
                >
                  <Flame className="w-2.5 h-2.5" />
                  {habit.streak}
                </motion.span>
              )}
            </div>

            {/* Tags row */}
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <Badge
                variant="outline"
                className={`text-[10px] px-2 py-0 h-5 font-semibold rounded-full border ${diffStyle.badge}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full mr-1 ${diffStyle.dot}`}
                />
                {diffStyle.label}
              </Badge>

              {catStyle && (
                <Badge
                  variant="outline"
                  className={`text-[10px] px-2 py-0 h-5 font-medium rounded-full border ${catStyle}`}
                >
                  {habit.category}
                </Badge>
              )}

              {habit.reminderTime && (
                <span className="text-[10px] text-muted-foreground">
                  ⏰ {habit.reminderTime}
                </span>
              )}
            </div>

            {/* Quantity progress */}
            {habit.hasQuantity && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    data-ocid={`habit.progress_input.${index + 1}`}
                    min={0}
                    value={progressValue ?? ""}
                    placeholder="0"
                    onChange={(e) =>
                      onProgressChange(habit.id, Number(e.target.value))
                    }
                    className="w-20 h-8 text-sm rounded-xl text-center font-semibold border-input bg-background"
                    aria-label={`Progress for ${habit.name}`}
                  />
                  <span className="text-xs text-muted-foreground font-medium">
                    / {habit.targetQuantity} {habit.unit}
                  </span>
                  <AnimatePresence>
                    {completed && (
                      <motion.span
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                {/* Mini progress bar */}
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${completed ? "bg-emerald-400" : "bg-primary"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Delete button */}
          <button
            type="button"
            data-ocid={`habit.delete_button.${index + 1}`}
            onClick={() => onDelete(habit.id, habit.name)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth flex-shrink-0 opacity-40 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
            aria-label={`Delete ${habit.name}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
