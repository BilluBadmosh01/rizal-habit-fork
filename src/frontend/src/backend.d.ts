import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CompletionInput {
    date: DateStr;
    quantityValue?: bigint;
    habitId: HabitId;
}
export type UserId = string;
export interface HabitCompletion {
    date: DateStr;
    completed: boolean;
    quantityValue?: bigint;
    habitId: HabitId;
}
export interface DiaryEntry {
    title?: string;
    body: string;
    userId: UserId;
    date: DateStr;
    createdAt: bigint;
    updatedAt: bigint;
}
export type HabitId = bigint;
export interface HabitInput {
    difficulty: Difficulty;
    name: string;
    unit?: string;
    reminderTime?: string;
    quantity?: bigint;
    category?: string;
    condition: Condition;
}
export interface Habit {
    id: HabitId;
    totalCompletions: bigint;
    difficulty: Difficulty;
    name: string;
    createdAt: bigint;
    unit?: string;
    reminderTime?: string;
    quantity?: bigint;
    category?: string;
    streakCount: bigint;
    condition: Condition;
}
export interface UserProfileInput {
    userId: UserId;
    name: string;
}
export interface UserProfile {
    userId: UserId;
    name: string;
    currentRank: Rank;
    lastDecayDate?: DateStr;
    totalPoints: bigint;
}
export type DateStr = string;
export enum Condition {
    no_more_than = "no_more_than",
    exactly = "exactly",
    at_least = "at_least"
}
export enum Difficulty {
    easy = "easy",
    hard = "hard",
    medium = "medium"
}
export enum Rank {
    heroic = "heroic",
    bronze = "bronze",
    gold = "gold",
    diamond = "diamond",
    platinum = "platinum",
    silver = "silver",
    rizal = "rizal"
}
export interface backendInterface {
    addCompletion(input: CompletionInput, userId: UserId | null): Promise<HabitCompletion | null>;
    addHabit(input: HabitInput): Promise<Habit>;
    applyMonthlyDecay(userId: UserId, todayDate: DateStr): Promise<UserProfile | null>;
    deleteDiaryEntry(userId: UserId, date: DateStr): Promise<boolean>;
    deleteHabit(id: HabitId): Promise<boolean>;
    getCompletion(habitId: HabitId, date: DateStr): Promise<HabitCompletion | null>;
    getCompletions(habitId: HabitId): Promise<Array<HabitCompletion>>;
    getDiaryEntries(userId: UserId): Promise<Array<DiaryEntry>>;
    getDiaryEntry(userId: UserId, date: DateStr): Promise<DiaryEntry | null>;
    getHabit(id: HabitId): Promise<Habit | null>;
    getHabits(): Promise<Array<Habit>>;
    getUserProfile(userId: UserId): Promise<UserProfile | null>;
    saveDiaryEntry(userId: UserId, date: DateStr, title: string | null, body: string): Promise<void>;
    updateHabit(id: HabitId, input: HabitInput): Promise<Habit | null>;
    updateUserProfile(input: UserProfileInput): Promise<UserProfile>;
}
