import type { backendInterface, Habit, HabitCompletion, UserProfile, Condition, Difficulty, Rank, HabitInput, CompletionInput, UserProfileInput } from "../backend.d";

const today = new Date().toISOString().split("T")[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0];

const sampleHabits: Habit[] = [
  {
    id: BigInt(1),
    name: "Drink Water",
    difficulty: "medium" as unknown as Difficulty,
    condition: "at_least" as unknown as Condition,
    quantity: BigInt(8),
    unit: "glasses",
    category: "Health",
    streakCount: BigInt(5),
    totalCompletions: BigInt(15),
    createdAt: BigInt(Date.now() - 30 * 86400000),
  },
  {
    id: BigInt(2),
    name: "Morning Run",
    difficulty: "hard" as unknown as Difficulty,
    condition: "at_least" as unknown as Condition,
    quantity: BigInt(30),
    unit: "minutes",
    category: "Fitness",
    streakCount: BigInt(3),
    totalCompletions: BigInt(10),
    createdAt: BigInt(Date.now() - 20 * 86400000),
  },
  {
    id: BigInt(3),
    name: "Read Books",
    difficulty: "easy" as unknown as Difficulty,
    condition: "at_least" as unknown as Condition,
    quantity: BigInt(20),
    unit: "pages",
    category: "Study",
    streakCount: BigInt(7),
    totalCompletions: BigInt(22),
    createdAt: BigInt(Date.now() - 25 * 86400000),
  },
];

const sampleCompletions: HabitCompletion[] = [
  { habitId: BigInt(1), date: today, completed: true, quantityValue: BigInt(8) },
  { habitId: BigInt(1), date: yesterday, completed: true, quantityValue: BigInt(9) },
  { habitId: BigInt(1), date: twoDaysAgo, completed: false, quantityValue: BigInt(5) },
  { habitId: BigInt(2), date: today, completed: false, quantityValue: BigInt(20) },
  { habitId: BigInt(2), date: yesterday, completed: true, quantityValue: BigInt(35) },
  { habitId: BigInt(3), date: today, completed: true, quantityValue: BigInt(25) },
  { habitId: BigInt(3), date: yesterday, completed: true, quantityValue: BigInt(20) },
  { habitId: BigInt(3), date: twoDaysAgo, completed: true, quantityValue: BigInt(22) },
];

const sampleUserProfile: UserProfile = {
  userId: "user-1",
  name: "Alex Rivera",
  currentRank: "gold" as unknown as Rank,
  totalPoints: BigInt(650),
  lastDecayDate: yesterday,
};

export const mockBackend: backendInterface = {
  getHabits: async () => sampleHabits,
  getHabit: async (id) => sampleHabits.find((h) => h.id === id) ?? null,
  addHabit: async (input: HabitInput) => ({
    id: BigInt(Date.now()),
    name: input.name,
    difficulty: input.difficulty,
    condition: input.condition,
    quantity: input.quantity,
    unit: input.unit,
    category: input.category,
    reminderTime: input.reminderTime,
    streakCount: BigInt(0),
    totalCompletions: BigInt(0),
    createdAt: BigInt(Date.now()),
  }),
  updateHabit: async (id, input: HabitInput) => ({
    id,
    name: input.name,
    difficulty: input.difficulty,
    condition: input.condition,
    quantity: input.quantity,
    unit: input.unit,
    category: input.category,
    reminderTime: input.reminderTime,
    streakCount: BigInt(0),
    totalCompletions: BigInt(0),
    createdAt: BigInt(Date.now()),
  }),
  deleteHabit: async () => true,
  getCompletions: async (habitId) => sampleCompletions.filter((c) => c.habitId === habitId),
  getCompletion: async (habitId, date) =>
    sampleCompletions.find((c) => c.habitId === habitId && c.date === date) ?? null,
  addCompletion: async (input: CompletionInput) => ({
    habitId: input.habitId,
    date: input.date,
    completed: true,
    quantityValue: input.quantityValue,
  }),
  getUserProfile: async () => sampleUserProfile,
  updateUserProfile: async (input: UserProfileInput) => ({
    ...sampleUserProfile,
    userId: input.userId,
    name: input.name,
  }),
  applyMonthlyDecay: async () => sampleUserProfile,
  getDiaryEntries: async (_userId) => [],
  getDiaryEntry: async (_userId, _date) => null,
  deleteDiaryEntry: async (_userId, _date) => true,
  saveDiaryEntry: async (_userId, _date, _title, _body) => {},
};
