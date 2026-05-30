import Types "common";

module {
  public type DiaryEntry = {
    userId : Types.UserId;
    date : Types.DateStr;
    title : ?Text;
    body : Text;
    createdAt : Int;
    updatedAt : Int;
  };

  // Composite key for the diary store: "userId|date"
  public type DiaryKey = Text;

  public func makeKey(userId : Types.UserId, date : Types.DateStr) : DiaryKey {
    userId # "|" # date;
  };
};
