import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Loop,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BROLL_AVAILABLE, BROLL_FRAMES, type BrollKey } from "../brollManifest";
import { FONT_DISPLAY, FONT_MONO, FONT_SERIF, FONT_UI, FPS, PALETTE, sec } from "../timelineData";

/* ============================================================================
 * 1. CINEMA BACKDROP (B-roll MP4 + Editorial 35mm Photos + Ken Burns + Color Grade)
 * ============================================================================ */
export const CinemaBackdrop: React.FC<{
  broll?: BrollKey;
  photo?: string;
  brollOpacity?: number;
  photoOpacity?: number;
  kenBurnsStart?: number;
  kenBurnsEnd?: number;
  panXStart?: number;
  panXEnd?: number;
  filter?: string;
  tintColor?: string;
  tintOpacity?: number;
  scrimTop?: number;
  scrimBottom?: number;
  durationInFrames: number;
}> = ({
  broll,
  photo,
  brollOpacity = 0.52,
  photoOpacity = 0.72,
  kenBurnsStart = 1.02,
  kenBurnsEnd = 1.12,
  panXStart = 0,
  panXEnd = 0,
  filter = "contrast(1.1) saturate(0.82) brightness(0.65)",
  tintColor = "#06080F",
  tintOpacity = 0.35,
  scrimTop = 0.68,
  scrimBottom = 0.88,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const hasBroll = Boolean(broll && BROLL_AVAILABLE[broll]);

  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [kenBurnsStart, kenBurnsEnd], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, Math.max(1, durationInFrames)], [panXStart, panXEnd], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Organic documentary handheld micro-drift
  const driftX = Math.sin(t * 1.15) * 4;
  const driftY = Math.cos(t * 0.85) * 3;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#04060B" }}>
      {/* Editorial Photo Layer */}
      {photo ? (
        <AbsoluteFill
          style={{
            opacity: photoOpacity,
            transform: `translate(${panX + driftX}px, ${driftY}px) scale(${scale})`,
            filter,
          }}
        >
          <Img
            src={staticFile(`media/${photo}`)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : null}

      {/* Real Video B-Roll Layer (Muted + Looped cleanly) */}
      {hasBroll && broll ? (
        <AbsoluteFill
          style={{
            opacity: photo ? brollOpacity : Math.max(brollOpacity, 0.65),
            mixBlendMode: photo ? "screen" : "normal",
            transform: `translate(${driftX * 0.6}px, ${driftY * 0.6}px) scale(${1.04 + (scale - 1) * 0.5})`,
            filter: photo ? `${filter} contrast(1.18)` : filter,
          }}
        >
          <Loop durationInFrames={BROLL_FRAMES[broll]}>
            <OffthreadVideo
              muted
              src={staticFile(`broll/${broll}.mp4`)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Loop>
        </AbsoluteFill>
      ) : null}

      {/* Documentary Color Tint Grade */}
      <AbsoluteFill
        style={{
          backgroundColor: tintColor,
          opacity: tintOpacity,
        }}
      />

      {/* Top/Center/Bottom Scrim for high legibility */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(4,6,12,${scrimTop}) 0%, rgba(4,6,12,0.38) 45%, rgba(4,6,12,${scrimBottom}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 2. 35MM FILM GRAIN + ANAMORPHIC VIGNETTE + DOCUMENTARY HUD BAR
 * ============================================================================ */
const GRAIN_SVG_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/></filter><rect width="240" height="240" filter="url(#n)" opacity="0.55"/></svg>',
  );

export const FilmGrainOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const isEmerald = frame >= sec(32.0);
  const grainShiftX = ((frame * 37) % 180) - 90;
  const grainShiftY = ((frame * 53) % 180) - 90;

  const totalSec = Math.floor(frame / FPS);
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  const ff = String(frame % FPS).padStart(2, "0");
  const recBlink = Math.floor(frame / 15) % 2 === 0 ? 1 : 0.35;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Animated 35mm Film Grain */}
      <div
        style={{
          position: "absolute",
          inset: -120,
          backgroundImage: `url("${GRAIN_SVG_URI}")`,
          backgroundSize: "240px 240px",
          transform: `translate(${grainShiftX}px, ${grainShiftY}px)`,
          opacity: 0.085,
          mixBlendMode: "overlay",
        }}
      />

      {/* Cinematic Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 92% 85% at 50% 48%, transparent 52%, rgba(2, 3, 8, 0.78) 100%)",
        }}
      />

      {/* Documentary Top Telemetry HUD */}
      <div
        style={{
          position: "absolute",
          top: 46,
          left: 52,
          right: 52,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "6px 14px",
              borderRadius: 6,
              backgroundColor: "rgba(6, 10, 18, 0.65)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: isEmerald ? "#34D399" : "#EF4444",
                opacity: recBlink,
                boxShadow: `0 0 8px ${isEmerald ? "#10B981" : "#EF4444"}`,
              }}
            />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: isEmerald ? "#A7F3D0" : "#E2E8F0",
              }}
            >
              {isEmerald ? "ACTE II // PROPRIÉTÉ NUMÉRIQUE" : "DOSSIER // GABON FÉV. 2026"}
            </span>
          </div>

          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              fontWeight: 600,
              color: "rgba(226, 232, 240, 0.78)",
              letterSpacing: "0.06em",
              padding: "6px 12px",
              borderRadius: 6,
              backgroundColor: "rgba(6, 10, 18, 0.65)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            TC 00:{mm}:{ss}:{ff}
          </div>
        </div>

        {/* Fine Timeline Progress Bar */}
        <div
          style={{
            height: 3,
            width: "100%",
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            borderRadius: 99,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.min(100, (frame / (64 * FPS)) * 100)}%`,
              height: "100%",
              background: isEmerald
                ? "linear-gradient(90deg, #10B981, #22D3EE)"
                : "linear-gradient(90deg, #EF4444, #F59E0B)",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 3. LIGHT LEAK / FILM BURN TRANSITIONS ON MAJOR ACT CUTS
 * ============================================================================ */
const LEAK_CUTS: Array<{ at: number; color: string }> = [
  { at: 4.55, color: "245, 158, 11" },
  { at: 12.5, color: "239, 68, 68" },
  { at: 19.15, color: "239, 68, 68" },
  { at: 32.0, color: "16, 185, 129" },
  { at: 44.35, color: "251, 191, 36" },
  { at: 47.65, color: "6, 182, 212" },
  { at: 59.35, color: "16, 185, 129" },
];

export const LightLeakFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pre = Math.round(0.2 * fps);
  const post = Math.round(0.53 * fps);
  let bestAlpha = 0;
  let bestColor = "245, 158, 11";
  let bestPos = 50;

  for (const cut of LEAK_CUTS) {
    const f0 = Math.round(cut.at * fps);
    const dist = frame - f0;
    if (dist >= -pre && dist <= post) {
      const a =
        dist < 0
          ? interpolate(dist, [-pre, 0], [0, 0.48])
          : interpolate(dist, [0, post], [0.48, 0]);
      if (a > bestAlpha) {
        bestAlpha = a;
        bestColor = cut.color;
        bestPos = interpolate(dist, [-pre, post], [18, 82]);
      }
    }
  }

  if (bestAlpha <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: bestAlpha,
        mixBlendMode: "screen",
        background: `radial-gradient(ellipse 85% 65% at ${bestPos}% 42%, rgba(${bestColor}, 0.92) 0%, rgba(255,255,255,0.45) 26%, transparent 72%)`,
      }}
    />
  );
};

/* ============================================================================
 * 4. CRT / BROADCAST GLITCH OVERLAY
 * ============================================================================ */
export const CrtGlitchOverlay: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const frame = useCurrentFrame();
  if (intensity <= 0.02) return null;

  const barY1 = (frame * 97) % 1600;
  const barY2 = (frame * 173 + 540) % 1750;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: intensity }}>
      {/* Scanlines */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 2px, transparent 2px, transparent 6px)",
          opacity: 0.45,
        }}
      />
      {/* Glitch signal tear bars */}
      <div
        style={{
          position: "absolute",
          top: barY1,
          left: 0,
          right: 0,
          height: 18,
          backgroundColor: "rgba(239, 68, 68, 0.35)",
          boxShadow: "0 0 20px rgba(239, 68, 68, 0.6)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: barY2,
          left: 0,
          right: 0,
          height: 10,
          backgroundColor: "rgba(56, 189, 248, 0.28)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 5. HIGHLIGHTER MARK & EDITORIAL NEWS CLIPPING (VOX / JOHNNY HARRIS STYLE)
 * ============================================================================ */
export const HighlighterMark: React.FC<{
  children: React.ReactNode;
  startFrame: number;
  duration?: number;
  color?: string;
  textColor?: string;
}> = ({ children, startFrame, duration = 14, color = "rgba(239, 68, 68, 0.34)", textColor }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "10%",
          bottom: "4%",
          backgroundColor: color,
          transformOrigin: "left center",
          transform: `scaleX(${progress}) skewX(-6deg)`,
          borderRadius: 4,
          zIndex: 0,
        }}
      />
      <span style={{ position: "relative", zIndex: 1, color: textColor }}>{children}</span>
    </span>
  );
};

export const NewsClipping: React.FC<{
  outlet: string;
  dateLabel: string;
  headline: React.ReactNode;
  subline?: string;
  tag?: string;
  tiltDeg?: number;
  enterFrame?: number;
  badgeColor?: string;
}> = ({
  outlet,
  dateLabel,
  headline,
  subline,
  tag = "ACTUALITÉS",
  tiltDeg = -1.6,
  enterFrame = 0,
  badgeColor = "#B91C1C",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.85 },
  });

  if (frame < enterFrame) return null;

  return (
    <div
      style={{
        backgroundColor: PALETTE.paper,
        color: PALETTE.ink,
        borderRadius: 10,
        padding: "24px 28px",
        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(0,0,0,0.12)",
        transform: `rotate(${tiltDeg}deg) translateY(${interpolate(sp, [0, 1], [48, 0])}px) scale(${interpolate(sp, [0, 1], [0.92, 1])})`,
        opacity: sp,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle newsprint halftone dots */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)",
          backgroundSize: "8px 8px",
          pointerEvents: "none",
        }}
      />

      {/* Masthead Row */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "2.5px solid #1E293B",
          paddingBottom: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              backgroundColor: badgeColor,
              color: "#FFFFFF",
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: 4,
              letterSpacing: "0.08em",
            }}
          >
            {tag}
          </span>
          <span
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: "0.04em",
              color: "#0F172A",
            }}
          >
            {outlet}
          </span>
        </div>

        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 700,
            color: "#475569",
          }}
        >
          {dateLabel}
        </span>
      </div>

      {/* Editorial Headline */}
      <div
        style={{
          position: "relative",
          fontFamily: FONT_SERIF,
          fontSize: 32,
          fontWeight: 800,
          lineHeight: 1.24,
          color: "#0F172A",
        }}
      >
        {headline}
      </div>

      {subline ? (
        <div
          style={{
            position: "relative",
            marginTop: 10,
            fontFamily: FONT_UI,
            fontSize: 20,
            fontWeight: 600,
            color: "#334155",
            lineHeight: 1.35,
          }}
        >
          {subline}
        </div>
      ) : null}
    </div>
  );
};

/* ============================================================================
 * 6. TORN PAPER STRIP BANNER
 * ============================================================================ */
export const TornPaperBanner: React.FC<{
  title: string;
  subtitle?: string;
  bg?: string;
  color?: string;
  tilt?: number;
  enterFrame?: number;
}> = ({ title, subtitle, bg = "#DC2626", color = "#FFFFFF", tilt = -1.2, enterFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < enterFrame) return null;

  const sp = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 14, stiffness: 220 },
  });

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `rotate(${tilt}deg) scale(${interpolate(sp, [0, 1], [0.85, 1])})`,
        opacity: sp,
      }}
    >
      <div
        style={{
          backgroundColor: bg,
          color,
          padding: "16px 34px",
          borderRadius: 6,
          boxShadow: "0 18px 46px rgba(0, 0, 0, 0.55)",
          fontFamily: FONT_DISPLAY,
          fontSize: 40,
          fontWeight: 900,
          letterSpacing: "0.02em",
          textTransform: "uppercase",
          textAlign: "center",
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            marginTop: 10,
            backgroundColor: PALETTE.paper,
            color: PALETTE.ink,
            padding: "8px 22px",
            borderRadius: 4,
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
