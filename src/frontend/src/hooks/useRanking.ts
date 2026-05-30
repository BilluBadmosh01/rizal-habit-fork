import { format } from "date-fns";
import { useCallback } from "react";
import { useUserStore } from "../store/userStore";
import { RANK_ORDER, RANK_THRESHOLDS, type RankLevel } from "../types";

function computeRank(points: number): RankLevel {
  let rank: RankLevel = "Bronze";
  for (const r of RANK_ORDER) {
    if (points >= RANK_THRESHOLDS[r]) {
      rank = r;
    }
  }
  return rank;
}

function getNextRank(rank: RankLevel): RankLevel | null {
  const idx = RANK_ORDER.indexOf(rank);
  if (idx === -1 || idx === RANK_ORDER.length - 1) return null;
  return RANK_ORDER[idx + 1];
}

export function useRanking() {
  const { activeUserId, getActiveUser, updateUser } = useUserStore();

  const addPoints = useCallback(
    (pts: number) => {
      const user = getActiveUser();
      if (!user) return;
      const newPoints = user.totalPoints + pts;
      const newRank = computeRank(newPoints);
      updateUser(user.id, { totalPoints: newPoints, rank: newRank });
    },
    [getActiveUser, updateUser],
  );

  const removePoints = useCallback(
    (pts: number) => {
      const user = getActiveUser();
      if (!user) return;
      const newPoints = Math.max(0, user.totalPoints - pts);
      const newRank = computeRank(newPoints);
      updateUser(user.id, { totalPoints: newPoints, rank: newRank });
    },
    [getActiveUser, updateUser],
  );

  const getCurrentRank = useCallback((): RankLevel => {
    const user = getActiveUser();
    return user?.rank ?? "Bronze";
  }, [getActiveUser]);

  const getProgressToNextRank = useCallback((): {
    nextRank: RankLevel | null;
    currentPoints: number;
    pointsNeeded: number;
    progressPct: number;
  } => {
    const user = getActiveUser();
    const points = user?.totalPoints ?? 0;
    const rank = user?.rank ?? "Bronze";
    const nextRank = getNextRank(rank);

    if (!nextRank) {
      return {
        nextRank: null,
        currentPoints: points,
        pointsNeeded: 0,
        progressPct: 100,
      };
    }

    const currentThreshold = RANK_THRESHOLDS[rank];
    const nextThreshold = RANK_THRESHOLDS[nextRank];
    const span = nextThreshold - currentThreshold;
    const progress = points - currentThreshold;
    const progressPct = Math.min(100, Math.round((progress / span) * 100));

    return {
      nextRank,
      currentPoints: points,
      pointsNeeded: nextThreshold - points,
      progressPct,
    };
  }, [getActiveUser]);

  const applyMonthlyDecay = useCallback(() => {
    const user = getActiveUser();
    if (!user) return;
    const currentMonth = format(new Date(), "yyyy-MM");
    if (user.lastDecayDate === currentMonth) return;

    const newPoints = Math.floor(user.totalPoints * 0.5);
    const newRank = computeRank(newPoints);
    updateUser(user.id, {
      totalPoints: newPoints,
      rank: newRank,
      lastDecayDate: currentMonth,
    });
  }, [getActiveUser, updateUser]);

  const calculatePoints = useCallback(
    (difficulty: "easy" | "medium" | "hard") => {
      const map = { easy: 5, medium: 7, hard: 10 };
      return map[difficulty];
    },
    [],
  );

  return {
    addPoints,
    removePoints,
    getCurrentRank,
    getProgressToNextRank,
    applyMonthlyDecay,
    calculatePoints,
    activeUserId,
  };
}
