export type DifficultyLevel = "easy" | "medium" | "hard";
export type ConditionType = "at_least" | "no_more_than" | "exactly";

export type RankLevel =
  | "Bronze"
  | "Silver"
  | "Gold"
  | "Platinum"
  | "Diamond"
  | "Heroic"
  | "Rizal";

export interface Habit {
  id: string;
  userId: string;
  name: string;
  difficulty: DifficultyLevel;
  hasQuantity: boolean;
  targetQuantity?: number;
  unit?: string;
  condition?: ConditionType;
  category?: string;
  reminderTime?: string;
  createdAt: number;
  streak: number;
  lastCompletedDate?: string; // ISO date string YYYY-MM-DD
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  userId: string;
  date: string; // ISO date string YYYY-MM-DD
  completedAt: number;
  quantityValue?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  totalPoints: number;
  rank: RankLevel;
  lastDecayDate?: string; // YYYY-MM
  createdAt: number;
}

export const DIFFICULTY_POINTS: Record<DifficultyLevel, number> = {
  easy: 5,
  medium: 7,
  hard: 10,
};

export const RANK_ORDER: RankLevel[] = [
  "Bronze",
  "Silver",
  "Gold",
  "Platinum",
  "Diamond",
  "Heroic",
  "Rizal",
];

export const RANK_THRESHOLDS: Record<RankLevel, number> = {
  Bronze: 0,
  Silver: 300,
  Gold: 600,
  Platinum: 900,
  Diamond: 1200,
  Heroic: 1500,
  Rizal: 1900, // Heroic→Rizal requires 400 pts (1500+400)
};

export const RANK_COLORS: Record<RankLevel, string> = {
  Bronze: "text-amber-700",
  Silver: "text-slate-500",
  Gold: "text-yellow-500",
  Platinum: "text-cyan-600",
  Diamond: "text-blue-500",
  Heroic: "text-purple-600",
  Rizal: "text-accent",
};

export const RANK_BG_COLORS: Record<RankLevel, string> = {
  Bronze: "bg-[oklch(0.93_0.06_60)]",
  Silver: "bg-[oklch(0.93_0.01_240)]",
  Gold: "bg-[oklch(0.94_0.08_85)]",
  Platinum: "bg-[oklch(0.92_0.06_195)]",
  Diamond: "bg-[oklch(0.92_0.06_240)]",
  Heroic: "bg-[oklch(0.92_0.06_290)]",
  Rizal: "bg-accent/10",
};

export const CATEGORIES = [
  "Health",
  "Fitness",
  "Study",
  "Mindfulness",
  "Nutrition",
  "Sleep",
  "Productivity",
  "Social",
  "Creativity",
  "Finance",
];

export const UNITS = [
  "times",
  "liters",
  "hours",
  "minutes",
  "steps",
  "pages",
  "km",
  "reps",
  "sets",
];
export interface DiaryEntry {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
}

// ─── To-Do ───────────────────────────────────────────────────────────────────
export type TodoPriority = "low" | "medium" | "high";

export interface TodoTask {
  id: string;
  userId: string;
  text: string;
  priority: TodoPriority;
  completed: boolean;
  postponed: boolean;
  createdDate: string; // YYYY-MM-DD
  postponedUntil?: string; // YYYY-MM-DD
}

// ─── Project Planner ─────────────────────────────────────────────────────────
export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string;
  body: string; // HTML from rich text editor
  progressReport: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Happiness Index ──────────────────────────────────────────────────────────
export type MoodType = "happy" | "proud" | "regret" | "sad";

export interface MoodEntry {
  userId: string;
  date: string; // YYYY-MM-DD
  mood: MoodType;
}
