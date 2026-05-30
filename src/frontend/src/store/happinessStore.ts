import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MoodEntry, MoodType } from "../types";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

interface HappinessStore {
  moodEntries: Record<string, MoodEntry[]>; // userId -> entries

  logMood: (userId: string, mood: MoodType) => void;
  getMoodForDate: (userId: string, date: string) => MoodEntry | undefined;
  getMoodHistory: (userId: string, days: number) => MoodEntry[];
  getTodayMood: (userId: string) => MoodEntry | undefined;
}

export const useHappinessStore = create<HappinessStore>()(
  persist(
    (set, get) => ({
      moodEntries: {},

      logMood: (userId, mood) => {
        const today = todayISO();
        const newEntry: MoodEntry = { userId, date: today, mood };
        set((state) => {
          const existing = state.moodEntries[userId] ?? [];
          const filtered = existing.filter((e) => e.date !== today);
          return {
            moodEntries: {
              ...state.moodEntries,
              [userId]: [...filtered, newEntry],
            },
          };
        });
      },

      getMoodForDate: (userId, date) => {
        return (get().moodEntries[userId] ?? []).find((e) => e.date === date);
      },

      getMoodHistory: (userId, days) => {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days + 1);
        const cutoffStr = cutoff.toISOString().slice(0, 10);
        return (get().moodEntries[userId] ?? []).filter(
          (e) => e.date >= cutoffStr,
        );
      },

      getTodayMood: (userId) => {
        const today = todayISO();
        return (get().moodEntries[userId] ?? []).find((e) => e.date === today);
      },
    }),
    {
      name: "rizal-happiness-store",
    },
  ),
);
