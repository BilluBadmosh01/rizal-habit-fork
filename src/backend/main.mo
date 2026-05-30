import HabitLib "lib/habits";
import HabitsMixin "mixins/habits-api";
import DiaryLib "lib/diary";
import DiaryMixin "mixins/diary-api";

actor {
  let habitStore = HabitLib.newHabitStore();
  let completions = HabitLib.newCompletionStore();
  let users = HabitLib.newUserStore();

  include HabitsMixin(habitStore, completions, users);
  let diaryStore = DiaryLib.newDiaryStore();
  include DiaryMixin(diaryStore);
};
