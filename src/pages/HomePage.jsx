import { useNavigate } from "react-router-dom";
import { useStore } from "../store/useStore.js";
import { currentStreak, todayTotal, heatmapData, dailySeries } from "../lib/store.js";
import Card from "../components/ui/Card.jsx";
import MetricTile from "../components/ui/MetricTile.jsx";
import Button from "../components/ui/Button.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Heatmap from "../components/charts/Heatmap.jsx";
import LineChart from "../components/charts/LineChart.jsx";
import s from "./HomePage.module.css";

export default function HomePage() {
  const navigate = useNavigate();
  const { store } = useStore();
  const streak = currentStreak(store);
  const today = todayTotal(store);
  const hasAnyHistory = store.sets.length > 0 || store.legacyDays.length > 0;

  return (
    <div className={s.page}>
      <h1>Push-up Counter</h1>

      <div className={s.stats}>
        <MetricTile value={today} label="Reps today" />
        <MetricTile value={streak} label="Day streak" />
      </div>

      <Button variant="primary" full large onClick={() => navigate("/workout")}>
        Start workout
      </Button>

      <Card>
        <h2 className={s.cardTitle}>Activity</h2>
        {hasAnyHistory ? (
          <Heatmap repsByDay={heatmapData(store)} />
        ) : (
          <EmptyState title="No workouts yet">Your activity shows up here once you log a set.</EmptyState>
        )}
      </Card>

      {hasAnyHistory && (
        <Card>
          <h2 className={s.cardTitle}>Last 30 days</h2>
          <LineChart series={dailySeries(store, 30)} />
        </Card>
      )}
    </div>
  );
}
