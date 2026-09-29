import { useState } from "react";
import { Check } from "@phosphor-icons/react";
import { useStore } from "../store/useStore.js";
import Toggle from "../components/ui/Toggle.jsx";
import SegmentedControl from "../components/ui/SegmentedControl.jsx";
import Button from "../components/ui/Button.jsx";
import ListRow from "../components/ui/ListRow.jsx";
import s from "./SettingsPage.module.css";

const DURATIONS = [30, 60, 90, 120];

const SIGNAL_OPTIONS = [
  { value: "auto", label: "Auto", description: "Watches every signal, picks whichever tracks best" },
  { value: "angle", label: "Elbow angle", description: "Classic joint-bend measurement" },
  { value: "width", label: "Shoulder width", description: "Apparent shoulder-to-shoulder distance" },
  { value: "shoulderWrist", label: "Shoulder-to-wrist", description: "Vertical distance from shoulder to wrist" },
  { value: "noseY", label: "Nose position", description: "Vertical position of your nose in frame" },
  { value: "shoulderHip", label: "Shoulder-to-hip", description: "Vertical torso distance (form diagnostic, not really a rep signal)" },
];

const SITUP_SIGNAL_OPTIONS = [
  { value: "auto", label: "Auto", description: "Watches both signals, picks whichever tracks best" },
  { value: "torsoAngle", label: "Torso angle", description: "Angle of your torso relative to the floor" },
  { value: "headLevel", label: "Head position", description: "Vertical position of your head in frame" },
];

const PULLUP_SIGNAL_OPTIONS = [
  { value: "auto", label: "Auto", description: "Watches every signal, picks whichever tracks best" },
  { value: "chinOverBar", label: "Chin over bar", description: "Height of your nose relative to your hands" },
  { value: "elbowAngle", label: "Elbow angle", description: "Bend at the elbow, straight arms at the bottom" },
  { value: "shoulderWrist", label: "Shoulder-to-wrist", description: "Vertical gap between shoulder and hands" },
];

// One picker section per exercise, each writing its own independent setting.
const SIGNAL_PICKERS = [
  { title: "Push-up signal source", settingKey: "signalSource", options: SIGNAL_OPTIONS },
  { title: "Sit-up signal source", settingKey: "situpSignalSource", options: SITUP_SIGNAL_OPTIONS },
  { title: "Pull-up signal source", settingKey: "pullupSignalSource", options: PULLUP_SIGNAL_OPTIONS },
];

export default function SettingsPage() {
  const { store, updateSettings, clearAll } = useStore();
  const { settings } = store;
  const [confirmingClear, setConfirmingClear] = useState(false);

  function handleClear() {
    if (!confirmingClear) {
      setConfirmingClear(true);
      return;
    }
    clearAll();
    setConfirmingClear(false);
  }

  return (
    <div>
      <h1 className={s.title}>Settings</h1>

      <div className={s.section}>
        <div className={s.sectionTitle}>Countdown challenge</div>
        <div className={s.row}>
          <span className={s.rowLabel}>Default to countdown mode</span>
          <Toggle
            checked={settings.countdownEnabled}
            onChange={(v) => updateSettings({ countdownEnabled: v })}
            label="Default to countdown mode"
          />
        </div>
        {settings.countdownEnabled && (
          <div className={s.durationGroup}>
            <SegmentedControl
              options={DURATIONS.map((d) => ({ value: d, label: `${d}s` }))}
              value={settings.countdownSec}
              onChange={(v) => updateSettings({ countdownSec: v })}
            />
          </div>
        )}
      </div>

      <div className={s.section}>
        <div className={s.sectionTitle}>Feedback</div>
        <div className={s.row}>
          <span className={s.rowLabel}>Vibrate on each rep</span>
          <Toggle
            checked={settings.vibration}
            onChange={(v) => updateSettings({ vibration: v })}
            label="Vibrate on each rep"
          />
        </div>
      </div>

      {SIGNAL_PICKERS.map(({ title, settingKey, options }) => (
        <div key={settingKey} className={s.section}>
          <div className={s.sectionTitle}>{title}</div>
          <div className={s.signalList}>
            {options.map((opt) => (
              <button
                key={opt.value}
                className={s.signalOption}
                onClick={() => updateSettings({ [settingKey]: opt.value })}
                aria-pressed={settings[settingKey] === opt.value}
              >
                <ListRow
                  title={opt.label}
                  subtitle={opt.description}
                  trailing={settings[settingKey] === opt.value ? <Check className={s.check} weight="bold" /> : null}
                />
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className={s.section}>
        <div className={s.sectionTitle}>Data</div>
        <Button variant="danger" full onClick={handleClear}>
          {confirmingClear ? "Tap again to permanently clear all data" : "Clear all data"}
        </Button>
      </div>
    </div>
  );
}
