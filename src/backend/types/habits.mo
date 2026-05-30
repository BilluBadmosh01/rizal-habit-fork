import CommonTypes "common";

module {
  public type Habit = {
    id : CommonTypes.HabitId;
    name : Text;
    quantity : ?Nat;
    unit : ?Text;
    condition : CommonTypes.Condition;
    difficulty : CommonTypes.Difficulty;
    category : ?Text;
    reminderTime : ?Text;
    streakCount : Nat;
    totalCompletions : Nat;
    createdAt : Int;
  };

  public type HabitCompletion = {
    habitId : CommonTypes.HabitId;
    date : CommonTypes.DateStr;
    quantityValue : ?Nat;
    completed : Bool;
  };

  public type UserProfile = {
    userId : CommonTypes.UserId;
    name : Text;
    totalPoints : Nat;
    currentRank : CommonTypes.Rank;
    lastDecayDate : ?CommonTypes.DateStr;
  };

  // Input types (no id, no computed fields)
  public type HabitInput = {
    name : Text;
    quantity : ?Nat;
    unit : ?Text;
    condition : CommonTypes.Condition;
    difficulty : CommonTypes.Difficulty;
    category : ?Text;
    reminderTime : ?Text;
  };

  public type CompletionInput = {
    habitId : CommonTypes.HabitId;
    date : CommonTypes.DateStr;
    quantityValue : ?Nat;
  };

  public type UserProfileInput = {
    userId : CommonTypes.UserId;
    name : Text;
  };
};
