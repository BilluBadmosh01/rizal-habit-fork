import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { RankLevel, UserProfile } from "../types";

interface UserStore {
  users: UserProfile[];
  activeUserId: string | null;
  createUser: (name: string) => UserProfile;
  switchUser: (userId: string) => void;
  updateUser: (userId: string, updates: Partial<UserProfile>) => void;
  getActiveUser: () => UserProfile | null;
  removeUser: (userId: string) => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      users: [],
      activeUserId: null,

      createUser: (name: string) => {
        const newUser: UserProfile = {
          id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          name: name.trim(),
          totalPoints: 0,
          rank: "Bronze" as RankLevel,
          createdAt: Date.now(),
        };
        set((state) => ({
          users: [...state.users, newUser],
          activeUserId: newUser.id,
        }));
        return newUser;
      },

      switchUser: (userId: string) => {
        set({ activeUserId: userId });
      },

      updateUser: (userId: string, updates: Partial<UserProfile>) => {
        set((state) => ({
          users: state.users.map((u) =>
            u.id === userId ? { ...u, ...updates } : u,
          ),
        }));
      },

      getActiveUser: () => {
        const { users, activeUserId } = get();
        return users.find((u) => u.id === activeUserId) ?? null;
      },

      removeUser: (userId: string) => {
        set((state) => ({
          users: state.users.filter((u) => u.id !== userId),
          activeUserId:
            state.activeUserId === userId ? null : state.activeUserId,
        }));
      },
    }),
    {
      name: "rizal-habit-users",
    },
  ),
);
