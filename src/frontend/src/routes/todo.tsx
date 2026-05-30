import { Button } from "@/components/ui/button";
import {
  CalendarArrowUp,
  CheckSquare,
  Clock,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useTodoStore } from "../store/todoStore";
import { useUserStore } from "../store/userStore";
import type { TodoPriority, TodoTask } from "../types";

// ─── Priority helpers ─────────────────────────────────────────────────────────
const PRIORITY_CONFIG: Record<
  TodoPriority,
  { label: string; badge: string; btn: string; ring: string }
> = {
  low: {
    label: "Low",
    badge: "bg-[oklch(0.93_0.10_145)]/80 text-[oklch(0.42_0.14_145)]",
    btn: "bg-[oklch(0.88_0.10_145)] text-[oklch(0.35_0.14_145)]",
    ring: "ring-[oklch(0.70_0.14_145)]",
  },
  medium: {
    label: "Medium",
    badge: "bg-[oklch(0.94_0.10_80)]/80 text-[oklch(0.50_0.14_80)]",
    btn: "bg-[oklch(0.89_0.10_80)]  text-[oklch(0.40_0.14_80)]",
    ring: "ring-[oklch(0.70_0.14_80)]",
  },
  high: {
    label: "High",
    badge: "bg-[oklch(0.93_0.10_25)]/80 text-[oklch(0.48_0.16_25)]",
    btn: "bg-[oklch(0.89_0.10_25)]  text-[oklch(0.40_0.16_25)]",
    ring: "ring-[oklch(0.70_0.16_25)]",
  },
};

// ─── Task card ────────────────────────────────────────────────────────────────
interface TaskCardProps {
  task: TodoTask;
  index: number;
  onToggle: () => void;
  onPostpone: () => void;
  onDelete: () => void;
}

function TaskCard({
  task,
  index,
  onToggle,
  onPostpone,
  onDelete,
}: TaskCardProps) {
  const cfg = PRIORITY_CONFIG[task.priority];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.22, delay: index * 0.04 }}
      className={`bg-card/85 backdrop-blur-sm rounded-2xl border border-border shadow-subtle px-4 py-3.5 flex items-start gap-3 group transition-smooth ${
        task.completed ? "opacity-60" : ""
      }`}
      data-ocid={`todo.item.${index + 1}`}
    >
      {/* Checkbox */}
      <button
        type="button"
        aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
        onClick={onToggle}
        className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-smooth ${
          task.completed
            ? "bg-primary border-primary"
            : "border-border hover:border-primary/60"
        }`}
        data-ocid={`todo.checkbox.${index + 1}`}
      >
        {task.completed && (
          <motion.svg
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            viewBox="0 0 12 10"
            fill="none"
            className="w-3 h-3"
            aria-hidden="true"
          >
            <title>Completed</title>
            <path
              d="M1 5l3.5 3.5L11 1"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-1.5">
        <p
          className={`text-sm font-semibold text-foreground leading-snug break-words transition-smooth ${
            task.completed ? "line-through text-muted-foreground" : ""
          }`}
        >
          {task.text}
        </p>
        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${cfg.badge}`}
          >
            {cfg.label}
          </span>
          {task.postponed && (
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide bg-primary/12 text-primary">
              <Clock className="w-2.5 h-2.5" />
              Postponed ↦
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0 pt-0.5">
        {!task.completed && (
          <button
            type="button"
            aria-label="Postpone to tomorrow"
            onClick={onPostpone}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-smooth"
            data-ocid={`todo.postpone_button.${index + 1}`}
          >
            <CalendarArrowUp className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          aria-label="Delete task"
          onClick={onDelete}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth"
          data-ocid={`todo.delete_button.${index + 1}`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

// ─── Add-task sheet ───────────────────────────────────────────────────────────
interface AddTaskSheetProps {
  onAdd: (text: string, priority: TodoPriority) => void;
  onClose: () => void;
}

function AddTaskSheet({ onAdd, onClose }: AddTaskSheetProps) {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<TodoPriority>("medium");

  const handleAdd = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      toast.error("Please enter a task name.");
      return;
    }
    onAdd(trimmed, priority);
    setText("");
    setPriority("medium");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex flex-col justify-end"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        data-ocid="todo.close_button"
      />

      {/* Sheet */}
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 360, damping: 34 }}
        className="relative z-10 bg-card rounded-t-3xl border-t border-border shadow-elevated px-5 pt-5 pb-10 space-y-5 max-w-lg mx-auto w-full"
        data-ocid="todo.dialog"
      >
        {/* Handle + header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary/15 flex items-center justify-center">
              <CheckSquare className="w-4 h-4 text-primary" strokeWidth={2} />
            </div>
            <h2 className="text-base font-display font-bold text-foreground">
              New Task
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close sheet"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground hover:bg-muted transition-smooth"
            data-ocid="todo.close_button"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Task name */}
        <div className="space-y-1.5">
          <label
            htmlFor="todo-task-input"
            className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
          >
            Task
          </label>
          <input
            id="todo-task-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="What do you need to do?"
            maxLength={140}
            className="w-full bg-input/50 border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-smooth"
            data-ocid="todo.input"
          />
        </div>

        {/* Priority */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Priority
          </p>
          <div className="flex gap-2">
            {(["low", "medium", "high"] as TodoPriority[]).map((p) => {
              const cfg = PRIORITY_CONFIG[p];
              const active = priority === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition-smooth ring-offset-background ${
                    active
                      ? `${cfg.btn} ring-2 ${cfg.ring} ring-offset-2`
                      : "bg-muted/60 text-muted-foreground hover:bg-muted"
                  }`}
                  data-ocid={`todo.priority_${p}`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <Button
          type="button"
          onClick={handleAdd}
          className="w-full h-11 text-sm font-bold rounded-xl"
          data-ocid="todo.submit_button"
        >
          Add Task
        </Button>
      </motion.div>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export function TodoPage() {
  const activeUserId = useUserStore((s) => s.activeUserId) ?? "";
  const {
    addTask,
    toggleTask,
    postponeTask,
    deleteTask,
    cleanupMidnight,
    getTasksForToday,
  } = useTodoStore();

  const [sheetOpen, setSheetOpen] = useState(false);

  // Cleanup stale tasks on mount
  useEffect(() => {
    if (activeUserId) {
      cleanupMidnight(activeUserId);
    }
  }, [activeUserId, cleanupMidnight]);

  const tasks = getTasksForToday(activeUserId);

  const handleAdd = useCallback(
    (text: string, priority: TodoPriority) => {
      addTask(activeUserId, text, priority);
      setSheetOpen(false);
      toast.success("Task added!");
    },
    [activeUserId, addTask],
  );

  const handleToggle = useCallback(
    (taskId: string) => toggleTask(activeUserId, taskId),
    [activeUserId, toggleTask],
  );

  const handlePostpone = useCallback(
    (taskId: string) => {
      postponeTask(activeUserId, taskId);
      toast.success("Task postponed to tomorrow ↦");
    },
    [activeUserId, postponeTask],
  );

  const handleDelete = useCallback(
    (taskId: string) => deleteTask(activeUserId, taskId),
    [activeUserId, deleteTask],
  );

  const completed = tasks.filter((t) => t.completed).length;
  const total = tasks.length;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-5 py-2"
      >
        {/* Header */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center">
            <CheckSquare className="w-5 h-5 text-primary" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-foreground leading-tight">
              To-Do
            </h1>
            <p className="text-xs text-muted-foreground">
              {total === 0
                ? "Nothing planned — add a task below"
                : `${completed} of ${total} done today`}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        {total > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="bg-muted/60 rounded-full h-1.5 overflow-hidden"
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(completed / total) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="h-full bg-primary rounded-full"
            />
          </motion.div>
        )}

        {/* Task list */}
        <div className="space-y-2.5" data-ocid="todo.list">
          <AnimatePresence initial={false}>
            {tasks.map((task, idx) => (
              <TaskCard
                key={task.id}
                task={task}
                index={idx}
                onToggle={() => handleToggle(task.id)}
                onPostpone={() => handlePostpone(task.id)}
                onDelete={() => handleDelete(task.id)}
              />
            ))}
          </AnimatePresence>

          {/* Empty state */}
          {tasks.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center py-14 space-y-3"
              data-ocid="todo.empty_state"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                <CheckSquare
                  className="w-8 h-8 text-primary/40"
                  strokeWidth={1.5}
                />
              </div>
              <p className="text-sm font-semibold text-muted-foreground">
                No tasks for today
              </p>
              <p className="text-xs text-muted-foreground/70">
                Tap the <span className="font-bold text-primary">+</span> button
                to add your first task.
              </p>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* FAB */}
      <motion.button
        type="button"
        aria-label="Add new task"
        onClick={() => setSheetOpen(true)}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-24 right-5 z-40 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-elevated flex items-center justify-center"
        data-ocid="todo.open_modal_button"
      >
        <Plus className="w-6 h-6" strokeWidth={2.5} />
      </motion.button>

      {/* Add task sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <AddTaskSheet onAdd={handleAdd} onClose={() => setSheetOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
