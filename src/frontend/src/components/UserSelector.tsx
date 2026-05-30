import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Plus, Trash2, UserCircle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useUserStore } from "../store/userStore";
import { WaveBackground } from "./WaveBackground";

export function UserSelector() {
  const { users, createUser, switchUser, removeUser } = useUserStore();
  const [newName, setNewName] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const handleCreate = () => {
    const trimmed = newName.trim();
    if (!trimmed) {
      toast.error("Please enter a name");
      return;
    }
    if (trimmed.length < 2) {
      toast.error("Name must be at least 2 characters");
      return;
    }
    createUser(trimmed);
    setNewName("");
    setShowCreate(false);
    toast.success(`Welcome, ${trimmed}! 🎉`);
  };

  const handleRemove = (e: React.MouseEvent, userId: string, name: string) => {
    e.stopPropagation();
    if (confirm(`Remove user "${name}"? All their data will be lost.`)) {
      removeUser(userId);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative">
      <WaveBackground />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <span className="text-3xl">🌟</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-1">
            Rizal Habit
          </h1>
          <p className="text-muted-foreground text-sm font-body">
            Build streaks. Earn ranks. Become Rizal.
          </p>
        </div>

        {/* Users list */}
        {users.length > 0 && (
          <div className="bg-card rounded-2xl shadow-card border border-border p-4 mb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
              Choose Profile
            </p>
            <div className="space-y-2">
              {users.map((user, i) => (
                <motion.button
                  key={user.id}
                  data-ocid={`user_selector.item.${i + 1}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => switchUser(user.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-primary/10 transition-smooth group text-left"
                >
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <UserCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground text-sm truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user.rank} · {user.totalPoints} pts
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      data-ocid={`user_selector.delete_button.${i + 1}`}
                      onClick={(e) => handleRemove(e, user.id, user.name)}
                      className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-smooth"
                      aria-label={`Remove ${user.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-smooth" />
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Create new user */}
        <div className="bg-card rounded-2xl shadow-card border border-border p-4">
          {!showCreate && users.length === 0 && (
            <div className="text-center py-4 mb-3">
              <p className="text-muted-foreground text-sm">
                No profiles yet. Create your first one!
              </p>
            </div>
          )}

          {showCreate ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-3"
            >
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
                New Profile
              </p>
              <Input
                data-ocid="user_selector.name_input"
                placeholder="Enter your name..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                className="rounded-xl border-input bg-background"
                autoFocus
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl"
                  onClick={() => {
                    setShowCreate(false);
                    setNewName("");
                  }}
                  data-ocid="user_selector.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 rounded-xl bg-primary text-primary-foreground"
                  onClick={handleCreate}
                  data-ocid="user_selector.submit_button"
                >
                  Create
                </Button>
              </div>
            </motion.div>
          ) : (
            <button
              type="button"
              data-ocid="user_selector.create_button"
              onClick={() => setShowCreate(true)}
              className="w-full flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-smooth group"
            >
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                <Plus className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-smooth" />
              </div>
              <span className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-smooth">
                Create new profile
              </span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
