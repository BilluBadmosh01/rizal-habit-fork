import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useHabits } from "../hooks/useHabits";
import { CATEGORIES, UNITS } from "../types";
import type { ConditionType, DifficultyLevel } from "../types";

interface AddHabitSheetProps {
  open: boolean;
  onClose: () => void;
}

type FormErrors = {
  name?: string;
  unit?: string;
  condition?: string;
  quantity?: string;
};

const DIFFICULTIES: {
  value: DifficultyLevel;
  label: string;
  color: string;
  active: string;
}[] = [
  {
    value: "easy",
    label: "Easy",
    color: "border-emerald-300 text-emerald-700",
    active: "bg-emerald-500 border-emerald-500 text-white",
  },
  {
    value: "medium",
    label: "Medium",
    color: "border-amber-300 text-amber-700",
    active: "bg-amber-500 border-amber-500 text-white",
  },
  {
    value: "hard",
    label: "Hard",
    color: "border-rose-300 text-rose-700",
    active: "bg-rose-500 border-rose-500 text-white",
  },
];

const CONDITIONS: { value: ConditionType; label: string }[] = [
  { value: "at_least", label: "At Least" },
  { value: "no_more_than", label: "No More Than" },
  { value: "exactly", label: "Exactly" },
];

export function AddHabitSheet({ open, onClose }: AddHabitSheetProps) {
  const { addHabit } = useHabits();

  const [name, setName] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("easy");
  const [hasQuantity, setHasQuantity] = useState(false);
  const [quantity, setQuantity] = useState<string>("");
  const [unit, setUnit] = useState<string>("");
  const [condition, setCondition] = useState<ConditionType>("at_least");
  const [category, setCategory] = useState<string>("");
  const [reminderTime, setReminderTime] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});

  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => nameRef.current?.focus(), 350);
    } else {
      resetForm();
    }
  }, [open]);

  function resetForm() {
    setName("");
    setDifficulty("easy");
    setHasQuantity(false);
    setQuantity("");
    setUnit("");
    setCondition("at_least");
    setCategory("");
    setReminderTime("");
    setErrors({});
  }

  function validate(): boolean {
    const errs: FormErrors = {};
    if (!name.trim()) errs.name = "Habit name is required";
    if (hasQuantity) {
      if (!quantity || Number(quantity) <= 0)
        errs.quantity = "Enter a valid quantity";
      if (!unit) errs.unit = "Select a unit";
      if (!condition) errs.condition = "Select a condition";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    addHabit({
      name: name.trim(),
      difficulty,
      hasQuantity,
      targetQuantity: hasQuantity ? Number(quantity) : undefined,
      unit: hasQuantity ? unit : undefined,
      condition: hasQuantity ? condition : undefined,
      category: category || undefined,
      reminderTime: reminderTime || undefined,
    });
    toast.success(`"${name.trim()}" added to your habits!`);
    onClose();
  }

  function handleBackdropClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            data-ocid="add_habit.backdrop"
            className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleBackdropClick}
          />

          {/* Sheet */}
          <motion.div
            key="sheet"
            data-ocid="add_habit.dialog"
            className="fixed bottom-0 left-0 right-0 z-50 flex flex-col max-h-[92dvh] rounded-t-3xl bg-card shadow-elevated overflow-hidden"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 35,
              duration: 0.35,
            }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-border" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-border flex-shrink-0">
              <h2 className="text-lg font-display font-semibold text-foreground">
                New Habit
              </h2>
              <button
                type="button"
                data-ocid="add_habit.close_button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-muted transition-colors duration-200 text-muted-foreground"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable form body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Habit Name */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="habit-name"
                  className="text-sm font-medium text-foreground"
                >
                  Habit Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="habit-name"
                  ref={nameRef}
                  data-ocid="add_habit.name_input"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name)
                      setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  placeholder="e.g., Drink Water"
                  className="rounded-xl border-input bg-background h-11"
                />
                {errors.name && (
                  <p
                    data-ocid="add_habit.name_field_error"
                    className="text-xs text-destructive"
                  >
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Quantity Toggle */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Track Quantity
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Set a measurable target
                  </p>
                </div>
                <button
                  type="button"
                  data-ocid="add_habit.quantity_toggle"
                  role="switch"
                  aria-checked={hasQuantity}
                  onClick={() => setHasQuantity((v) => !v)}
                  className={`relative w-12 h-6 rounded-full transition-smooth ${hasQuantity ? "bg-primary" : "bg-muted"}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-card rounded-full shadow transition-transform duration-200 ${hasQuantity ? "translate-x-6" : "translate-x-0"}`}
                  />
                </button>
              </div>

              {/* Quantity fields (conditional) */}
              <AnimatePresence initial={false}>
                {hasQuantity && (
                  <motion.div
                    key="qty-block"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden space-y-4"
                  >
                    {/* Quantity input */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="quantity"
                        className="text-sm font-medium text-foreground"
                      >
                        Target Quantity
                      </Label>
                      <Input
                        id="quantity"
                        data-ocid="add_habit.quantity_input"
                        type="number"
                        min="0"
                        value={quantity}
                        onChange={(e) => {
                          setQuantity(e.target.value);
                          if (errors.quantity)
                            setErrors((p) => ({ ...p, quantity: undefined }));
                        }}
                        placeholder="e.g., 8"
                        className="rounded-xl border-input bg-background h-11 w-32"
                      />
                      {errors.quantity && (
                        <p
                          data-ocid="add_habit.quantity_field_error"
                          className="text-xs text-destructive"
                        >
                          {errors.quantity}
                        </p>
                      )}
                    </div>

                    {/* Unit selector */}
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">
                        Unit
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {UNITS.map((u) => (
                          <button
                            type="button"
                            key={u}
                            data-ocid={`add_habit.unit.${u}`}
                            onClick={() => {
                              setUnit(u);
                              if (errors.unit)
                                setErrors((p) => ({ ...p, unit: undefined }));
                            }}
                            className={`px-3 py-1.5 rounded-full text-sm border transition-smooth ${
                              unit === u
                                ? "bg-primary border-primary text-primary-foreground"
                                : "bg-background border-border text-foreground hover:border-primary/50"
                            }`}
                          >
                            {u}
                          </button>
                        ))}
                      </div>
                      {errors.unit && (
                        <p
                          data-ocid="add_habit.unit_field_error"
                          className="text-xs text-destructive"
                        >
                          {errors.unit}
                        </p>
                      )}
                    </div>

                    {/* Condition toggles */}
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">
                        Condition
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {CONDITIONS.map((c) => (
                          <button
                            type="button"
                            key={c.value}
                            data-ocid={`add_habit.condition.${c.value}`}
                            onClick={() => setCondition(c.value)}
                            className={`px-3 py-1.5 rounded-full text-sm border transition-smooth ${
                              condition === c.value
                                ? "bg-primary border-primary text-primary-foreground"
                                : "bg-background border-border text-foreground hover:border-primary/50"
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Difficulty */}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-foreground">
                  Difficulty
                </Label>
                <div className="flex gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      type="button"
                      key={d.value}
                      data-ocid={`add_habit.difficulty.${d.value}`}
                      onClick={() => setDifficulty(d.value)}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-smooth ${
                        difficulty === d.value
                          ? d.active
                          : `bg-background ${d.color} hover:opacity-80`
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-foreground">
                  Category{" "}
                  <span className="text-muted-foreground text-xs font-normal">
                    (optional)
                  </span>
                </Label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      data-ocid={`add_habit.category.${cat.toLowerCase()}`}
                      onClick={() =>
                        setCategory((prev) => (prev === cat ? "" : cat))
                      }
                      className={`px-3 py-1.5 rounded-full text-sm border transition-smooth ${
                        category === cat
                          ? "bg-secondary border-secondary text-secondary-foreground"
                          : "bg-background border-border text-foreground hover:border-secondary/50"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reminder */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="reminder"
                  className="text-sm font-medium text-foreground flex items-center gap-1.5"
                >
                  <Clock size={14} className="text-muted-foreground" />
                  Reminder{" "}
                  <span className="text-muted-foreground text-xs font-normal">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="reminder"
                  data-ocid="add_habit.reminder_input"
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="rounded-xl border-input bg-background h-11 w-40"
                />
              </div>

              {/* Bottom padding */}
              <div className="h-2" />
            </div>

            {/* Footer CTA */}
            <div className="px-5 py-4 border-t border-border bg-card flex-shrink-0">
              <Button
                data-ocid="add_habit.submit_button"
                onClick={handleSubmit}
                className="w-full h-13 rounded-2xl text-base font-semibold bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-smooth shadow-card"
              >
                <Plus size={20} className="mr-1.5" />
                Add Habit
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
