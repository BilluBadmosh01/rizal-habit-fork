import { Crown, Gem, Shield, Star, Sword, Trophy, Zap } from "lucide-react";
import { motion } from "motion/react";
import { RANK_BG_COLORS, RANK_COLORS, type RankLevel } from "../types";

interface RankBadgeProps {
  rank: RankLevel;
  size?: "sm" | "md" | "lg" | "xl";
  animated?: boolean;
  showLabel?: boolean;
}

const RANK_ICON_COMPONENTS: Record<
  RankLevel,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  Bronze: Shield,
  Silver: Shield,
  Gold: Trophy,
  Platinum: Gem,
  Diamond: Gem,
  Heroic: Zap,
  Rizal: Crown,
};

const RANK_ICON_COLORS: Record<RankLevel, string> = {
  Bronze: "text-amber-700",
  Silver: "text-slate-500",
  Gold: "text-yellow-500",
  Platinum: "text-cyan-600",
  Diamond: "text-blue-500",
  Heroic: "text-purple-600",
  Rizal: "text-accent",
};

const RANK_RING_COLORS: Record<RankLevel, string> = {
  Bronze: "ring-amber-300/40",
  Silver: "ring-slate-300/40",
  Gold: "ring-yellow-300/50",
  Platinum: "ring-cyan-300/40",
  Diamond: "ring-blue-300/50",
  Heroic: "ring-purple-300/50",
  Rizal: "ring-accent/60",
};

const SIZE_MAP = {
  sm: { container: "w-9 h-9", icon: "w-4 h-4", ring: "ring-1" },
  md: { container: "w-12 h-12", icon: "w-5 h-5", ring: "ring-2" },
  lg: { container: "w-16 h-16", icon: "w-7 h-7", ring: "ring-2" },
  xl: { container: "w-24 h-24", icon: "w-10 h-10", ring: "ring-2" },
};

export function RankBadge({
  rank,
  size = "md",
  animated = false,
  showLabel = false,
}: RankBadgeProps) {
  const IconComponent = RANK_ICON_COMPONENTS[rank];
  const isRizal = rank === "Rizal";
  const sizes = SIZE_MAP[size];

  const badgeEl = (
    <div
      className={`relative flex flex-col items-center gap-1.5 ${showLabel ? "" : ""}`}
    >
      <div
        className={[
          sizes.container,
          "rounded-2xl flex items-center justify-center relative",
          RANK_BG_COLORS[rank],
          sizes.ring,
          "ring-offset-background ring-offset-1",
          RANK_RING_COLORS[rank],
          isRizal ? "shadow-elevated" : "shadow-subtle",
        ].join(" ")}
      >
        <IconComponent
          className={`${sizes.icon} ${RANK_ICON_COLORS[rank]}`}
          strokeWidth={2}
        />
        {isRizal && size === "xl" && (
          <>
            <span className="absolute -top-1 -right-1 text-xs">✨</span>
            <span className="absolute -bottom-1 -left-1 text-xs">⭐</span>
          </>
        )}
      </div>
      {showLabel && (
        <span className={`text-xs font-bold font-display ${RANK_COLORS[rank]}`}>
          {rank}
        </span>
      )}
    </div>
  );

  if (!animated) return badgeEl;

  return (
    <motion.div
      animate={isRizal ? { scale: [1, 1.04, 1] } : { rotate: [0, 0] }}
      transition={
        isRizal
          ? {
              duration: 2.5,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }
          : {}
      }
    >
      {badgeEl}
    </motion.div>
  );
}

// Special Rizal achievement badge — large celebratory version
export function RizalAchievementBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      data-ocid="ranking.rizal_achievement_card"
      className="relative overflow-hidden rounded-2xl border-2 border-accent/50 bg-gradient-to-br from-accent/15 via-card to-yellow-50/20 p-5 shadow-elevated"
    >
      {/* Glow pulse */}
      <motion.div
        className="absolute inset-0 rounded-2xl rizal-glow-gradient"
        animate={{ opacity: [0, 0.15, 0] }}
        transition={{
          duration: 2.5,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      />

      <div className="relative flex items-center gap-4">
        {/* Animated crown badge */}
        <motion.div
          animate={{ scale: [1, 1.06, 1] }}
          transition={{
            duration: 2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          className="w-16 h-16 rounded-2xl bg-accent/20 ring-2 ring-accent/50 ring-offset-1 ring-offset-background flex items-center justify-center shadow-elevated flex-shrink-0"
        >
          <Crown className="w-8 h-8 text-accent" strokeWidth={2} />
        </motion.div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <Star className="w-3.5 h-3.5 text-accent fill-accent" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-accent">
              Maximum Rank Achieved
            </span>
          </div>
          <p className="text-xl font-display font-bold text-accent leading-tight">
            You are Rizal!
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
            You've reached the highest rank. An extraordinary achievement!
          </p>
        </div>
      </div>

      {/* Sparkles */}
      <div className="absolute top-2 right-3 flex gap-1">
        {(["✨", "⭐", "🌟"] as const).map((e, i) => (
          <motion.span
            key={e}
            animate={{ opacity: [0.4, 1, 0.4], y: [0, -3, 0] }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              delay: i * 0.4,
            }}
            className="text-sm"
          >
            {e}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}

// Sword icon aliased for potential future use
export { Sword };
