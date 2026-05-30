import { motion } from "motion/react";
import {
  RANK_BG_COLORS,
  RANK_COLORS,
  RANK_ORDER,
  RANK_THRESHOLDS,
  type RankLevel,
} from "../types";
interface RankProgressProps {
  currentPoints: number;
  nextRank: RankLevel | null;
  pointsNeeded: number;
  progressPct: number;
}

const RANK_MINI_ICONS: Record<RankLevel, string> = {
  Bronze: "🥉",
  Silver: "🥈",
  Gold: "🥇",
  Platinum: "💎",
  Diamond: "💠",
  Heroic: "⚡",
  Rizal: "👑",
};

export function RankProgress({
  currentPoints,
  nextRank,
  pointsNeeded,
  progressPct,
}: RankProgressProps) {
  if (!nextRank) {
    // At max rank — show full bar
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground font-medium">
            Max rank reached
          </span>
          <span className="text-xs font-bold text-accent">100%</span>
        </div>
        <div className="h-3 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-medium">
          Progress to{" "}
          <span className={`font-bold ${RANK_COLORS[nextRank]}`}>
            {RANK_MINI_ICONS[nextRank]} {nextRank}
          </span>
        </span>
        <span className="text-xs font-bold text-muted-foreground">
          {pointsNeeded} pts needed
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-3 rounded-full bg-muted overflow-hidden relative">
        <motion.div
          className="h-full rounded-full bg-primary relative"
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        >
          {/* Shimmer */}
          <motion.div
            className="absolute inset-0 rounded-full bg-white/20"
            animate={{ x: ["-100%", "200%"] }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              repeatDelay: 1.5,
            }}
          />
        </motion.div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <span>{currentPoints} pts</span>
        <span>{progressPct}%</span>
        <span>{RANK_THRESHOLDS[nextRank]} pts</span>
      </div>
    </div>
  );
}

// Compact rank ladder — mini row strip showing all rank milestones
interface RankLadderStripProps {
  currentRank: RankLevel;
  currentPoints: number;
}

export function RankLadderStrip({
  currentRank,
  currentPoints,
}: RankLadderStripProps) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
      {RANK_ORDER.map((r, i) => {
        const reached = currentPoints >= RANK_THRESHOLDS[r];
        const isCurrent = r === currentRank;
        return (
          <div
            key={r}
            data-ocid={`ranking.ladder_step.${i + 1}`}
            className="flex flex-col items-center gap-0.5 flex-shrink-0"
          >
            <div
              className={[
                "w-8 h-8 rounded-xl flex items-center justify-center text-base transition-smooth",
                RANK_BG_COLORS[r],
                isCurrent
                  ? "ring-2 ring-primary ring-offset-1 ring-offset-background scale-110"
                  : reached
                    ? "opacity-90"
                    : "opacity-30 grayscale",
              ].join(" ")}
            >
              {RANK_MINI_ICONS[r]}
            </div>
            <span
              className={`text-[8px] font-semibold ${isCurrent ? RANK_COLORS[r] : "text-muted-foreground"}`}
            >
              {r === "Rizal" ? "Rizal" : r.slice(0, 3)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
