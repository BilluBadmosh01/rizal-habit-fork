import { Button } from "@/components/ui/button";
import { addMonths, format, startOfMonth } from "date-fns";
import {
  CalendarClock,
  Check,
  ChevronRight,
  Edit2,
  Flame,
  LogOut,
  Star,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { RankBadge, RizalAchievementBadge } from "../components/RankBadge";
import { RankLadderStrip, RankProgress } from "../components/RankProgress";
import { useRanking } from "../hooks/useRanking";
import { useHabitStore } from "../store/habitStore";
import { useUserStore } from "../store/userStore";
import {
  DIFFICULTY_POINTS,
  RANK_COLORS,
  RANK_ORDER,
  RANK_THRESHOLDS,
  type RankLevel,
} from "../types";

function getNextDecayDate(): string {
  const now = new Date();
  const nextFirst = startOfMonth(addMonths(now, 1));
  return format(nextFirst, "MMM d, yyyy");
}

function getDecaySimulation(points: number): number {
  return Math.floor(points * 0.5);
}

export function RankingPage() {
  const activeUser = useUserStore((s) => s.getActiveUser());
  const updateUser = useUserStore((s) => s.updateUser);
  const { getCurrentRank, getProgressToNextRank } = useRanking();
  const habitStore = useHabitStore();

  const rank = getCurrentRank();
  const { nextRank, currentPoints, pointsNeeded, progressPct } =
    getProgressToNextRank();
  const isRizal = rank === "Rizal";

  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(activeUser?.name ?? "");

  // Points earned today
  const today = format(new Date(), "yyyy-MM-dd");
  const todayCompletions = activeUser
    ? habitStore.getCompletions(activeUser.id).filter((c) => c.date === today)
    : [];
  const habits = activeUser ? habitStore.getHabits(activeUser.id) : [];
  const todayPointsEarned = todayCompletions.reduce((acc, c) => {
    const habit = habits.find((h) => h.id === c.habitId);
    return acc + (habit ? DIFFICULTY_POINTS[habit.difficulty] : 0);
  }, 0);

  const handleSwitchUser = () => {
    useUserStore.setState({ activeUserId: null });
  };

  const handleSaveName = () => {
    if (!activeUser || !nameValue.trim()) return;
    updateUser(activeUser.id, { name: nameValue.trim() });
    setEditingName(false);
  };

  const decaySimulation = getDecaySimulation(currentPoints);

  return (
    <div data-ocid="ranking.page" className="pb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pt-2">
        <h1 className="text-2xl font-display font-bold text-foreground">
          Ranking
        </h1>
        <button
          type="button"
          data-ocid="ranking.switch_user_button"
          onClick={handleSwitchUser}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-smooth p-2 rounded-xl hover:bg-muted"
          aria-label="Switch user"
        >
          <LogOut className="w-3.5 h-3.5" />
          Switch
        </button>
      </div>

      {/* Rizal Special Achievement Banner */}
      {isRizal && (
        <div className="mb-5">
          <RizalAchievementBadge />
        </div>
      )}

      {/* Current Rank Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        data-ocid="ranking.current_rank_card"
        className={`rounded-2xl p-5 mb-5 border shadow-card relative overflow-hidden ${
          isRizal
            ? "bg-gradient-to-br from-accent/15 via-card to-primary/10 border-accent/30"
            : "bg-card border-border"
        }`}
      >
        <div className="flex items-center gap-4 mb-4">
          <RankBadge rank={rank} size="xl" animated />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-0.5">
              Current Rank
            </p>
            <p
              className={`text-3xl font-display font-bold ${RANK_COLORS[rank]}`}
            >
              {rank}
            </p>
            <div className="flex items-center gap-3 mt-1">
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Flame className="w-3.5 h-3.5 text-accent" />
                {currentPoints} pts total
              </span>
              {todayPointsEarned > 0 && (
                <span className="flex items-center gap-1 text-xs text-chart-1 font-semibold bg-chart-1/10 px-2 py-0.5 rounded-full">
                  +{todayPointsEarned} today
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Rank ladder strip */}
        <div className="mb-4">
          <RankLadderStrip currentRank={rank} currentPoints={currentPoints} />
        </div>

        {/* Progress bar */}
        <RankProgress
          currentPoints={currentPoints}
          nextRank={nextRank}
          pointsNeeded={pointsNeeded}
          progressPct={progressPct}
        />
      </motion.div>

      {/* Today's Points History */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="bg-card rounded-2xl shadow-subtle border border-border p-4 mb-5"
        data-ocid="ranking.today_points_card"
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Points Earned Today
        </p>
        {todayCompletions.length === 0 ? (
          <div
            data-ocid="ranking.today_empty_state"
            className="text-center py-4"
          >
            <Star className="w-6 h-6 text-muted-foreground/40 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">
              Complete habits to earn points today
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {todayCompletions.map((c, idx) => {
              const habit = habits.find((h) => h.id === c.habitId);
              if (!habit) return null;
              const pts = DIFFICULTY_POINTS[habit.difficulty];
              return (
                <div
                  key={c.id}
                  data-ocid={`ranking.today_point_item.${idx + 1}`}
                  className="flex items-center gap-3 py-1.5 px-3 rounded-xl bg-muted/40"
                >
                  <div className="w-6 h-6 rounded-full bg-chart-1/15 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-chart-1" />
                  </div>
                  <span className="flex-1 text-sm text-foreground truncate">
                    {habit.name}
                  </span>
                  <span className="text-xs font-bold text-chart-1 bg-chart-1/10 px-1.5 py-0.5 rounded-full">
                    +{pts}
                  </span>
                </div>
              );
            })}
            <div className="flex items-center justify-between pt-1 px-1 border-t border-border mt-2">
              <span className="text-xs text-muted-foreground">
                Total earned today
              </span>
              <span className="text-sm font-bold text-chart-1">
                +{todayPointsEarned} pts
              </span>
            </div>
          </div>
        )}
      </motion.div>

      {/* Points per difficulty */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="bg-card rounded-2xl shadow-subtle border border-border p-4 mb-5"
        data-ocid="ranking.points_card"
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Points per Completion
        </p>
        <div className="grid grid-cols-3 gap-3">
          {(["easy", "medium", "hard"] as const).map((d) => (
            <div
              key={d}
              className="text-center p-3 rounded-xl bg-muted/50 space-y-1"
            >
              <Star
                className={`w-4 h-4 mx-auto ${
                  d === "easy"
                    ? "text-chart-1"
                    : d === "medium"
                      ? "text-accent"
                      : "text-destructive"
                }`}
              />
              <p className="text-xl font-display font-bold text-foreground">
                {DIFFICULTY_POINTS[d]}
              </p>
              <p className="text-[10px] text-muted-foreground capitalize font-medium">
                {d}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Monthly Decay Info */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16 }}
        className="bg-card rounded-2xl shadow-subtle border border-border p-4 mb-5"
        data-ocid="ranking.decay_card"
      >
        <div className="flex items-center gap-2 mb-3">
          <CalendarClock className="w-4 h-4 text-muted-foreground" />
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Monthly Decay
          </p>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-muted/40">
            <span className="text-xs text-muted-foreground">
              Next decay date
            </span>
            <span className="text-xs font-semibold text-foreground">
              {getNextDecayDate()}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-destructive/10 border border-destructive/15">
            <span className="text-xs text-muted-foreground">
              Points after decay
            </span>
            <span className="text-xs font-bold text-destructive">
              {currentPoints} → {decaySimulation} pts
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground px-1">
            ⚠️ On the 1st of every month, 50% of your total points are removed.
            Keep completing habits to maintain your rank!
          </p>
        </div>
      </motion.div>

      {/* Rank Ladder */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card rounded-2xl shadow-subtle border border-border overflow-hidden mb-5"
        data-ocid="ranking.rank_ladder"
      >
        <div className="px-4 pt-4 pb-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Rank Ladder
          </p>
        </div>
        {RANK_ORDER.map((r, i) => {
          const isCurrentRank = r === rank;
          const isPassed = currentPoints >= RANK_THRESHOLDS[r];
          const nextR = RANK_ORDER[i + 1] as RankLevel | undefined;
          const upgradePts = nextR
            ? RANK_THRESHOLDS[nextR] - RANK_THRESHOLDS[r]
            : null;
          return (
            <motion.div
              key={r}
              data-ocid={`ranking.rank_item.${i + 1}`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className={`flex items-center gap-3 px-4 py-3 border-t border-border first:border-t-0 transition-smooth ${
                isCurrentRank ? "bg-primary/10" : ""
              }`}
            >
              <RankBadge rank={r} size="sm" animated={isCurrentRank} />
              <div className="flex-1 min-w-0">
                <p
                  className={`font-semibold text-sm flex items-center gap-1.5 ${
                    isCurrentRank
                      ? RANK_COLORS[r]
                      : isPassed
                        ? "text-foreground"
                        : "text-muted-foreground"
                  }`}
                >
                  {r}
                  {isCurrentRank && (
                    <span className="text-[9px] font-bold text-primary bg-primary/15 px-1.5 py-0.5 rounded-full">
                      YOU
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {RANK_THRESHOLDS[r]} pts required
                  {upgradePts ? ` · +${upgradePts} to next` : " · Max rank"}
                </p>
              </div>
              {isPassed && !isCurrentRank && (
                <div className="w-5 h-5 rounded-full bg-chart-1/15 flex items-center justify-center">
                  <Check className="w-3 h-3 text-chart-1" strokeWidth={2.5} />
                </div>
              )}
              {isCurrentRank && (
                <ChevronRight className="w-4 h-4 text-primary flex-shrink-0" />
              )}
            </motion.div>
          );
        })}
      </motion.div>

      {/* User Profile Section */}
      {activeUser && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="bg-card rounded-2xl shadow-subtle border border-border p-4"
          data-ocid="ranking.profile_card"
        >
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Your Profile
          </p>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-xl">👤</span>
            </div>
            <div className="flex-1 min-w-0">
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input
                    data-ocid="ranking.username_input"
                    type="text"
                    value={nameValue}
                    onChange={(e) => setNameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveName();
                      if (e.key === "Escape") setEditingName(false);
                    }}
                    className="flex-1 text-sm font-semibold bg-input border border-input rounded-xl px-2.5 py-1.5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-w-0"
                    ref={(el) => el?.focus()}
                    maxLength={32}
                  />
                  <button
                    type="button"
                    data-ocid="ranking.save_name_button"
                    onClick={handleSaveName}
                    className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-smooth"
                    aria-label="Save name"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <p className="font-semibold text-foreground text-sm truncate">
                    {activeUser.name}
                  </p>
                  <button
                    type="button"
                    data-ocid="ranking.edit_name_button"
                    onClick={() => {
                      setNameValue(activeUser.name);
                      setEditingName(true);
                    }}
                    className="p-1 rounded-lg hover:bg-muted transition-smooth"
                    aria-label="Edit username"
                  >
                    <Edit2 className="w-3 h-3 text-muted-foreground" />
                  </button>
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-0.5">
                <span className={RANK_COLORS[rank]}>{rank}</span>
                {" · "}
                {currentPoints} pts
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              type="button"
              data-ocid="ranking.logout_button"
              onClick={handleSwitchUser}
              className="rounded-xl text-xs flex-shrink-0"
            >
              <LogOut className="w-3 h-3 mr-1" />
              Switch
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
