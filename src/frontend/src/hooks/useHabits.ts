import { format } from "date-fns";
import { useCallback } from "react";
import { useHabitStore } from "../store/habitStore";
import { useUserStore } from "../store/userStore";
import type {
  ConditionType,
  DifficultyLevel,
  Habit,
  HabitCompletion,
} from "../types";
import { DIFFICULTY_POINTS } from "../types";
import { useRanking } from "./useRanking";

interface AddHabitInput {
  name: string;
  difficulty: DifficultyLevel;
  hasQuantity: boolean;
  targetQuantity?: number;
  unit?: string;
  condition?: ConditionType;
  category?: string;
  reminderTime?: string;
}

function todayStr(): string {
  return format(new Date(), "yyyy-MM-dd");
}

function isConditionMet(
  condition: ConditionType,
  current: number,
  target: number,
): boolean {
  if (condition === "at_least") return current >= target;
  // Guard: value===0 is a false positive for no_more_than (0 ≤ any positive target)
  if (condition === "no_more_than") return current > 0 && current <= target;
  if (condition === "exactly") return current === target;
  return false;
}

export function useHabits() {
  const store = useHabitStore();
  const userStore = useUserStore();
  const { addPoints, removePoints } = useRanking();
  const activeUser = userStore.getActiveUser();
  const userId = activeUser?.id ?? "";

  const habits = store.getHabits(userId);
  const completions = store.getCompletions(userId);
  const today = todayStr();

  const getTodayCompletions = useCallback(() => {
    return completions.filter((c) => c.date === today);
  }, [completions, today]);

  const isHabitCompletedToday = useCallback(
    (habitId: string) => {
      const completion = store.getCompletionByDate(userId, habitId, today);
      if (!completion) return false;
      // For quantity habits, also verify the condition is actually met
      const habit = habits.find((h) => h.id === habitId);
      if (habit?.hasQuantity) {
        const target = habit.targetQuantity ?? 1;
        const condition = habit.condition ?? "at_least";
        return isConditionMet(condition, completion.quantityValue ?? 0, target);
      }
      return true;
    },
    [store, userId, today, habits],
  );

  const addHabit = useCallback(
    (input: AddHabitInput) => {
      if (!userId) return;
      const habit: Habit = {
        id: `habit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        userId,
        name: input.name.trim(),
        difficulty: input.difficulty,
        hasQuantity: input.hasQuantity,
        targetQuantity: input.targetQuantity,
        unit: input.unit,
        condition: input.condition,
        category: input.category,
        reminderTime: input.reminderTime,
        createdAt: Date.now(),
        streak: 0,
      };
      store.addHabit(habit);
    },
    [store, userId],
  );

  const deleteHabit = useCallback(
    (habitId: string) => {
      if (!userId) return;
      // Remove points if completed today
      const habit = habits.find((h) => h.id === habitId);
      const wasCompletedToday = isHabitCompletedToday(habitId);
      if (habit && wasCompletedToday) {
        removePoints(DIFFICULTY_POINTS[habit.difficulty]);
      }
      store.deleteHabit(userId, habitId);
    },
    [store, userId, habits, isHabitCompletedToday, removePoints],
  );

  const toggleComplete = useCallback(
    (habitId: string) => {
      if (!userId) return;
      const habit = habits.find((h) => h.id === habitId);
      if (!habit || habit.hasQuantity) return;

      const existing = store.getCompletionByDate(userId, habitId, today);

      if (existing) {
        // Unmark
        store.removeCompletion(userId, existing.id);
        removePoints(DIFFICULTY_POINTS[habit.difficulty]);
        // Update streak (simplified: reset if uncompleting today)
        store.updateHabit(userId, habitId, {
          streak: Math.max(0, habit.streak - 1),
        });
      } else {
        // Mark complete
        const completion: HabitCompletion = {
          id: `comp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          habitId,
          userId,
          date: today,
          completedAt: Date.now(),
        };
        store.addCompletion(completion);
        addPoints(DIFFICULTY_POINTS[habit.difficulty]);

        // Update streak
        const yesterday = format(new Date(Date.now() - 86400000), "yyyy-MM-dd");
        const hadYesterday = !!store.getCompletionByDate(
          userId,
          habitId,
          yesterday,
        );
        store.updateHabit(userId, habitId, {
          streak: hadYesterday ? habit.streak + 1 : 1,
          lastCompletedDate: today,
        });
      }
    },
    [store, userId, habits, today, addPoints, removePoints],
  );

  const updateProgress = useCallback(
    (habitId: string, value: number) => {
      if (!userId) return;
      const habit = habits.find((h) => h.id === habitId);
      if (!habit || !habit.hasQuantity) return;

      const target = habit.targetQuantity ?? 1;
      const condition = habit.condition ?? "at_least";
      const shouldComplete = isConditionMet(condition, value, target);
      const existing = store.getCompletionByDate(userId, habitId, today);

      if (!existing) {
        // Always create a completion record to persist the quantity value
        const completion: HabitCompletion = {
          id: `comp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          habitId,
          userId,
          date: today,
          completedAt: Date.now(),
          quantityValue: value,
        };
        store.addCompletion(completion);

        if (shouldComplete) {
          addPoints(DIFFICULTY_POINTS[habit.difficulty]);
          const yesterday = format(
            new Date(Date.now() - 86400000),
            "yyyy-MM-dd",
          );
          const hadYesterday = !!store.getCompletionByDate(
            userId,
            habitId,
            yesterday,
          );
          store.updateHabit(userId, habitId, {
            streak: hadYesterday ? habit.streak + 1 : 1,
            lastCompletedDate: today,
          });
        }
      } else {
        // Update the existing completion's quantity value
        const wasComplete = isConditionMet(
          condition,
          existing.quantityValue ?? 0,
          target,
        );
        store.removeCompletion(userId, existing.id);
        const updated: HabitCompletion = { ...existing, quantityValue: value };
        store.addCompletion(updated);

        if (shouldComplete && !wasComplete) {
          // Newly satisfied condition — award points and update streak
          addPoints(DIFFICULTY_POINTS[habit.difficulty]);
          const yesterday = format(
            new Date(Date.now() - 86400000),
            "yyyy-MM-dd",
          );
          // Temporarily remove the completion we just re-added to use getCompletionByDate for yesterday
          const hadYesterday = !!store.getCompletionByDate(
            userId,
            habitId,
            yesterday,
          );
          store.updateHabit(userId, habitId, {
            streak: hadYesterday ? habit.streak + 1 : 1,
            lastCompletedDate: today,
          });
        } else if (!shouldComplete && wasComplete) {
          // Condition no longer met — remove points
          removePoints(DIFFICULTY_POINTS[habit.difficulty]);
        }
      }
    },
    [store, userId, habits, today, addPoints, removePoints],
  );

  return {
    habits,
    completions,
    getTodayCompletions,
    isHabitCompletedToday,
    addHabit,
    deleteHabit,
    toggleComplete,
    updateProgress,
  };
}
