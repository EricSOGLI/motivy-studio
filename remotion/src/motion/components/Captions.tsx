import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CAPTIONS, FONT_UI } from "../timelineData";

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const active = CAPTIONS.find((c) => t >= c.start && t <= c.end);
  if (!active) return null;

  const localFrame = Math.max(0, frame - Math.round(active.start * fps));
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 220, mass: 0.7 },
  });

  const progress = interpolate(t, [active.start, active.end], [0, active.words.length], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const activeIdx = Math.min(active.words.length - 1, Math.floor(progress));

  const accentColor =
    active.tone === "alert"
      ? "#F87171"
      : active.tone === "emerald"
        ? "#34D399"
        : active.tone === "gold"
          ? "#FBBF24"
          : "#38BDF8";

  return (
    <div
      style={{
        position: "absolute",
        left: 52,
        right: 52,
        bottom: 110,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: interpolate(enter, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(enter, [0, 1], [12, 0])}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(6, 9, 17, 0.84)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          backdropFilter: "blur(12px)",
          borderRadius: 18,
          padding: "16px 26px",
          maxWidth: 940,
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.55)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "6px 10px",
        }}
      >
        {active.words.map((word, idx) => {
          const isCurrent = idx === activeIdx;
          const isPast = idx < activeIdx;
          const isAccent =
            active.accentWord &&
            word.toLowerCase().includes(active.accentWord.toLowerCase().replace(/[.,?]/g, ""));
          return (
            <span
              key={idx}
              style={{
                fontFamily: FONT_UI,
                fontSize: 32,
                fontWeight: isCurrent || isAccent ? 800 : 600,
                lineHeight: 1.32,
                letterSpacing: "-0.01em",
                color:
                  isAccent && (isCurrent || isPast)
                    ? accentColor
                    : isCurrent
                      ? "#FFFFFF"
                      : isPast
                        ? "rgba(248, 250, 252, 0.92)"
                        : "rgba(148, 163, 184, 0.65)",
                transform: isCurrent ? "scale(1.04)" : "scale(1)",
                display: "inline-block",
                textShadow: isCurrent ? `0 0 18px ${accentColor}55` : "none",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
