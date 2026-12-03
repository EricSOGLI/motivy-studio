import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { FPS, PALETTE, sec } from "../timelineData";

// Dynamic atmospheric obsidian background that shifts hue smoothly across narrative acts:
// Act 1-4 (0-32s): Deep dark blue -> Crimson danger tension
// Act 5-6 (32-44.3s): Vibrant Emerald + Cyan digital ownership glow
// Act 7 (44.3-47.6s): Warm Gold manifesto aura
// Act 8-9 (47.6-64s): Signature Emerald + Royal Indigo + Gold CTA
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const orb1Color = interpolateColors(
    frame,
    [0, sec(1.7), sec(12.5), sec(19.2), sec(31.8), sec(32.5), sec(44.3), sec(47.8), sec(59.3)],
    [
      "#1877F2", // FB blue
      "#DC2626", // Alert red
      "#B91C1C", // Deep crimson
      "#EF4444", // Sharp red crash
      "#DC2626", // Still danger
      "#10B981", // Emerald shift!
      "#F59E0B", // Gold manifesto
      "#0EA5E9", // Tech cyan-blue for Authority scene
      "#10B981", // Emerald CTA
    ],
  );

  const orb2Color = interpolateColors(
    frame,
    [0, sec(5.0), sec(22.0), sec(32.0), sec(33.0), sec(44.3), sec(48.0), sec(59.3)],
    [
      "#1E3A8A",
      "#7F1D1D",
      "#991B1B",
      "#7F1D1D",
      "#06B6D4",
      "#D97706",
      "#6366F1",
      "#FBBF24",
    ],
  );

  // Subtle floating motion for ambient orbs
  const orb1X = 50 + Math.sin(t * 0.45) * 14;
  const orb1Y = 24 + Math.cos(t * 0.35) * 6;
  const orb2X = 50 + Math.cos(t * 0.4) * 18;
  const orb2Y = 76 + Math.sin(t * 0.3) * 7;

  // Grid drift
  const gridOffsetY = (frame * 0.7) % 72;

  // Dramatic flash pulse on key narrative shifts
  const shiftFlash =
    interpolate(frame, [sec(1.72), sec(1.88), sec(2.3)], [0, 0.22, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(frame, [sec(19.15), sec(19.28), sec(19.8)], [0, 0.25, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(frame, [sec(32.0), sec(32.2), sec(33.0)], [0, 0.28, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(frame, [sec(59.35), sec(59.55), sec(60.2)], [0, 0.22, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const isEmeraldPhase = frame >= sec(32.0);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.bg, overflow: "hidden" }}>
      {/* Ambient Orb 1 (Top) */}
      <div
        style={{
          position: "absolute",
          left: `${orb1X}%`,
          top: `${orb1Y}%`,
          width: 920,
          height: 920,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${orb1Color}44 0%, ${orb1Color}14 42%, transparent 72%)`,
          filter: "blur(30px)",
        }}
      />

      {/* Ambient Orb 2 (Bottom) */}
      <div
        style={{
          position: "absolute",
          left: `${orb2X}%`,
          top: `${orb2Y}%`,
          width: 860,
          height: 860,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${orb2Color}38 0%, ${orb2Color}10 45%, transparent 72%)`,
          filter: "blur(40px)",
        }}
      />

      {/* Subtle Tech Architectural Grid */}
      <div
        style={{
          position: "absolute",
          inset: -80,
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)
          `,
          backgroundSize: "72px 72px",
          backgroundPosition: `0px ${gridOffsetY}px`,
          maskImage: "radial-gradient(ellipse 85% 70% at 50% 48%, black 25%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 85% 70% at 50% 48%, black 25%, transparent 100%)",
        }}
      />

      {/* Floating Geometric Micro-Particles */}
      {Array.from({ length: 14 }).map((_, i) => {
        const seedX = ((i * 79 + 13) % 92) + 4;
        const speed = 14 + (i % 5) * 6;
        const yPos = (115 - ((t * speed + i * 19) % 130));
        const size = 4 + (i % 3) * 3;
        const opacity = 0.14 + (i % 4) * 0.06;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${seedX}%`,
              top: `${yPos}%`,
              width: size,
              height: size,
              borderRadius: i % 2 === 0 ? "50%" : "2px",
              backgroundColor: isEmeraldPhase ? "#34D399" : "#F87171",
              opacity,
              boxShadow: `0 0 ${size * 3}px ${isEmeraldPhase ? "#10B981" : "#EF4444"}`,
            }}
          />
        );
      })}

      {/* Narrative Transition Pulse Flash */}
      {shiftFlash > 0.005 ? (
        <AbsoluteFill
          style={{
            background: isEmeraldPhase
              ? "radial-gradient(circle at 50% 45%, rgba(16,185,129,0.55), transparent 75%)"
              : "radial-gradient(circle at 50% 45%, rgba(239,68,68,0.55), transparent 75%)",
            opacity: shiftFlash,
          }}
        />
      ) : null}

      {/* Top & Bottom Cinematic Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 95% 85% at 50% 48%, transparent 50%, rgba(2, 4, 10, 0.72) 100%)",
        }}
      />

      {/* Subtle top progress timeline bar */}
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 64,
          right: 64,
          height: 4,
          borderRadius: 99,
          backgroundColor: "rgba(255,255,255,0.09)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (frame / (64 * FPS)) * 100)}%`,
            height: "100%",
            borderRadius: 99,
            background: isEmeraldPhase
              ? "linear-gradient(90deg, #10B981, #06B6D4)"
              : "linear-gradient(90deg, #EF4444, #F59E0B)",
            boxShadow: isEmeraldPhase ? "0 0 12px #10B981" : "0 0 12px #EF4444",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
