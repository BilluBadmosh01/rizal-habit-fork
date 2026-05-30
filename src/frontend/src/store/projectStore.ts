import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Project } from "../types";

interface ProjectStore {
  projects: Record<string, Project[]>; // userId -> projects

  addProject: (
    userId: string,
    name: string,
    description: string,
    body: string,
  ) => void;
  updateProject: (
    userId: string,
    projectId: string,
    updates: Partial<Project>,
  ) => void;
  deleteProject: (userId: string, projectId: string) => void;
  getProjects: (userId: string) => Project[];
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      projects: {},

      addProject: (userId, name, description, body) => {
        const now = new Date().toISOString();
        const newProject: Project = {
          id: crypto.randomUUID(),
          userId,
          name,
          description,
          body,
          progressReport: "",
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          projects: {
            ...state.projects,
            [userId]: [...(state.projects[userId] ?? []), newProject],
          },
        }));
      },

      updateProject: (userId, projectId, updates) => {
        set((state) => ({
          projects: {
            ...state.projects,
            [userId]: (state.projects[userId] ?? []).map((p) =>
              p.id === projectId
                ? { ...p, ...updates, updatedAt: new Date().toISOString() }
                : p,
            ),
          },
        }));
      },

      deleteProject: (userId, projectId) => {
        set((state) => ({
          projects: {
            ...state.projects,
            [userId]: (state.projects[userId] ?? []).filter(
              (p) => p.id !== projectId,
            ),
          },
        }));
      },

      getProjects: (userId) => {
        return get().projects[userId] ?? [];
      },
    }),
    {
      name: "rizal-project-store",
    },
  ),
);
