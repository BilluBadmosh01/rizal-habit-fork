import DiaryLib "../lib/diary";
import DiaryTypes "../types/diary";
import Types "../types/common";

mixin (diaryStore : DiaryLib.DiaryStore) {
  public func saveDiaryEntry(
    userId : Types.UserId,
    date : Types.DateStr,
    title : ?Text,
    body : Text,
  ) : async () {
    DiaryLib.saveEntry(diaryStore, userId, date, title, body);
  };

  public func getDiaryEntries(userId : Types.UserId) : async [DiaryTypes.DiaryEntry] {
    DiaryLib.getEntries(diaryStore, userId);
  };

  public func getDiaryEntry(
    userId : Types.UserId,
    date : Types.DateStr,
  ) : async ?DiaryTypes.DiaryEntry {
    DiaryLib.getEntry(diaryStore, userId, date);
  };

  public func deleteDiaryEntry(
    userId : Types.UserId,
    date : Types.DateStr,
  ) : async Bool {
    DiaryLib.deleteEntry(diaryStore, userId, date);
  };
};
