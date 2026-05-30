import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Text "mo:core/Text";
import CommonTypes "../types/common";
import HabitTypes "../types/habits";

module {
  public type HabitStore = {
    habits : Map.Map<CommonTypes.HabitId, HabitTypes.Habit>;
    var nextId : Nat;
  };

  public type CompletionStore = Map.Map<Text, HabitTypes.HabitCompletion>;
  // key = habitId # "_" # date

  public type UserStore = Map.Map<CommonTypes.UserId, HabitTypes.UserProfile>;

  public func newHabitStore() : HabitStore {
    { habits = Map.empty(); var nextId = 1 };
  };

  public func newCompletionStore() : CompletionStore {
    Map.empty();
  };

  public func newUserStore() : UserStore {
    Map.empty();
  };

  func completionKey(habitId : CommonTypes.HabitId, date : CommonTypes.DateStr) : Text {
    habitId.toText() # "_" # date
  };

  func difficultyPoints(d : CommonTypes.Difficulty) : Nat {
    switch (d) {
      case (#easy) 5;
      case (#medium) 7;
      case (#hard) 10;
    };
  };

  func rankFromPoints(points : Nat) : CommonTypes.Rank {
    if (points >= 1900) #rizal
    else if (points >= 1500) #heroic
    else if (points >= 1200) #diamond
    else if (points >= 900) #platinum
    else if (points >= 600) #gold
    else if (points >= 300) #silver
    else #bronze;
  };

  public func getHabits(store : HabitStore) : [HabitTypes.Habit] {
    store.habits.entries()
      |> List.fromIter<(CommonTypes.HabitId, HabitTypes.Habit)>(_)
      |> _.map<(CommonTypes.HabitId, HabitTypes.Habit), HabitTypes.Habit>(func((_, h)) = h)
      |> _.toArray()
  };

  public func getHabit(store : HabitStore, id : CommonTypes.HabitId) : ?HabitTypes.Habit {
    store.habits.get(id)
  };

  public func addHabit(store : HabitStore, input : HabitTypes.HabitInput) : HabitTypes.Habit {
    let id = store.nextId;
    store.nextId += 1;
    let habit : HabitTypes.Habit = {
      id;
      name = input.name;
      quantity = input.quantity;
      unit = input.unit;
      condition = input.condition;
      difficulty = input.difficulty;
      category = input.category;
      reminderTime = input.reminderTime;
      streakCount = 0;
      totalCompletions = 0;
      createdAt = Time.now();
    };
    store.habits.add(id, habit);
    habit
  };

  public func updateHabit(store : HabitStore, id : CommonTypes.HabitId, input : HabitTypes.HabitInput) : ?HabitTypes.Habit {
    switch (store.habits.get(id)) {
      case null null;
      case (?existing) {
        let updated : HabitTypes.Habit = {
          existing with
          name = input.name;
          quantity = input.quantity;
          unit = input.unit;
          condition = input.condition;
          difficulty = input.difficulty;
          category = input.category;
          reminderTime = input.reminderTime;
        };
        store.habits.add(id, updated);
        ?updated
      };
    };
  };

  public func deleteHabit(store : HabitStore, id : CommonTypes.HabitId) : Bool {
    switch (store.habits.get(id)) {
      case null false;
      case _ {
        store.habits.remove(id);
        true
      };
    };
  };

  public func getCompletions(
    completions : CompletionStore,
    habitId : CommonTypes.HabitId,
  ) : [HabitTypes.HabitCompletion] {
    completions.entries()
      |> List.fromIter<(Text, HabitTypes.HabitCompletion)>(_)
      |> _.filter(func((_, c) : (Text, HabitTypes.HabitCompletion)) : Bool = c.habitId == habitId)
      |> _.map<(Text, HabitTypes.HabitCompletion), HabitTypes.HabitCompletion>(func((_, c)) = c)
      |> _.toArray()
  };

  public func getCompletion(
    completions : CompletionStore,
    habitId : CommonTypes.HabitId,
    date : CommonTypes.DateStr,
  ) : ?HabitTypes.HabitCompletion {
    completions.get(completionKey(habitId, date))
  };

  // Determine if a habit is completed based on condition
  func isCompleted(habit : HabitTypes.Habit, quantityValue : ?Nat) : Bool {
    switch (habit.quantity) {
      case null true; // no quantity = completed when logged
      case (?target) {
        switch (quantityValue) {
          case null false;
          case (?val) {
            switch (habit.condition) {
              case (#at_least) val >= target;
              case (#no_more_than) val <= target;
              case (#exactly) val == target;
            };
          };
        };
      };
    };
  };

  // Returns (completion, pointsEarned)
  public func addCompletion(
    store : HabitStore,
    completions : CompletionStore,
    input : HabitTypes.CompletionInput,
  ) : ?(HabitTypes.HabitCompletion, Nat) {
    switch (store.habits.get(input.habitId)) {
      case null null;
      case (?habit) {
        let completed = isCompleted(habit, input.quantityValue);
        let key = completionKey(input.habitId, input.date);
        let existing = completions.get(key);
        let wasCompleted = switch (existing) {
          case (?e) e.completed;
          case null false;
        };

        let completion : HabitTypes.HabitCompletion = {
          habitId = input.habitId;
          date = input.date;
          quantityValue = input.quantityValue;
          completed;
        };
        completions.add(key, completion);

        // Update streak and completions on habit
        var newStreakCount = habit.streakCount;
        var newTotalCompletions = habit.totalCompletions;

        if (completed and not wasCompleted) {
          newTotalCompletions += 1;
          newStreakCount += 1;
        } else if (not completed and wasCompleted) {
          // un-completing: decrement
          if (newTotalCompletions > 0) newTotalCompletions -= 1;
          if (newStreakCount > 0) newStreakCount -= 1;
        };

        let updatedHabit : HabitTypes.Habit = {
          habit with
          streakCount = newStreakCount;
          totalCompletions = newTotalCompletions;
        };
        store.habits.add(input.habitId, updatedHabit);

        let pointsEarned = if (completed and not wasCompleted) difficultyPoints(habit.difficulty) else 0;
        ?(completion, pointsEarned)
      };
    };
  };

  public func getUserProfile(users : UserStore, userId : CommonTypes.UserId) : ?HabitTypes.UserProfile {
    users.get(userId)
  };

  public func upsertUserProfile(users : UserStore, input : HabitTypes.UserProfileInput) : HabitTypes.UserProfile {
    let profile : HabitTypes.UserProfile = switch (users.get(input.userId)) {
      case null {
        {
          userId = input.userId;
          name = input.name;
          totalPoints = 0;
          currentRank = #bronze;
          lastDecayDate = null;
        };
      };
      case (?existing) {
        { existing with name = input.name };
      };
    };
    users.add(input.userId, profile);
    profile
  };

  public func addPoints(users : UserStore, userId : CommonTypes.UserId, points : Nat) : ?HabitTypes.UserProfile {
    switch (users.get(userId)) {
      case null null;
      case (?profile) {
        let newPoints = profile.totalPoints + points;
        let updated : HabitTypes.UserProfile = {
          profile with
          totalPoints = newPoints;
          currentRank = rankFromPoints(newPoints);
        };
        users.add(userId, updated);
        ?updated
      };
    };
  };

  // Monthly decay: reduce points by 50%. Should be called on 1st of month.
  public func applyMonthlyDecay(users : UserStore, userId : CommonTypes.UserId, todayDate : CommonTypes.DateStr) : ?HabitTypes.UserProfile {
    switch (users.get(userId)) {
      case null null;
      case (?profile) {
        // Check if already decayed this month (first 8 chars = YYYYMMDD, first 6 = YYYYMM)
        let alreadyDecayed = switch (profile.lastDecayDate) {
          case null false;
          case (?d) {
            // Compare YYYYMM portions by extracting first 6 chars as Text
            d.size() >= 6 and todayDate.size() >= 6 and
            Text.fromArray(d.toArray().sliceToArray(0, 6)) == Text.fromArray(todayDate.toArray().sliceToArray(0, 6))
          };
        };
        if (alreadyDecayed) {
          ?profile
        } else {
          let newPoints = profile.totalPoints / 2;
          let updated : HabitTypes.UserProfile = {
            profile with
            totalPoints = newPoints;
            currentRank = rankFromPoints(newPoints);
            lastDecayDate = ?todayDate;
          };
          users.add(userId, updated);
          ?updated
        };
      };
    };
  };
};
