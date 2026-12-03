import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import voData from "./voTimings.json";

export const EDITORIAL_FPS = 30;
export const EDITORIAL_FRAMES = 1935; // 64.5s

export const PALETTE = {
  paper: "#F4F1EA",
  paperCard: "#FFFFFF",
  paperBorder: "#DDD7CB",
  ink: "#121316",
  inkMuted: "#57554E",
  inkFaint: "#8C877D",
  slate: "#101216",
  slateCard: "#181B22",
  slateBorder: "rgba(255,255,255,0.12)",
  vermilion: "#C84B24",
  gold: "#C99A3B",
  emerald: "#1D8A5E",
} as const;

export const FONT_SERIF = "'Playfair Display', Georgia, serif";
export const FONT_SANS = "'Inter', system-ui, sans-serif";
export const FONT_DISPLAY = "'Montserrat', 'Inter', sans-serif";
export const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

export const EASE_EDITORIAL = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_SMOOTH = Easing.bezier(0.16, 1, 0.3, 1);

export const prog = (frame: number, start: number, dur = 18) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    easing: EASE_EDITORIAL,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const MaskedReveal: React.FC<{
  readonly children: React.ReactNode;
  readonly delay?: number;
  readonly dur?: number;
  readonly distance?: number;
}> = ({ children, delay = 0, dur = 18, distance = 64 }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, delay, dur);
  return (
    <div style={{ overflow: "hidden", paddingBottom: 6 }}>
      <div
        style={{
          transform: `translateY(${(1 - p) * distance}px)`,
          opacity: interpolate(p, [0, 0.35, 1], [0, 1, 1]),
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const EditorialPaperBg: React.FC<{ readonly dark?: boolean }> = ({ dark = false }) => {
  const bg = dark ? PALETTE.slate : PALETTE.paper;
  const grid = dark ? "rgba(255,255,255,0.035)" : "rgba(18,19,22,0.045)";
  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        backgroundImage: `linear-gradient(${grid} 1px, transparent 1px), linear-gradient(90deg, ${grid} 1px, transparent 1px)`,
        backgroundSize: "90px 90px",
      }}
    >
      {/* Subtle architectural vignette */}
      <AbsoluteFill
        style={{
          background: dark
            ? "radial-gradient(circle at 50% 30%, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.45) 100%)"
            : "radial-gradient(circle at 50% 35%, rgba(255,255,255,0.45) 0%, rgba(214,205,190,0.32) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const BrollWindow: React.FC<{
  readonly src: string;
  readonly trimS?: number;
  readonly height?: number;
  readonly radius?: number;
  readonly caption?: string;
  readonly darkScrim?: number;
  readonly zoomFrom?: number;
  readonly zoomTo?: number;
  readonly durationFrames?: number;
}> = ({
  src,
  trimS = 0,
  height = 560,
  radius = 22,
  caption,
  darkScrim = 0.2,
  zoomFrom = 1.0,
  zoomTo = 1.08,
  durationFrames = 360,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, durationFrames], [zoomFrom, zoomTo], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height,
        borderRadius: radius,
        overflow: "hidden",
        backgroundColor: "#0B0D11",
        boxShadow: "0 24px 60px rgba(0,0,0,0.22)",
        border: "1px solid rgba(255,255,255,0.14)",
      }}
    >
      <OffthreadVideo
        src={staticFile(src)}
        muted
        trimBefore={Math.round(trimS * EDITORIAL_FPS)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "contrast(1.06) saturate(0.92)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, rgba(10,12,16,${darkScrim * 0.6}) 0%, rgba(10,12,16,${darkScrim}) 100%)`,
        }}
      />
      {caption ? (
        <div
          style={{
            position: "absolute",
            left: 22,
            bottom: 20,
            padding: "8px 14px",
            borderRadius: 8,
            background: "rgba(16,18,22,0.78)",
            border: "1px solid rgba(255,255,255,0.14)",
            fontFamily: FONT_MONO,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "#F4F1EA",
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
};

export const EditorialProgressRail: React.FC<{ readonly dark: boolean }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const pct = interpolate(frame, [0, EDITORIAL_FRAMES], [0, 100], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 5,
        background: dark ? "rgba(255,255,255,0.10)" : "rgba(18,19,22,0.08)",
        zIndex: 50,
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: "100%",
          background: PALETTE.vermilion,
        }}
      />
    </div>
  );
};

// Group voiceover words into crisp 3-4 word editorial caption blocks
type WordTiming = { t: string; start: number; end: number };
type CaptionGroup = { words: WordTiming[]; start: number; end: number };

const buildCaptionGroups = (words: WordTiming[]): CaptionGroup[] => {
  const groups: CaptionGroup[] = [];
  let cur: WordTiming[] = [];
  for (const w of words) {
    const gap = cur.length > 0 ? w.start - cur[cur.length - 1].end : 0;
    const charLen = cur.reduce((s, x) => s + x.t.length + 1, 0);
    if (cur.length >= 4 || (cur.length >= 2 && (gap > 0.35 || charLen > 24))) {
      groups.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) {
    groups.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
  }
  return groups;
};

const CAPTION_GROUPS = buildCaptionGroups(voData.words as WordTiming[]);

export const EditorialCaptions: React.FC<{ readonly dark: boolean }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const sec = frame / EDITORIAL_FPS;
  const active = CAPTION_GROUPS.find((g) => sec >= g.start - 0.04 && sec <= g.end + 0.14);
  if (!active) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        bottom: 108,
        display: "flex",
        justifyContent: "center",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "14px 26px",
          borderRadius: 14,
          background: dark ? "rgba(16,18,22,0.82)" : "rgba(255,255,255,0.92)",
          border: dark ? "1px solid rgba(255,255,255,0.14)" : `1px solid ${PALETTE.paperBorder}`,
          boxShadow: "0 12px 32px rgba(0,0,0,0.16)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 10px",
          maxWidth: 940,
        }}
      >
        {active.words.map((w, idx) => {
          const isCurrent = sec >= w.start - 0.03 && sec <= w.end + 0.06;
          return (
            <span
              key={`${w.start}-${idx}`}
              style={{
                fontFamily: FONT_SANS,
                fontSize: 34,
                fontWeight: isCurrent ? 800 : 600,
                lineHeight: 1.25,
                color: isCurrent
                  ? PALETTE.vermilion
                  : dark
                    ? "#F4F1EA"
                    : PALETTE.ink,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};
