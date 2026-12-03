import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export const LIQUID_FPS = 60;
export const LIQUID_FRAMES = 1860; // 31.0s @ 60fps

export const EASE_LIQUID = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_SNAP = Easing.bezier(0.76, 0, 0.24, 1);
export const EASE_SOFT = Easing.bezier(0.33, 1, 0.68, 1);

export const FONT_SANS = "'Inter', system-ui, sans-serif";
export const FONT_DISPLAY = "'Montserrat', 'Inter', sans-serif";
export const FONT_SERIF = "'Playfair Display', Georgia, serif";
export const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

export const LCOLOR = {
  cream: "#F4F1EC",
  white: "#FFFFFF",
  ink: "#16161A",
  inkSoft: "#5C5B66",
  blue: "#2B5BFF",
  violet: "#9333EA",
  magenta: "#E14DF0",
  coral: "#F97352",
  green: "#22C55E",
} as const;

export const pLin = (frame: number, start: number, dur: number, easing = EASE_LIQUID) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/**
 * Fond lumineux d'agence (style Lowup) :
 * Papier crème chaleureux + lueurs pastel corail/violet dans les angles
 * + ombres douces de feuillage / stores (gobo sunlight) qui respirent lentement.
 */
export const SunlitStudioBg: React.FC<{ readonly blinds?: boolean }> = ({ blinds = false }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 75) * 18;
  const sway2 = Math.cos(frame / 90) * 14;

  return (
    <AbsoluteFill style={{ backgroundColor: LCOLOR.cream, overflow: "hidden" }}>
      {/* Soft pastel agency corner glows (lilac & warm coral) */}
      <div
        style={{
          position: "absolute",
          right: -180,
          bottom: -160,
          width: 780,
          height: 780,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(225,77,240,0.22) 0%, rgba(147,51,234,0.08) 45%, transparent 72%)",
          transform: `translate(${sway * 0.6}px, ${sway2 * 0.5}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -140,
          top: 220,
          width: 620,
          height: 620,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(249,115,82,0.16) 0%, transparent 68%)",
          transform: `translate(${-sway2 * 0.4}px, ${sway * 0.4}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -180,
          top: -140,
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,0.85) 0%, transparent 70%)",
        }}
      />

      {/* Organic Gobo Sunlight Shadows (Window blinds or swaying leaf silhouettes) */}
      {blinds ? (
        <AbsoluteFill style={{ opacity: 0.085, pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              inset: -240,
              transform: `rotate(-22deg) translateX(${sway * 0.4}px)`,
              backgroundImage:
                "repeating-linear-gradient(90deg, #1A1815 0px, #1A1815 36px, transparent 36px, transparent 104px)",
              filter: "blur(10px)",
            }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ opacity: 0.075, pointerEvents: "none" }}>
          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ filter: "blur(16px)", transform: `translate(${sway}px, ${sway2 * 0.5}px)` }}
          >
            <g fill="#2B2620">
              <ellipse cx="140" cy="180" rx="220" ry="52" transform="rotate(28 140 180)" />
              <ellipse cx="260" cy="310" rx="190" ry="44" transform="rotate(14 260 310)" />
              <ellipse cx="70" cy="420" rx="170" ry="40" transform="rotate(38 70 420)" />
              <ellipse cx="940" cy="240" rx="210" ry="46" transform="rotate(-24 940 240)" />
              <ellipse cx="890" cy="410" rx="165" ry="38" transform="rotate(-12 890 410)" />
            </g>
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/**
 * Vrai curseur transparent "Liquid Glass" (signature Vidéos 1 & 2)
 * Glisse de façon fluide + micro-compression & onde circulaire au clic !
 */
export const GlassCursor: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly opacity?: number;
  readonly clickProgress?: number; // 0 = repos, 0..1 = animation clic
  readonly scale?: number;
  readonly darkBg?: boolean;
}> = ({ x, y, opacity = 1, clickProgress = 0, scale = 1, darkBg = false }) => {
  if (opacity <= 0.01) return null;
  const pressScale = clickProgress > 0 && clickProgress < 1
    ? 1 - Math.sin(clickProgress * Math.PI) * 0.18
    : 1;
  const rippleScale = interpolate(clickProgress, [0, 1], [0.4, 2.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rippleOp = clickProgress > 0 && clickProgress < 1
    ? interpolate(clickProgress, [0, 0.25, 1], [0, 0.75, 0])
    : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        pointerEvents: "none",
        zIndex: 80,
        transform: `translate(-10px, -8px) scale(${scale * pressScale})`,
      }}
    >
      {/* Tactile click ripple */}
      {rippleOp > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: -24,
            top: -24,
            width: 56,
            height: 56,
            borderRadius: "50%",
            border: `2.5px solid ${darkBg ? "rgba(255,255,255,0.85)" : "rgba(43,91,255,0.65)"}`,
            transform: `scale(${rippleScale})`,
            opacity: rippleOp,
          }}
        />
      ) : null}

      {/* Liquid Glass Pointer SVG */}
      <svg
        width="68"
        height="76"
        viewBox="0 0 68 76"
        style={{ filter: "drop-shadow(0 12px 22px rgba(15,20,35,0.28))" }}
      >
        <defs>
          <linearGradient id="glassCurFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={darkBg ? "0.78" : "0.86"} />
            <stop offset="50%" stopColor={darkBg ? "#CBD5E1" : "#E2E8F0"} stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.72" />
          </linearGradient>
        </defs>
        <path
          d="M 10 8 L 54 34 C 58 36.5 57 42.5 52 43.5 L 35 47 L 26 63 C 23.5 67.5 16.5 66.5 16 61.5 L 10 8 Z"
          fill="url(#glassCurFill)"
          stroke={darkBg ? "rgba(255,255,255,0.92)" : "rgba(22,22,26,0.55)"}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Specular top glint */}
        <path
          d="M 14 14 L 46 34"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    </div>
  );
};

/**
 * Carte Liquid Glass réutilisable (bordure spéculaire 1px + flou dépoli réel)
 */
export const LiquidGlassPanel: React.FC<{
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
  readonly light?: boolean;
}> = ({ children, style, light = false }) => (
  <div
    style={{
      background: light
        ? "linear-gradient(145deg, rgba(255,255,255,0.84) 0%, rgba(255,255,255,0.58) 100%)"
        : "linear-gradient(145deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 100%)",
      backdropFilter: "blur(26px)",
      WebkitBackdropFilter: "blur(26px)",
      border: light
        ? "1.5px solid rgba(255,255,255,0.92)"
        : "1.5px solid rgba(255,255,255,0.32)",
      boxShadow: light
        ? "0 24px 60px rgba(20,22,38,0.10), inset 0 1px 0 rgba(255,255,255,0.95)"
        : "0 30px 80px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.42)",
      ...style,
    }}
  >
    {children}
  </div>
);
