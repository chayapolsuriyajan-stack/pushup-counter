// Registry of exercises the Workout page can offer — the shape exists so
// adding another exercise doesn't require touching the Workout page's
// layout.
export const EXERCISES = [
  {
    id: "pushup",
    name: "Push-ups",
    description: "Camera-tracked reps with an optional countdown challenge",
    route: "/workout/pushup",
    available: true,
  },
  {
    id: "situp",
    name: "Sit-ups",
    description: "Camera-tracked reps, side-on setup",
    route: "/workout/situp",
    available: true,
  },
  {
    id: "pullup",
    name: "Pull-ups",
    description: "Camera-tracked reps, phone facing the bar",
    route: "/workout/pullup",
    available: true,
  },
];

export function getExercise(id) {
  return EXERCISES.find((e) => e.id === id) ?? null;
}
