import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import voData from "./voOcean30.json";

export const OCEAN_FPS = 60;
export const OCEAN_FRAMES = 1680; // 28.0s @ 60fps

export const EASE_SNAP = Easing.bezier(0.83, 0, 0.17, 1); // Aggressive After Effects whip/zoom curve
export const EASE_EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1); // Smooth cinema settle
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

export const FONT_DISPLAY = "'Montserrat', 'Inter', sans-serif";
export const FONT_SERIF = "'Playfair Display', Georgia, serif";
export const FONT_SANS = "'Inter', system-ui, sans-serif";
export const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

export const COLORS = {
  bg: "#05080F",
  cyan: "#38BDF8",
  electric: "#00E5FF",
  amber: "#F59E0B",
  red: "#EF4444",
  paper: "#F8F7F4",
} as const;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const pRange = (frame: number, start: number, dur: number, easing = EASE_EXPO_OUT) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Subtle 35mm organic camera breathing (never static/robotic) */
export const useCameraDrift = (ampX = 5, ampY = 4, ampRot = 0.25) => {
  const f = useCurrentFrame();
  const t = f / OCEAN_FPS;
  return {
    x: Math.sin(t * 1.15) * ampX + Math.cos(t * 0.52) * (ampX * 0.5),
    y: Math.cos(t * 0.92) * ampY + Math.sin(t * 0.44) * (ampY * 0.5),
    rot: Math.sin(t * 0.65) * ampRot,
  };
};

/** Damped camera impact shake (for anchor strike / impact frames) */
export const getShake = (frame: number, impactFrame: number, strength = 18, dur = 26) => {
  const dt = frame - impactFrame;
  if (dt < 0 || dt > dur) return { x: 0, y: 0, rot: 0 };
  const decay = Math.pow(1 - dt / dur, 2.2);
  return {
    x: Math.sin(dt * 2.9) * strength * decay,
    y: Math.cos(dt * 3.7) * strength * 0.75 * decay,
    rot: Math.sin(dt * 4.1) * 1.4 * decay,
  };
};

/** Subtle film grain + anamorphic cinematic vignette + top/bottom subtle letterbox feel */
export const CinemaGradeOverlay: React.FC<{ readonly tint?: string }> = ({ tint = "rgba(0,0,0,0)" }) => {
  const frame = useCurrentFrame();
  // Stepped 12fps subtle texture jitter for real film feel
  const seed = Math.floor(frame / 5);
  const gx = ((seed * 47) % 120) - 60;
  const gy = ((seed * 83) % 120) - 60;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 40 }}>
      {tint !== "rgba(0,0,0,0)" ? <AbsoluteFill style={{ background: tint }} /> : null}
      {/* Cinematic edge vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 46%, rgba(3,5,10,0.68) 100%)",
        }}
      />
      {/* Bottom gradient feather so captions sit naturally in the frame without ugly boxes */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 360,
          background: "linear-gradient(180deg, rgba(4,7,14,0) 0%, rgba(4,7,14,0.82) 100%)",
        }}
      />
      {/* Ultra-subtle tactile scan/film grain texture */}
      <div
        style={{
          position: "absolute",
          inset: -80,
          opacity: 0.045,
          transform: `translate(${gx}px, ${gy}px)`,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.65) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.4) 1px, transparent 0)",
          backgroundSize: "28px 28px",
          backgroundPosition: "0 0, 14px 14px",
        }}
      />
    </AbsoluteFill>
  );
};

/** Masked kinetic line rising cleanly out of invisible aperture */
export const KineticMask: React.FC<{
  readonly children: React.ReactNode;
  readonly delay?: number;
  readonly dur?: number;
  readonly fromY?: number;
}> = ({ children, delay = 0, dur = 26, fromY = 110 }) => {
  const frame = useCurrentFrame();
  const p = pRange(frame, delay, dur, EASE_EXPO_OUT);
  return (
    <div style={{ overflow: "hidden", display: "inline-block" }}>
      <div
        style={{
          transform: `translateY(${(1 - p) * fromY}%)`,
          opacity: interpolate(p, [0, 0.25, 1], [0, 1, 1]),
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** White/amber anamorphic light-leak flash on cut boundaries */
export const CutFlash: React.FC<{
  readonly at: number;
  readonly color?: string;
  readonly peak?: number;
  readonly dur?: number;
}> = ({ at, color = "#FFFFFF", peak = 0.65, dur = 16 }) => {
  const frame = useCurrentFrame();
  const dt = frame - at;
  if (dt < -3 || dt > dur) return null;
  const op =
    dt < 0
      ? interpolate(dt, [-3, 0], [0, peak])
      : interpolate(dt, [0, dur], [peak, 0], { easing: EASE_EXPO_OUT });
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        zIndex: 60,
        opacity: op,
        background: `radial-gradient(circle at 50% 50%, ${color} 0%, transparent 78%)`,
        mixBlendMode: "screen",
      }}
    />
  );
};

/** Clean box-free documentary subtitles synced to voOcean30.json */
type WordTiming = { t: string; start: number; end: number };
type Group = { words: WordTiming[]; start: number; end: number };

const buildGroups = (words: WordTiming[]): Group[] => {
  const groups: Group[] = [];
  let cur: WordTiming[] = [];
  for (const w of words) {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const len = cur.reduce((s, x) => s + x.t.length + 1, 0);
    if (cur.length >= 4 || (cur.length >= 2 && (gap > 0.28 || len > 24))) {
      groups.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) groups.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
  return groups;
};

const GROUPS = buildGroups(voData.words as WordTiming[]);

export const CinemaCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / OCEAN_FPS;
  // Hide captions during the iconic "Faux." slam (2.65..3.45s) and final outro (>25.0s)
  if ((sec >= 2.65 && sec <= 3.55) || sec >= 25.05) return null;

  const active = GROUPS.find((g) => sec >= g.start - 0.04 && sec <= g.end + 0.14);
  if (!active) return null;

  const localIn = clamp01((sec - active.start + 0.04) / 0.12);

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        bottom: 138,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0 13px",
        zIndex: 55,
        pointerEvents: "none",
        opacity: localIn,
        transform: `translateY(${(1 - localIn) * 14}px)`,
      }}
    >
      {active.words.map((w, i) => {
        const isNow = sec >= w.start - 0.03 && sec <= w.end + 0.06;
        return (
          <span
            key={`${w.start}-${i}`}
            style={{
              fontFamily: FONT_SANS,
              fontSize: 42,
              fontWeight: isNow ? 800 : 600,
              lineHeight: 1.24,
              letterSpacing: "-0.01em",
              color: isNow ? "#FFFFFF" : "rgba(255,255,255,0.66)",
              textShadow: isNow
                ? "0 4px 24px rgba(0,229,255,0.45), 0 2px 10px rgba(0,0,0,0.9)"
                : "0 2px 12px rgba(0,0,0,0.85)",
              transform: isNow ? "scale(1.04)" : "scale(1)",
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};
