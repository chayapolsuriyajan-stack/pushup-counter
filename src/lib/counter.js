// Pure rep-counting logic. No DOM, no camera — just a signal in, state out.
// Tune these against your real body and camera distance.
export const CONFIG = {
  downEnter: 90,   // elbow angle must drop below this to register the bottom
  upEnter: 160,    // elbow angle must rise above this to complete the rep
  minRepMs: 400,   // reject anything faster than this as jitter/noise
  minVisibility: 0.6,   // ignore landmarks the model isn't confident about

  // SignalCalibrator tuning — see that class below.
  minSwingAngleDeg: 40,        // min observed elbow-angle swing before it can be trusted
  minSwingWidthFrac: 0.02,     // min observed shoulder-width swing before it can be trusted
  minSwingShoulderWristFrac: 0.03, // min observed shoulder-to-wrist swing before it can be trusted
  minSwingNoseYFrac: 0.02,         // min observed nose-Y swing before it can be trusted
  minSwingShoulderHipFrac: 0.02,   // min observed shoulder-to-hip swing before it can be trusted
  // 3s, not the original 500ms: 500ms was barely enough time to prop the
  // phone up, let alone get into position, so the calibrator could lock
  // onto pure setup-fumbling jitter before any real motion happened.
  calibrationWarmupMs: 3000,
  calibrationEmaAlpha: 0.25,   // smoothing factor for ordinary per-frame landmark jitter
  maxJumpAngleDeg: 60,         // reject a single-frame angle sample that jumps more than this
  maxJumpWidthFrac: 0.15,      // reject a single-frame width sample that jumps more than this
  maxJumpShoulderWristFrac: 0.2,   // reject a single-frame shoulder-wrist sample that jumps more than this
  maxJumpNoseYFrac: 0.15,          // reject a single-frame nose-Y sample that jumps more than this
  maxJumpShoulderHipFrac: 0.15,    // reject a single-frame shoulder-hip sample that jumps more than this

  // Sit-up signal tuning — unverified estimates, needs real on-device
  // tuning, same as the push-up constants above were before real footage.
  minSwingHeadLevelFrac: 0.02,  // same underlying signal as noseY — reuse its value
  maxJumpHeadLevelFrac: 0.15,
  minSwingTorsoAngleDeg: 20,    // smaller expected range of motion than the elbow's 40
  maxJumpTorsoAngleDeg: 35,

  // Pull-up signal tuning — unverified estimates, needs real on-device
  // tuning, same as the sit-up constants above.
  minSwingChinOverBarFrac: 0.05,  // nose travels a large share of frame height per rep
  maxJumpChinOverBarFrac: 0.2,
};

// Thresholds for the post-calibration phase, once a signal has been
// normalized to 0 (down) .. 1 (up). Mirrors the original 90/160 out of a
// ~180 degree range (50%/89%), nudged to 85% so a rep doesn't require
// hitting the literal extreme of the observed range.
export const NORMALIZED_CONFIG = {
  downEnter: 0.5,
  upEnter: 0.85,
  minRepMs: CONFIG.minRepMs,
  minVisibility: CONFIG.minVisibility,
};

/**
 * Angle (in degrees) at `b` formed by points a-b-c, e.g. shoulder-elbow-wrist.
 * Points are {x, y, z} in metres (MediaPipe worldLandmarks).
 */
export function jointAngle(a, b, c) {
  const v1 = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  const v2 = { x: c.x - b.x, y: c.y - b.y, z: c.z - b.z };
  const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
  const mag1 = Math.hypot(v1.x, v1.y, v1.z);
  const mag2 = Math.hypot(v2.x, v2.y, v2.z);
  if (mag1 === 0 || mag2 === 0) return null;
  const cos = Math.min(1, Math.max(-1, dot / (mag1 * mag2)));
  return (Math.acos(cos) * 180) / Math.PI;
}

/**
 * Two-state rep counter (UP / DOWN) with hysteresis: the gap between
 * downEnterAngle and upEnterAngle means no rep can be counted while the
 * angle sits in between, which is what makes small jitter harmless.
 */
export class RepCounter {
  constructor(config = CONFIG) {
    this.config = config;
    this.state = "UP";
    this.reps = 0;
    this.lastRepAt = 0;
  }

  reset() {
    this.state = "UP";
    this.reps = 0;
    this.lastRepAt = 0;
  }

  /** Feed one sample (raw angle in degrees, or a normalized 0..1 position) at time `now` (ms). */
  update(value, now) {
    if (value == null) return this.reps;
    const { downEnter, upEnter, minRepMs } = this.config;

    if (this.state === "UP" && value < downEnter) {
      this.state = "DOWN";
    } else if (this.state === "DOWN" && value > upEnter) {
      if (now - this.lastRepAt >= minRepMs) {
        this.reps += 1;
        this.lastRepAt = now;
      }
      this.state = "UP";
    }
    return this.reps;
  }
}

/**
 * Pick the elbow (left or right) with the higher visibility score, since a
 * side-on camera occludes one arm. Returns {shoulder, elbow, wrist} world
 * landmarks, or null if neither side is confident enough.
 */
export function pickVisibleArm(worldLandmarks, landmarks, minVisibility) {
  const sides = [
    { shoulder: 11, elbow: 13, wrist: 15 }, // left
    { shoulder: 12, elbow: 14, wrist: 16 }, // right
  ];
  let best = null;
  let bestVis = -1;
  for (const side of sides) {
    const vis = landmarks[side.elbow]?.visibility ?? 0;
    if (vis > bestVis) {
      bestVis = vis;
      best = side;
    }
  }
  if (!best || bestVis < minVisibility) return null;
  return {
    shoulder: worldLandmarks[best.shoulder],
    elbow: worldLandmarks[best.elbow],
    wrist: worldLandmarks[best.wrist],
  };
}

/**
 * Alternative signal for head-on camera placements, where elbow angle
 * foreshortens badly: apparent shoulder width in normalised 2D image
 * coordinates. As the torso approaches the camera (bottom of a push-up
 * done facing the phone) this grows; as it retreats, it shrinks. Distance
 * scale is setup-dependent (phone distance varies) — SignalCalibrator
 * normalizes it against its own observed range rather than any fixed scale.
 */
export function apparentShoulderWidth(landmarks, minVisibility) {
  const l = landmarks[11];
  const r = landmarks[12];
  if (!l || !r) return null;
  if (
    minVisibility != null &&
    ((l.visibility ?? 0) < minVisibility || (r.visibility ?? 0) < minVisibility)
  ) {
    return null;
  }
  return Math.hypot(l.x - r.x, l.y - r.y);
}

/**
 * Alternative signal: vertical (image-Y) distance between shoulder and
 * wrist on whichever arm is more visible. The wrist stays planted on the
 * ground through a push-up while the shoulder rises and falls with the
 * elbow bend, so this is a direct 2D vertical motion rather than an
 * apparent-size/depth cue — a different failure mode than shoulder-width.
 * Assumed polarity: larger = arm more extended = "up". Unverified without
 * real footage; if this turns out backwards, flip the `invert` flag for
 * "shoulderWrist" in SIGNAL_DEFS below.
 */
export function shoulderToWristVertical(landmarks, minVisibility) {
  const sides = [
    { shoulder: 11, wrist: 15 }, // left
    { shoulder: 12, wrist: 16 }, // right
  ];
  let best = null;
  let bestVis = -1;
  for (const side of sides) {
    const shoulderVis = landmarks[side.shoulder]?.visibility ?? 0;
    const wristVis = landmarks[side.wrist]?.visibility ?? 0;
    const vis = Math.min(shoulderVis, wristVis);
    if (vis > bestVis) {
      bestVis = vis;
      best = side;
    }
  }
  if (!best || bestVis < minVisibility) return null;
  const shoulder = landmarks[best.shoulder];
  const wrist = landmarks[best.wrist];
  if (!shoulder || !wrist) return null;
  return Math.abs(shoulder.y - wrist.y);
}

/**
 * Alternative signal: vertical (image-Y) position of the nose. Isolates
 * just the up/down component of head motion during a push-up, with no
 * angle math or depth estimation involved.
 * Assumed polarity: unverified — see SIGNAL_DEFS below for the current guess.
 */
export function noseVerticalPosition(landmarks, minVisibility) {
  const nose = landmarks[0];
  if (!nose) return null;
  if (minVisibility != null && (nose.visibility ?? 0) < minVisibility) return null;
  return nose.y;
}

/**
 * Diagnostic signal, not really a rep-counting candidate: vertical distance
 * between shoulder and hip midpoints. In a strict plank push-up this
 * shouldn't change much (the torso stays rigid), so a big swing here says
 * more about form (sagging/piking) than about rep count.
 */
export function shoulderToHipVertical(landmarks, minVisibility) {
  const ls = landmarks[11];
  const rs = landmarks[12];
  const lh = landmarks[23];
  const rh = landmarks[24];
  if (!ls || !rs || !lh || !rh) return null;
  if (
    minVisibility != null &&
    ((ls.visibility ?? 0) < minVisibility ||
      (rs.visibility ?? 0) < minVisibility ||
      (lh.visibility ?? 0) < minVisibility ||
      (rh.visibility ?? 0) < minVisibility)
  ) {
    return null;
  }
  const shoulderMidY = (ls.y + rs.y) / 2;
  const hipMidY = (lh.y + rh.y) / 2;
  return Math.abs(shoulderMidY - hipMidY);
}

/**
 * Sit-up signal: angle (degrees) of the hip->shoulder line relative to
 * horizontal, for the more-visible body side (camera is side-on, so one
 * side is occluded — same visibility-based side selection as
 * `pickVisibleArm`/`shoulderToWristVertical`). Lying flat, shoulder and hip
 * sit at nearly the same image-Y, so the line is near-horizontal (angle near
 * 0). Sitting up, the shoulder rises relative to the hip and the angle opens
 * toward vertical. `Math.abs(dx)` folds a left- or right-leaning torso onto
 * the same positive range regardless of which side won visibility.
 * Assumed polarity: larger angle = more upright = "up" (mirrors the
 * push-up `angle` signal's convention). Unverified without real footage —
 * see SIGNAL_DEFS below.
 */
export function torsoAngle(landmarks, minVisibility) {
  const sides = [
    { hip: 23, shoulder: 11 }, // left
    { hip: 24, shoulder: 12 }, // right
  ];
  let best = null;
  let bestVis = -1;
  for (const side of sides) {
    const hipVis = landmarks[side.hip]?.visibility ?? 0;
    const shoulderVis = landmarks[side.shoulder]?.visibility ?? 0;
    const vis = Math.min(hipVis, shoulderVis);
    if (vis > bestVis) {
      bestVis = vis;
      best = side;
    }
  }
  if (!best || bestVis < minVisibility) return null;
  const hip = landmarks[best.hip];
  const shoulder = landmarks[best.shoulder];
  if (!hip || !shoulder) return null;
  const dx = shoulder.x - hip.x;
  const dy = shoulder.y - hip.y; // negative when shoulder is above hip in image
  return (Math.atan2(-dy, Math.abs(dx)) * 180) / Math.PI;
}

/**
 * Pull-up signal: how far the nose sits above the hands, in image-Y. The
 * hands stay fixed on the bar while the head travels, so this measures the
 * literal "chin over the bar" criterion. Uses the mean of whichever wrists
 * are visible (one may be occluded by the other arm or the bar).
 * Returns wristY - noseY: negative while hanging (nose below the hands),
 * rising toward zero or above at the top.
 * Assumed polarity: larger = up. Unverified without real footage — see
 * PULLUP_SIGNAL_DEFS below.
 */
export function chinOverBar(landmarks, minVisibility) {
  const nose = landmarks[0];
  if (!nose || (nose.visibility ?? 0) < minVisibility) return null;
  const wrists = [landmarks[15], landmarks[16]].filter((w) => w && (w.visibility ?? 0) >= minVisibility);
  if (wrists.length === 0) return null;
  const wristY = wrists.reduce((sum, w) => sum + w.y, 0) / wrists.length;
  return wristY - nose.y;
}

// Order matters for auto-race tie-breaking: when two signals tie exactly on
// observed swing, the first one in this list wins (mirrors the original
// hardcoded "angle wins ties" behavior).
export const SIGNAL_NAMES = ["angle", "width", "shoulderWrist", "noseY", "shoulderHip"];

export const SIGNAL_DEFS = {
  angle: { invert: false, minSwing: CONFIG.minSwingAngleDeg, maxJump: CONFIG.maxJumpAngleDeg },
  width: { invert: true, minSwing: CONFIG.minSwingWidthFrac, maxJump: CONFIG.maxJumpWidthFrac },
  shoulderWrist: {
    invert: false,
    minSwing: CONFIG.minSwingShoulderWristFrac,
    maxJump: CONFIG.maxJumpShoulderWristFrac,
  },
  noseY: { invert: true, minSwing: CONFIG.minSwingNoseYFrac, maxJump: CONFIG.maxJumpNoseYFrac },
  shoulderHip: {
    invert: false,
    minSwing: CONFIG.minSwingShoulderHipFrac,
    maxJump: CONFIG.maxJumpShoulderHipFrac,
  },
};

// Sit-up signal set — kept separate from SIGNAL_NAMES/SIGNAL_DEFS above
// rather than merged into them, since push-up and sit-up sessions each
// construct their own SignalCalibrator with only their own candidates.
// torsoAngle listed first: it's the closer analog to push-ups' primary
// `angle` signal, so it wins exact swing ties.
export const SITUP_SIGNAL_NAMES = ["torsoAngle", "headLevel"];

export const SITUP_SIGNAL_DEFS = {
  torsoAngle: { invert: false, minSwing: CONFIG.minSwingTorsoAngleDeg, maxJump: CONFIG.maxJumpTorsoAngleDeg },
  headLevel: { invert: true, minSwing: CONFIG.minSwingHeadLevelFrac, maxJump: CONFIG.maxJumpHeadLevelFrac },
};

// Pull-up signal set. The elbow angle and shoulder-to-wrist signals reuse
// the push-up functions but flip polarity: in a pull-up, straight arms and
// a long shoulder-to-wrist gap are the bottom (hang), not the top.
// chinOverBar listed first: it's the literal rep criterion, so it wins
// exact swing ties.
export const PULLUP_SIGNAL_NAMES = ["chinOverBar", "elbowAngle", "shoulderWrist"];

export const PULLUP_SIGNAL_DEFS = {
  chinOverBar: { invert: false, minSwing: CONFIG.minSwingChinOverBarFrac, maxJump: CONFIG.maxJumpChinOverBarFrac },
  elbowAngle: { invert: true, minSwing: CONFIG.minSwingAngleDeg, maxJump: CONFIG.maxJumpAngleDeg },
  shoulderWrist: {
    invert: true,
    minSwing: CONFIG.minSwingShoulderWristFrac,
    maxJump: CONFIG.maxJumpShoulderWristFrac,
  },
};

/**
 * Watches every candidate signal it's given and either (a) races them all
 * and locks onto whichever shows a real range of motion first — the
 * original "Auto" behavior — or (b) with a `forcedSignal`, calibrates only
 * that one, ignoring how the others behave. Manual forcing exists so a
 * single signal's real rep-counting accuracy can be tested in isolation,
 * without the auto-race silently picking a different one.
 *
 * Locks onto a signal exactly once per session and never re-evaluates the
 * choice, so the bar/counter can't flicker between two different physical
 * quantities mid-set.
 */
export class SignalCalibrator {
  constructor(config = CONFIG, forcedSignal = null, signalNames = SIGNAL_NAMES, signalDefs = SIGNAL_DEFS) {
    this.config = config;
    this.forcedSignal = forcedSignal;
    this.signalNames = signalNames;
    this.signalDefs = signalDefs;
    this.locked = false;
    this.signal = null;
    this.startedAt = null;
    this._tracks = new Map(this.signalNames.map((name) => [name, this._freshTrack()]));
  }

  _freshTrack() {
    return { ema: null, min: null, max: null };
  }

  /** signals: subset of this.signalNames, keyed by name — null/absent = not observed this frame. */
  update(signals, now) {
    const anyValue = this.signalNames.some((name) => signals[name] != null);
    if (this.startedAt == null && anyValue) this.startedAt = now;

    if (this.locked) {
      const raw = signals[this.signal];
      if (raw != null) {
        this._observe(this._tracks.get(this.signal), raw, this.signalDefs[this.signal].maxJump);
      }
      return;
    }

    const namesToObserve = this.forcedSignal ? [this.forcedSignal] : this.signalNames;
    for (const name of namesToObserve) {
      const raw = signals[name];
      if (raw != null) {
        this._observe(this._tracks.get(name), raw, this.signalDefs[name].maxJump);
      }
    }
    this._maybeLockIn(now);
  }

  // Rejects a single-frame sample that jumps implausibly far from the last
  // smoothed value (a wild landmark misdetection, not real motion), then
  // folds anything that survives into a light EMA before updating the
  // running min/max.
  _observe(track, raw, maxJump) {
    if (track.ema != null && Math.abs(raw - track.ema) > maxJump) return;
    const alpha = this.config.calibrationEmaAlpha;
    track.ema = track.ema == null ? raw : track.ema + alpha * (raw - track.ema);
    track.min = track.min == null ? track.ema : Math.min(track.min, track.ema);
    track.max = track.max == null ? track.ema : Math.max(track.max, track.ema);
  }

  _swing(track) {
    return track.min != null && track.max != null ? track.max - track.min : 0;
  }

  _maybeLockIn(now) {
    if (this.startedAt == null) return;
    if (now - this.startedAt < this.config.calibrationWarmupMs) return;

    if (this.forcedSignal) {
      const track = this._tracks.get(this.forcedSignal);
      if (this._swing(track) >= this.signalDefs[this.forcedSignal].minSwing) {
        this._lockIn(this.forcedSignal, track);
      }
      return;
    }

    let winner = null;
    let winnerSwing = -1;
    for (const name of this.signalNames) {
      const track = this._tracks.get(name);
      const swing = this._swing(track);
      if (swing >= this.signalDefs[name].minSwing && swing > winnerSwing) {
        winner = name;
        winnerSwing = swing;
      }
    }
    if (winner) this._lockIn(winner, this._tracks.get(winner));
  }

  _lockIn(signal, track) {
    const pad = (track.max - track.min) * 0.05;
    track.min -= pad;
    track.max += pad;
    this.signal = signal;
    this.locked = true;
  }

  /** Normalized position: 0 = bottom of calibrated range (down), 1 = top (up). null if not ready. */
  position(signals) {
    if (!this.locked) return null;
    const track = this._tracks.get(this.signal);
    const raw = signals[this.signal];
    if (raw == null || track.min == null || track.max == null || track.max === track.min) return null;
    const frac = Math.min(1, Math.max(0, (raw - track.min) / (track.max - track.min)));
    return this.signalDefs[this.signal].invert ? 1 - frac : frac;
  }
}
