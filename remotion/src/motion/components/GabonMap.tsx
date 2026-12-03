import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_DISPLAY, FONT_MONO } from "../timelineData";

// Editorial Vox/Johnny Harris style cartographic map centered on Gabon & Libreville
// ViewBox: 0 0 860 540
export const GabonMap: React.FC<{ cutFrame: number }> = ({ cutFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const isCut = frame >= cutFrame;
  const cutSpring = spring({
    frame: Math.max(0, frame - cutFrame),
    fps,
    config: { damping: 12, stiffness: 220 },
  });

  const s = fps / 30;
  // Slow documentary camera push onto Libreville
  const camZoom = interpolate(frame, [0, cutFrame + Math.round(2 * fps)], [1.0, 1.16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Cable dash animation before cut
  const cableFlow = isCut ? 0 : -(frame * (3.5 / s));
  const shockDur = Math.round(0.95 * fps);
  const shockScale = interpolate(Math.max(0, frame - cutFrame), [0, shockDur], [0.2, 3.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shockOpacity = interpolate(Math.max(0, frame - cutFrame), [0, shockDur], [0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: 900,
        height: 520,
        borderRadius: 24,
        overflow: "hidden",
        position: "relative",
        backgroundColor: "#081222",
        border: `2px solid ${isCut ? "rgba(239, 68, 68, 0.6)" : "rgba(56, 189, 248, 0.32)"}`,
        boxShadow: isCut
          ? "0 24px 70px rgba(239, 68, 68, 0.32)"
          : "0 24px 60px rgba(0, 0, 0, 0.55)",
        opacity: enter,
        transform: `scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
      }}
    >
      {/* Zooming Map Canvas */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 860 520"
        style={{
          transform: `scale(${camZoom})`,
          transformOrigin: "40% 42%",
        }}
      >
        <defs>
          <radialGradient id="oceanGlow" cx="24%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#0F2544" />
            <stop offset="100%" stopColor="#07101E" />
          </radialGradient>
        </defs>

        {/* Atlantic Ocean Background */}
        <rect width="860" height="520" fill="url(#oceanGlow)" />

        {/* Cartographic Latitude / Longitude Grid */}
        {[90, 180, 270, 360, 450].map((y) => (
          <line key={`lat-${y}`} x1="0" y1={y} x2="860" y2={y} stroke="rgba(148,163,184,0.1)" strokeWidth="1" />
        ))}
        {[140, 280, 420, 560, 700].map((x) => (
          <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="520" stroke="rgba(148,163,184,0.1)" strokeWidth="1" />
        ))}
        {/* Equator Line (0° EQ) */}
        <line
          x1="0"
          y1="230"
          x2="860"
          y2="230"
          stroke="rgba(251, 191, 36, 0.25)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />

        {/* Neighboring Countries (Cameroon North, Congo East/South, Eq. Guinea NW) */}
        {/* Mainland Africa mass */}
        <path
          d="M 335 0 L 860 0 L 860 520 L 455 520 L 430 470 L 380 420 L 365 360 L 330 290 L 340 210 L 332 140 L 340 60 Z"
          fill="#101B2D"
          stroke="rgba(148, 163, 184, 0.22)"
          strokeWidth="1.5"
        />

        {/* Equatorial Guinea (Mbini) rectangular enclave */}
        <path
          d="M 340 90 L 460 90 L 460 160 L 344 160 Z"
          fill="#142238"
          stroke="rgba(148, 163, 184, 0.3)"
          strokeWidth="1.5"
        />

        {/* GABON COUNTRY POLYGON (Accurate coastal + Franceville salient + Mayumba strip) */}
        <path
          d="M 344 160 L 460 160 L 460 115 L 575 115 L 620 140 L 668 185 L 675 245 L 725 305 L 700 355 L 645 368 L 610 400 L 545 408 L 495 450 L 462 478 L 420 445 L 385 380 L 365 315 L 320 265 L 345 215 L 342 185 Z"
          fill={isCut ? "rgba(220, 38, 38, 0.34)" : "rgba(16, 185, 129, 0.22)"}
          stroke={isCut ? "#F87171" : "#34D399"}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Submarine Fiber Optic Cables entering Libreville & Port-Gentil from the Atlantic */}
        <path
          d="M -20 145 Q 160 155 346 196"
          fill="none"
          stroke={isCut ? "#EF4444" : "#38BDF8"}
          strokeWidth="3.2"
          strokeDasharray={isCut ? "10 10" : "14 8"}
          strokeDashoffset={cableFlow}
          opacity={isCut ? 0.65 : 0.9}
        />
        <path
          d="M -20 340 Q 170 295 322 262"
          fill="none"
          stroke={isCut ? "#EF4444" : "#38BDF8"}
          strokeWidth="2.8"
          strokeDasharray={isCut ? "10 10" : "12 8"}
          strokeDashoffset={cableFlow * 0.8}
          opacity={isCut ? 0.55 : 0.85}
        />
        <path
          d="M 210 530 Q 255 360 346 196"
          fill="none"
          stroke={isCut ? "#EF4444" : "#34D399"}
          strokeWidth="2.5"
          strokeDasharray={isCut ? "8 10" : "10 8"}
          strokeDashoffset={cableFlow * 1.1}
          opacity={isCut ? 0.5 : 0.8}
        />

        {/* Libreville Pin (346, 196) + Shockwave on Cut */}
        {isCut ? (
          <circle
            cx="346"
            cy="196"
            r={30 * shockScale}
            fill="none"
            stroke="#EF4444"
            strokeWidth="3.5"
            opacity={shockOpacity}
          />
        ) : (
          <circle
            cx="346"
            cy="196"
            r={16 + (frame % 24) * 0.9}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2"
            opacity={1 - (frame % 24) / 24}
          />
        )}

        <circle
          cx="346"
          cy="196"
          r="9"
          fill={isCut ? "#EF4444" : "#FBBF24"}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />

        {/* Map Labels */}
        <text
          x="520"
          y="270"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily={FONT_DISPLAY}
          fontSize="36"
          fontWeight="900"
          letterSpacing="8"
          opacity="0.92"
        >
          GABON
        </text>
        <text
          x="395"
          y="72"
          textAnchor="middle"
          fill="rgba(148,163,184,0.55)"
          fontFamily={FONT_MONO}
          fontSize="15"
          letterSpacing="4"
        >
          CAMEROUN
        </text>
        <text
          x="660"
          y="445"
          textAnchor="middle"
          fill="rgba(148,163,184,0.55)"
          fontFamily={FONT_MONO}
          fontSize="15"
          letterSpacing="4"
        >
          CONGO
        </text>
        <text
          x="130"
          y="465"
          textAnchor="middle"
          fill="rgba(56,189,248,0.42)"
          fontFamily={FONT_MONO}
          fontSize="15"
          letterSpacing="3"
        >
          OCÉAN ATLANTIQUE
        </text>
        <text
          x="65"
          y="222"
          fill="rgba(251,191,36,0.55)"
          fontFamily={FONT_MONO}
          fontSize="13"
        >
          0° ÉQUATEUR
        </text>

        {/* Libreville Tag */}
        <g transform="translate(155, 168)">
          <rect
            x="0"
            y="0"
            width="172"
            height="46"
            rx="6"
            fill="rgba(6,10,18,0.88)"
            stroke={isCut ? "#EF4444" : "#FBBF24"}
            strokeWidth="1.8"
          />
          <text
            x="14"
            y="21"
            fill="#FFFFFF"
            fontFamily={FONT_DISPLAY}
            fontSize="17"
            fontWeight="800"
          >
            LIBREVILLE
          </text>
          <text
            x="14"
            y="38"
            fill={isCut ? "#FCA5A5" : "#FDE68A"}
            fontFamily={FONT_MONO}
            fontSize="11"
          >
            0°23&apos;N · 9°27&apos;E
          </text>
        </g>

        {/* Red X Cut Markers on the Atlantic Cables */}
        {isCut ? (
          <g opacity={cutSpring}>
            {[
              [118, 156],
              [210, 288],
            ].map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy})`}>
                <circle r="15" fill="#991B1B" stroke="#FCA5A5" strokeWidth="2" />
                <line x1="-6" y1="-6" x2="6" y2="6" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                <line x1="6" y1="-6" x2="-6" y2="6" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              </g>
            ))}
          </g>
        ) : null}
      </svg>

      {/* Top-Right Status Tag Inside Map */}
      <div
        style={{
          position: "absolute",
          top: 18,
          right: 18,
          padding: "10px 18px",
          borderRadius: 8,
          backgroundColor: isCut ? "rgba(185, 28, 28, 0.92)" : "rgba(15, 23, 42, 0.85)",
          border: `1.5px solid ${isCut ? "#FCA5A5" : "rgba(56, 189, 248, 0.45)"}`,
          fontFamily: FONT_MONO,
          fontSize: 17,
          fontWeight: 700,
          color: "#FFFFFF",
          letterSpacing: "0.06em",
        }}
      >
        {isCut ? "SIGNAL COUPÉ • 17 FÉV. 2026" : "RÉSEAU ACTIF • 02/2026"}
      </div>
    </div>
  );
};
