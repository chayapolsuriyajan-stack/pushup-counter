import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "@phosphor-icons/react";
import { usePullupSession } from "../hooks/usePullupSession.js";
import { useStore } from "../store/useStore.js";
import { bestSet } from "../lib/store.js";
import CameraStage from "../components/workout/CameraStage.jsx";
import CalibrationBar from "../components/workout/CalibrationBar.jsx";
import CountdownPicker from "../components/workout/CountdownPicker.jsx";
import SessionHud from "../components/workout/SessionHud.jsx";
import SetSummary from "../components/workout/SetSummary.jsx";
import FlameIcon from "../components/workout/FlameIcon.jsx";
import hudStyles from "../components/workout/SessionHud.module.css";
import s from "./SessionPage.module.css";

export default function PullupSessionPage() {
  const navigate = useNavigate();
  const { store, recordSet } = useStore();
  const [mode, setMode] = useState(store.settings.countdownEnabled ? "timed" : "free");
  const [targetSec, setTargetSec] = useState(store.settings.countdownSec);
  const [justRecorded, setJustRecorded] = useState(null); // {summary, isBest} — set once per finished summary

  const session = usePullupSession({
    mode,
    targetSec,
    vibrationEnabled: store.settings.vibration,
    signalSource: store.settings.pullupSignalSource,
  });

  // Persist exactly once per finished set, in an effect rather than during
  // render — recordSet is a real side effect (localStorage write + context
  // update), and calling it directly in the render body would double-fire
  // under StrictMode's intentional double-render, double-recording the set.
  useEffect(() => {
    if (!session.summary) return;
    const priorBest = bestSet(store, "pullup");
    recordSet({
      exercise: "pullup",
      reps: session.summary.reps,
      startedAt: session.summary.startedAt,
      endedAt: session.summary.endedAt,
      mode: session.summary.mode,
      targetMs: session.summary.targetMs,
    });
    setJustRecorded({
      summary: session.summary,
      isBest: priorBest == null || session.summary.reps > priorBest.reps,
    });
    // store/recordSet intentionally excluded: this must run once per new
    // summary object, not on every store update recordSet itself causes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.summary]);

  return (
    <div className={s.screen}>
      <button className={s.exitBtn} onClick={() => navigate("/workout")} aria-label="Exit">
        <X weight="bold" />
      </button>

      {/* The stage bounds the camera-area overlays, so the calibration bar
          ends where the camera does instead of guessing the HUD's height. */}
      <div className={s.stage}>
        <CameraStage videoRef={session.videoRef} canvasRef={session.canvasRef} />
        <div className={s.flameOverlay}>
          <FlameIcon ref={session.flameRef} />
        </div>
        <CalibrationBar
          trackRef={session.trackRef}
          dotRef={session.dotRef}
          zoneStyle={session.zoneStyle}
          calibrationSignal={session.calibrationSignal}
        />
      </div>

      {session.errorMessage && <div className={hudStyles.banner}>{session.errorMessage}</div>}

      {(session.phase === "idle" || session.phase === "error") && (
        <CountdownPicker
          mode={mode}
          targetSec={targetSec}
          onChangeMode={setMode}
          onChangeTarget={setTargetSec}
          onStart={session.start}
        />
      )}

      {session.phase === "finished" && justRecorded && (
        <SetSummary
          summary={session.summary}
          isBest={justRecorded.isBest}
          onAnotherSet={session.start}
          onDone={() => navigate("/workout")}
        />
      )}

      <SessionHud
        repRef={session.repRef}
        timeLeftRef={session.timeLeftRef}
        mode={mode}
        onFinish={session.finish}
      />
    </div>
  );
}
