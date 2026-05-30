import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Text "mo:core/Text";
import DiaryTypes "../types/diary";
import Types "../types/common";

module {
  public type DiaryStore = Map.Map<DiaryTypes.DiaryKey, DiaryTypes.DiaryEntry>;

  public func newDiaryStore() : DiaryStore {
    Map.empty<DiaryTypes.DiaryKey, DiaryTypes.DiaryEntry>();
  };

  public func saveEntry(
    store : DiaryStore,
    userId : Types.UserId,
    date : Types.DateStr,
    title : ?Text,
    body : Text,
  ) {
    let key = DiaryTypes.makeKey(userId, date);
    let now = Time.now();
    let existing = store.get(key);
    let entry : DiaryTypes.DiaryEntry = switch (existing) {
      case (?e) { { e with title; body; updatedAt = now } };
      case null { { userId; date; title; body; createdAt = now; updatedAt = now } };
    };
    store.add(key, entry);
  };

  public func getEntries(
    store : DiaryStore,
    userId : Types.UserId,
  ) : [DiaryTypes.DiaryEntry] {
    let userEntries = store.values()
      |> List.fromIter<DiaryTypes.DiaryEntry>(_)
      |> _.filter(func(e : DiaryTypes.DiaryEntry) : Bool { e.userId == userId });
    // Sort descending by date (lexicographic works for YYYY-MM-DD)
    let sorted = userEntries.sort(func(a : DiaryTypes.DiaryEntry, b : DiaryTypes.DiaryEntry) : { #less; #equal; #greater } {
      Text.compare(b.date, a.date);
    });
    sorted.toArray();
  };

  public func getEntry(
    store : DiaryStore,
    userId : Types.UserId,
    date : Types.DateStr,
  ) : ?DiaryTypes.DiaryEntry {
    store.get(DiaryTypes.makeKey(userId, date));
  };

  public func deleteEntry(
    store : DiaryStore,
    userId : Types.UserId,
    date : Types.DateStr,
  ) : Bool {
    let key = DiaryTypes.makeKey(userId, date);
    let existed = store.get(key);
    switch (existed) {
      case (?_) { store.remove(key); true };
      case null { false };
    };
  };
};
