import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Habit, HabitCompletion } from "../types";

interface HabitStore {
  habits: Record<string, Habit[]>; // userId -> habits
  completions: Record<string, HabitCompletion[]>; // userId -> completions

  // Habits
  getHabits: (userId: string) => Habit[];
  addHabit: (habit: Habit) => void;
  updateHabit: (
    userId: string,
    habitId: string,
    updates: Partial<Habit>,
  ) => void;
  deleteHabit: (userId: string, habitId: string) => void;

  // Completions
  getCompletions: (userId: string) => HabitCompletion[];
  addCompletion: (completion: HabitCompletion) => void;
  removeCompletion: (userId: string, completionId: string) => void;
  getCompletionByDate: (
    userId: string,
    habitId: string,
    date: string,
  ) => HabitCompletion | undefined;
  getCompletionsByDateRange: (
    userId: string,
    startDate: string,
    endDate: string,
  ) => HabitCompletion[];
}

export const useHabitStore = create<HabitStore>()(
  persist(
    (set, get) => ({
      habits: {},
      completions: {},

      getHabits: (userId: string) => {
        return get().habits[userId] ?? [];
      },

      addHabit: (habit: Habit) => {
        set((state) => ({
          habits: {
            ...state.habits,
            [habit.userId]: [...(state.habits[habit.userId] ?? []), habit],
          },
        }));
      },

      updateHabit: (
        userId: string,
        habitId: string,
        updates: Partial<Habit>,
      ) => {
        set((state) => ({
          habits: {
            ...state.habits,
            [userId]: (state.habits[userId] ?? []).map((h) =>
              h.id === habitId ? { ...h, ...updates } : h,
            ),
          },
        }));
      },

      deleteHabit: (userId: string, habitId: string) => {
        set((state) => ({
          habits: {
            ...state.habits,
            [userId]: (state.habits[userId] ?? []).filter(
              (h) => h.id !== habitId,
            ),
          },
          completions: {
            ...state.completions,
            [userId]: (state.completions[userId] ?? []).filter(
              (c) => c.habitId !== habitId,
            ),
          },
        }));
      },

      getCompletions: (userId: string) => {
        return get().completions[userId] ?? [];
      },

      addCompletion: (completion: HabitCompletion) => {
        set((state) => ({
          completions: {
            ...state.completions,
            [completion.userId]: [
              ...(state.completions[completion.userId] ?? []),
              completion,
            ],
          },
        }));
      },

      removeCompletion: (userId: string, completionId: string) => {
        set((state) => ({
          completions: {
            ...state.completions,
            [userId]: (state.completions[userId] ?? []).filter(
              (c) => c.id !== completionId,
            ),
          },
        }));
      },

      getCompletionByDate: (userId: string, habitId: string, date: string) => {
        return (get().completions[userId] ?? []).find(
          (c) => c.habitId === habitId && c.date === date,
        );
      },

      getCompletionsByDateRange: (
        userId: string,
        startDate: string,
        endDate: string,
      ) => {
        return (get().completions[userId] ?? []).filter(
          (c) => c.date >= startDate && c.date <= endDate,
        );
      },
    }),
    {
      name: "rizal-habit-data",
    },
  ),
);
