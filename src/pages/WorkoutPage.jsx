import { useNavigate } from "react-router-dom";
import { CaretRight } from "@phosphor-icons/react";
import { EXERCISES } from "../lib/exercises.js";
import s from "./WorkoutPage.module.css";

export default function WorkoutPage() {
  const navigate = useNavigate();
  return (
    <div>
      <h1 className={s.title}>Workout</h1>
      <div className={s.list}>
        {EXERCISES.map((exercise) => (
          <button
            key={exercise.id}
            type="button"
            className={s.exercise}
            onClick={() => exercise.available && navigate(exercise.route)}
            disabled={!exercise.available}
          >
            <span className={s.text}>
              <span className={s.name}>{exercise.name}</span>
              <span className={s.description}>{exercise.description}</span>
            </span>
            {exercise.available ? <CaretRight className={s.caret} weight="bold" /> : <span className={s.soon}>Soon</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
