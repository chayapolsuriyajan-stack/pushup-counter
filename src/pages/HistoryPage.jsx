import { useStore } from "../store/useStore.js";
import { groupByDay, bestSet } from "../lib/store.js";
import { EXERCISES, getExercise } from "../lib/exercises.js";
import ListRow from "../components/ui/ListRow.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { dayKey, addDays, parseDayKey } from "../lib/dates.js";
import s from "./HistoryPage.module.css";

function formatTime(ms) {
  return new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatDay(key) {
  if (key === dayKey()) return "Today";
  if (key === dayKey(addDays(new Date(), -1))) return "Yesterday";
  return parseDayKey(key).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}

export default function HistoryPage() {
  const { store } = useStore();
  const byDay = groupByDay(store);
  const legacyByDate = new Map(store.legacyDays.map((d) => [d.date, d.reps]));
  const bests = EXERCISES.map((ex) => ({ ex, best: bestSet(store, ex.id) })).filter(({ best }) => best);

  // Union of every date that has either individual sets or a legacy
  // day-total, most recent first.
  const allDates = [...new Set([...byDay.map((d) => d.date), ...legacyByDate.keys()])].sort((a, b) =>
    a < b ? 1 : -1,
  );

  if (allDates.length === 0) {
    return (
      <div>
        <h1 className={s.title}>History</h1>
        <EmptyState title="No sets logged yet">Finish a set and it'll show up here.</EmptyState>
      </div>
    );
  }

  const setsByDate = new Map(byDay.map((d) => [d.date, d.sets]));

  return (
    <div>
      <h1 className={s.title}>History</h1>
      {bests.length > 0 && (
        <section className={s.section}>
          <h2 className={s.sectionTitle}>Best sets</h2>
          {bests.map(({ ex, best }) => (
            <ListRow key={ex.id} title={ex.name} trailing={`${best.reps} reps`} />
          ))}
        </section>
      )}
      {allDates.map((date) => {
        const sets = setsByDate.get(date) ?? [];
        const legacyReps = legacyByDate.get(date);
        return (
          <section key={date} className={s.section}>
            <h2 className={s.sectionTitle}>{formatDay(date)}</h2>
            {legacyReps != null && (
              <ListRow title="Day total" badge="Pre-v2 · day total" trailing={`${legacyReps} reps`} />
            )}
            {sets.map((set) => (
              <ListRow
                key={set.id}
                title={getExercise(set.exercise)?.name ?? set.exercise}
                subtitle={
                  set.mode === "timed"
                    ? `${formatTime(set.startedAt)}, ${set.targetMs / 1000}s countdown`
                    : `${formatTime(set.startedAt)}, ${(set.durationMs / 1000).toFixed(0)}s`
                }
                trailing={`${set.reps} reps`}
              />
            ))}
          </section>
        );
      })}
    </div>
  );
}
