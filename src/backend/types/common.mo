module {
  public type HabitId = Nat;
  public type UserId = Text;
  public type DateStr = Text; // YYYYMMDD format

  public type Condition = {
    #at_least;
    #no_more_than;
    #exactly;
  };

  public type Difficulty = {
    #easy;
    #medium;
    #hard;
  };

  public type Rank = {
    #bronze;
    #silver;
    #gold;
    #platinum;
    #diamond;
    #heroic;
    #rizal;
  };
};
