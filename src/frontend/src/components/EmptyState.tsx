import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface EmptyStateProps {
  onAdd: () => void;
}

export function EmptyState({ onAdd }: EmptyStateProps) {
  return (
    <motion.div
      key="empty"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      data-ocid="habit.empty_state"
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      {/* Illustration */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        className="relative mb-6"
      >
        <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center shadow-subtle border border-primary/15">
          <span className="text-4xl">🌱</span>
        </div>
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{
            repeat: Number.POSITIVE_INFINITY,
            duration: 4,
            ease: "easeInOut",
          }}
          className="absolute -top-2 -right-2 w-8 h-8 rounded-xl bg-accent/15 flex items-center justify-center"
        >
          <Sparkles className="w-4 h-4 text-accent" />
        </motion.div>
      </motion.div>

      <motion.h3
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="font-display font-bold text-xl text-foreground mb-2"
      >
        Start your journey
      </motion.h3>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="text-muted-foreground text-sm leading-relaxed mb-7 max-w-xs"
      >
        Build positive habits, earn points, and climb the ranks. Your first
        habit is just one tap away.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Button
          data-ocid="habit.add_first_button"
          onClick={onAdd}
          size="lg"
          className="rounded-2xl px-8 h-12 text-base font-semibold shadow-card"
        >
          Add your first habit
        </Button>
      </motion.div>

      {/* Hint pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
        className="flex gap-2 mt-6 flex-wrap justify-center"
      >
        {["Drink Water 💧", "Read 30 min 📚", "Exercise 🏃"].map((hint) => (
          <span
            key={hint}
            className="text-xs bg-card border border-border text-muted-foreground rounded-full px-3 py-1 shadow-subtle"
          >
            {hint}
          </span>
        ))}
      </motion.div>
    </motion.div>
  );
}
