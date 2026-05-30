import HabitLib "../lib/habits";
import HabitTypes "../types/habits";
import CommonTypes "../types/common";

mixin (
  habitStore : HabitLib.HabitStore,
  completions : HabitLib.CompletionStore,
  users : HabitLib.UserStore,
) {

  // ── Habits ──────────────────────────────────────────────────────────────────

  public query func getHabits() : async [HabitTypes.Habit] {
    HabitLib.getHabits(habitStore)
  };

  public query func getHabit(id : CommonTypes.HabitId) : async ?HabitTypes.Habit {
    HabitLib.getHabit(habitStore, id)
  };

  public func addHabit(input : HabitTypes.HabitInput) : async HabitTypes.Habit {
    HabitLib.addHabit(habitStore, input)
  };

  public func updateHabit(id : CommonTypes.HabitId, input : HabitTypes.HabitInput) : async ?HabitTypes.Habit {
    HabitLib.updateHabit(habitStore, id, input)
  };

  public func deleteHabit(id : CommonTypes.HabitId) : async Bool {
    HabitLib.deleteHabit(habitStore, id)
  };

  // ── Completions ─────────────────────────────────────────────────────────────

  public query func getCompletions(habitId : CommonTypes.HabitId) : async [HabitTypes.HabitCompletion] {
    HabitLib.getCompletions(completions, habitId)
  };

  public query func getCompletion(habitId : CommonTypes.HabitId, date : CommonTypes.DateStr) : async ?HabitTypes.HabitCompletion {
    HabitLib.getCompletion(completions, habitId, date)
  };

  // Returns the updated completion. Also awards points to user if provided.
  public func addCompletion(input : HabitTypes.CompletionInput, userId : ?CommonTypes.UserId) : async ?HabitTypes.HabitCompletion {
    switch (HabitLib.addCompletion(habitStore, completions, input)) {
      case null null;
      case (?(completion, points)) {
        if (points > 0) {
          switch (userId) {
            case null {};
            case (?uid) {
              ignore HabitLib.addPoints(users, uid, points);
            };
          };
        };
        ?completion
      };
    };
  };

  // ── User Profiles ────────────────────────────────────────────────────────────

  public query func getUserProfile(userId : CommonTypes.UserId) : async ?HabitTypes.UserProfile {
    HabitLib.getUserProfile(users, userId)
  };

  public func updateUserProfile(input : HabitTypes.UserProfileInput) : async HabitTypes.UserProfile {
    HabitLib.upsertUserProfile(users, input)
  };

  // Apply monthly rank decay. Pass today's date (YYYYMMDD). Should only apply on 1st of month.
  public func applyMonthlyDecay(userId : CommonTypes.UserId, todayDate : CommonTypes.DateStr) : async ?HabitTypes.UserProfile {
    HabitLib.applyMonthlyDecay(users, userId, todayDate)
  };
};
