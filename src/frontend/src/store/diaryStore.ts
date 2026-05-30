import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DiaryEntry } from "../types";

interface DiaryStore {
  entries: Record<string, DiaryEntry[]>; // userId -> entries

  getEntries: (userId: string) => DiaryEntry[];
  getEntryByDate: (userId: string, date: string) => DiaryEntry | undefined;
  saveEntry: (entry: DiaryEntry) => void;
  deleteEntry: (userId: string, entryId: string) => void;
}

export const useDiaryStore = create<DiaryStore>()(
  persist(
    (set, get) => ({
      entries: {},

      getEntries: (userId: string) => {
        return (get().entries[userId] ?? []).sort(
          (a, b) => b.updatedAt - a.updatedAt,
        );
      },

      getEntryByDate: (userId: string, date: string) => {
        return (get().entries[userId] ?? []).find((e) => e.date === date);
      },

      saveEntry: (entry: DiaryEntry) => {
        set((state) => {
          const userEntries = state.entries[entry.userId] ?? [];
          const existing = userEntries.findIndex((e) => e.id === entry.id);
          const updated =
            existing >= 0
              ? userEntries.map((e) => (e.id === entry.id ? entry : e))
              : [...userEntries, entry];
          return {
            entries: {
              ...state.entries,
              [entry.userId]: updated,
            },
          };
        });
      },

      deleteEntry: (userId: string, entryId: string) => {
        set((state) => ({
          entries: {
            ...state.entries,
            [userId]: (state.entries[userId] ?? []).filter(
              (e) => e.id !== entryId,
            ),
          },
        }));
      },
    }),
    {
      name: "rizal-diary-data",
    },
  ),
);
