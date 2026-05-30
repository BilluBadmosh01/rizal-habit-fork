import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TodoPriority, TodoTask } from "../types";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function tomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

interface TodoStore {
  tasks: Record<string, TodoTask[]>; // userId -> tasks

  addTask: (userId: string, text: string, priority: TodoPriority) => void;
  toggleTask: (userId: string, taskId: string) => void;
  postponeTask: (userId: string, taskId: string) => void;
  deleteTask: (userId: string, taskId: string) => void;
  cleanupMidnight: (userId: string) => void;
  getTasksForToday: (userId: string) => TodoTask[];
}

export const useTodoStore = create<TodoStore>()(
  persist(
    (set, get) => ({
      tasks: {},

      addTask: (userId, text, priority) => {
        const newTask: TodoTask = {
          id: crypto.randomUUID(),
          userId,
          text,
          priority,
          completed: false,
          postponed: false,
          createdDate: todayISO(),
        };
        set((state) => ({
          tasks: {
            ...state.tasks,
            [userId]: [...(state.tasks[userId] ?? []), newTask],
          },
        }));
      },

      toggleTask: (userId, taskId) => {
        set((state) => ({
          tasks: {
            ...state.tasks,
            [userId]: (state.tasks[userId] ?? []).map((t) =>
              t.id === taskId ? { ...t, completed: !t.completed } : t,
            ),
          },
        }));
      },

      postponeTask: (userId, taskId) => {
        set((state) => ({
          tasks: {
            ...state.tasks,
            [userId]: (state.tasks[userId] ?? []).map((t) =>
              t.id === taskId
                ? { ...t, postponed: true, postponedUntil: tomorrowISO() }
                : t,
            ),
          },
        }));
      },

      deleteTask: (userId, taskId) => {
        set((state) => ({
          tasks: {
            ...state.tasks,
            [userId]: (state.tasks[userId] ?? []).filter(
              (t) => t.id !== taskId,
            ),
          },
        }));
      },

      cleanupMidnight: (userId) => {
        const today = todayISO();
        set((state) => ({
          tasks: {
            ...state.tasks,
            [userId]: (state.tasks[userId] ?? []).filter(
              (t) =>
                // Keep if completed, postponed, or created today
                t.completed || t.postponed || t.createdDate >= today,
            ),
          },
        }));
      },

      getTasksForToday: (userId) => {
        const today = todayISO();
        const allTasks = get().tasks[userId] ?? [];
        return allTasks.filter(
          (t) =>
            t.createdDate === today ||
            (t.postponed &&
              t.postponedUntil != null &&
              t.postponedUntil <= today),
        );
      },
    }),
    {
      name: "rizal-todo-store",
    },
  ),
);
