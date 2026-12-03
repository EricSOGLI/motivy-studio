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
import { CAPTIONS, FONT_DISPLAY, FONT_MONO, FONT_UI } from "../timelineData";

/* ============================================================================
 * 1. OSINT CANVAS (Matte Charcoal #0B0C0E + Micro Grain + Clean Single-Line HUD)
 * ============================================================================ */
const GRAIN_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="2" stitchTiles="stitch"/></filter><rect width="200" height="200" filter="url(#n)" opacity="0.5"/></svg>',
  );

export const OsintCanvas: React.FC<{
  broll?: BrollKey;
  photo?: string;
  backdropOpacity?: number;
  backdropFilter?: string;
  accentColor?: string;
  durationInFrames?: number;
}> = ({
  broll,
  photo,
  backdropOpacity = 0.18,
  backdropFilter = "grayscale(0.6) contrast(1.18) brightness(0.6)",
  accentColor = "#F5A623",
  durationInFrames = 180,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const isWide = width > 1400;
  const hasBroll = Boolean(broll && BROLL_AVAILABLE[broll]);
  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.02, 1.09], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0C0E", overflow: "hidden" }}>
      {/* Subtle architectural dark grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Optional Ultra-Subtle Photo / B-Roll Atmosphere */}
      {photo ? (
        <AbsoluteFill style={{ opacity: backdropOpacity, transform: `scale(${scale})`, filter: backdropFilter }}>
          <Img src={staticFile(`media/${photo}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      ) : null}

      {hasBroll && broll ? (
        <AbsoluteFill
          style={{
            opacity: photo ? backdropOpacity * 0.7 : backdropOpacity,
            mixBlendMode: !isWide && photo ? "screen" : "normal",
            transform: `scale(${scale})`,
            filter: backdropFilter,
          }}
        >
          <Loop durationInFrames={Math.max(30, Math.round((BROLL_FRAMES[broll] / 30) * fps))}>
            <OffthreadVideo
              muted
              src={staticFile(`broll/${broll}.mp4`)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Loop>
        </AbsoluteFill>
      ) : null}

      {/* Deep Matte Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 80% at 50% 48%, rgba(11,12,14,0.22) 25%, rgba(6,7,9,0.92) 100%)",
        }}
      />

      {/* Subtle Ambient Vertical Rim Glow */}
      <div
        style={{
          position: "absolute",
          top: -120,
          left: "50%",
          width: 780,
          height: 360,
          transform: "translateX(-50%)",
          background: `radial-gradient(ellipse, ${accentColor}1E 0%, transparent 70%)`,
          filter: "blur(30px)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 2. GLOBAL FILM GRAIN + MINIMAL 1-LINE TELEMETRY HUD
 * ============================================================================ */
export const OsintGlobalHud: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const isWide = width > 1400;
  const isAct2 = frame >= Math.round(32.0 * fps);
  const grainX = ((frame * 37) % 160) - 80;
  const grainY = ((frame * 53) % 160) - 80;

  const totalSec = Math.floor(frame / fps);
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  const ff = String(frame % fps).padStart(2, "0");

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Fine 35mm Grain */}
      <div
        style={{
          position: "absolute",
          inset: -100,
          backgroundImage: `url("${GRAIN_URI}")`,
          backgroundSize: "200px 200px",
          transform: `translate(${grainX}px, ${grainY}px)`,
          opacity: 0.05,
          mixBlendMode: "overlay",
        }}
      />

      {/* Minimal 1-Line Top Telemetry */}
      <div
        style={{
          position: "absolute",
          top: isWide ? 34 : 46,
          left: isWide ? 64 : 52,
          right: isWide ? 64 : 52,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          paddingBottom: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              backgroundColor: isAct2 ? "#10B981" : "#F5A623",
              boxShadow: `0 0 8px ${isAct2 ? "#10B981" : "#F5A623"}`,
            }}
          />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              color: "rgba(241, 245, 249, 0.72)",
              letterSpacing: "0.08em",
            }}
          >
            {isAct2 ? "mon-studio.example" : "@motivy_studio // 0°23'N 9°27'E"}
          </span>
        </div>

        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 600,
            color: "rgba(148, 163, 184, 0.7)",
            letterSpacing: "0.06em",
          }}
        >
          {mm}:{ss}:{ff}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 3. TACTICAL TARGETING CORNER BRACKETS (┌ ┐ └ ┘)
 * ============================================================================ */
export const CornerBrackets: React.FC<{
  children: React.ReactNode;
  color?: string;
  size?: number;
  thickness?: number;
  padding?: number;
  style?: React.CSSProperties;
}> = ({ children, color = "#F5A623", size = 24, thickness = 3, padding = 14, style }) => {
  const cornerBase: React.CSSProperties = {
    position: "absolute",
    width: size,
    height: size,
    pointerEvents: "none",
  };
  return (
    <div style={{ position: "relative", padding, ...style }}>
      <div style={{ ...cornerBase, top: 0, left: 0, borderTop: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` }} />
      <div style={{ ...cornerBase, top: 0, right: 0, borderTop: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` }} />
      <div style={{ ...cornerBase, bottom: 0, left: 0, borderBottom: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` }} />
      <div style={{ ...cornerBase, bottom: 0, right: 0, borderBottom: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` }} />
      {children}
    </div>
  );
};

/* ============================================================================
 * 4. VERTICAL / HORIZONTAL LUMINOUS SCANNER BEAM (t_090.jpg style)
 * ============================================================================ */
export const ScannerBeam: React.FC<{
  startFrame: number;
  duration?: number;
  color?: string;
  direction?: "horizontal" | "vertical";
}> = ({ startFrame, duration = 45, color = "#F5A623", direction = "horizontal" }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > startFrame + duration) return null;

  const p = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fade = Math.sin(p * Math.PI);

  if (direction === "vertical") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${p * 100}%`,
          height: 22,
          transform: "translateY(-50%)",
          background: `linear-gradient(180deg, transparent, ${color}88, #FFFFFFEE, ${color}88, transparent)`,
          boxShadow: `0 0 36px ${color}`,
          opacity: fade * 0.9,
          pointerEvents: "none",
          zIndex: 10,
        }}
      />
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        top: -20,
        bottom: -20,
        left: `${p * 100}%`,
        width: 28,
        transform: "translateX(-50%)",
        background: `linear-gradient(90deg, transparent, ${color}88, #FFFFFFEE, ${color}88, transparent)`,
        boxShadow: `0 0 40px ${color}`,
        opacity: fade * 0.9,
        pointerEvents: "none",
        zIndex: 10,
      }}
    />
  );
};

/* ============================================================================
 * 5. HAND-DRAWN YELLOW MARKER / PENCIL ANNOTATION (t_040 / t_048 / t_058)
 * ============================================================================ */
export const HandDrawnAnnotation: React.FC<{
  width: number;
  height: number;
  d: string;
  startPoint: [number, number];
  endPoint: [number, number];
  startFrame: number;
  duration?: number;
  color?: string;
  strokeWidth?: number;
  showPencil?: boolean;
  style?: React.CSSProperties;
}> = ({
  width,
  height,
  d,
  startPoint,
  endPoint,
  startFrame,
  duration = 16,
  color = "#FACC15",
  strokeWidth = 6,
  showPencil = true,
  style,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;

  const p = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const totalLen = Math.hypot(endPoint[0] - startPoint[0], endPoint[1] - startPoint[1]) * 1.45 + 120;
  const tipX = interpolate(p, [0, 1], [startPoint[0], endPoint[0]]);
  const tipY = interpolate(p, [0, 1], [startPoint[1], endPoint[1]]);
  const pencilOpacity = p > 0.02 && p < 0.99 ? 1 : 0;

  return (
    <div style={{ position: "relative", width, height, pointerEvents: "none", ...style }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible" }}>
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - p)}
          style={{ filter: `drop-shadow(0 0 8px ${color}66)` }}
        />
      </svg>

      {showPencil && pencilOpacity > 0 ? (
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          style={{
            position: "absolute",
            left: tipX - 3,
            top: tipY - 24,
            opacity: pencilOpacity,
            filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.8))",
          }}
        >
          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" fill="#FEF08A" stroke="#111827" strokeWidth="1.8" />
          <path d="m15 5 4 4" stroke="#111827" strokeWidth="1.8" />
        </svg>
      ) : null}
    </div>
  );
};

/* ============================================================================
 * 6. CLEAN FLOATING CINEMA CAPTIONS (Zero Grey Box, Auto-Hidden on Pure Typo)
 * ============================================================================ */
export const CleanCinemaCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const isWide = width > 1400;
  const t = frame / fps;

  // Masqués automatiquement sur "Imagine :" (12.50-13.55s) et "Manifeste" (44.35-47.65s)
  if ((t >= 12.5 && t <= 13.55) || (t >= 44.35 && t <= 47.65)) return null;

  const active = CAPTIONS.find((c) => t >= c.start && t <= c.end);
  if (!active) return null;

  const localFrame = Math.max(0, frame - Math.round(active.start * fps));
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 20, stiffness: 240, mass: 0.65 },
  });

  const progress = interpolate(t, [active.start, active.end], [0, active.words.length], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const activeIdx = Math.min(active.words.length - 1, Math.floor(progress));

  const accentColor =
    active.tone === "alert"
      ? "#F5A623"
      : active.tone === "emerald"
        ? "#34D399"
        : active.tone === "gold"
          ? "#FACC15"
          : "#F5A623";

  return (
    <div
      style={{
        position: "absolute",
        left: isWide ? 160 : 64,
        right: isWide ? 160 : 64,
        bottom: isWide ? 42 : 92,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: interpolate(enter, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(enter, [0, 1], [8, 0])}px)`,
      }}
    >
      <div
        style={{
          maxWidth: isWide ? 1320 : 920,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "4px 9px",
          textAlign: "center",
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
                fontSize: isWide ? 28 : 31,
                fontWeight: isCurrent || isAccent ? 800 : 600,
                lineHeight: 1.32,
                color:
                  isAccent && (isCurrent || isPast)
                    ? accentColor
                    : isCurrent
                      ? "#FFFFFF"
                      : isPast
                        ? "rgba(248, 250, 252, 0.9)"
                        : "rgba(203, 213, 225, 0.62)",
                textShadow:
                  "0 2px 10px rgba(0, 0, 0, 0.95), 0 4px 24px rgba(0, 0, 0, 0.92), 0 0 2px rgba(0,0,0,1)",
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

/* ============================================================================
 * 7. ORBITAL GABON LASER STRIKE (t_008.jpg style)
 * ============================================================================ */
export const OrbitalGabonBeam: React.FC<{ strikeFrame?: number; width?: number; height?: number }> = ({
  strikeFrame = 12,
  width = 900,
  height = 540,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = fps / 30;

  const beamProgress = interpolate(frame, [strikeFrame - 6 * s, strikeFrame + 4 * s], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const impactSp = spring({
    frame: Math.max(0, frame - strikeFrame),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const zoom = interpolate(frame, [0, 60 * s], [0.95, 1.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Deterministic city light speckles radiating from target center (450, 310)
  const cityLights = Array.from({ length: 42 }).map((_, i) => {
    const angle = (i * 137.5 * Math.PI) / 180;
    const dist = 16 + ((i * 29) % 165);
    return {
      x: 450 + Math.cos(angle) * dist * 1.4,
      y: 310 + Math.sin(angle) * dist * 0.85,
      r: 1.4 + (i % 3) * 0.9,
      alpha: 0.35 + (i % 5) * 0.12,
    };
  });

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        overflow: "hidden",
        borderRadius: 6,
        border: "1px solid rgba(255,255,255,0.12)",
        backgroundColor: "#04060A",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 900 540" style={{ transform: `scale(${zoom})`, transformOrigin: "50% 56%" }}>
        <defs>
          <radialGradient id="planetRim" cx="50%" cy="115%" r="88%">
            <stop offset="55%" stopColor="#050912" />
            <stop offset="86%" stopColor="#16294B" />
            <stop offset="96%" stopColor="#4F79B8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#04060A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="strikeCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="30%" stopColor="#F5A623" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F5A623" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Earth Horizon Curvature */}
        <circle cx="450" cy="610" r="520" fill="url(#planetRim)" />

        {/* Subtle Dark Africa Coastline Contour */}
        <path
          d="M 270 220 Q 380 235 435 280 Q 455 320 442 385 Q 430 460 470 530"
          fill="none"
          stroke="rgba(148,163,184,0.22)"
          strokeWidth="1.5"
        />

        {/* City lights cluster around Gabon / Gulf of Guinea */}
        {cityLights.map((c, idx) => (
          <circle key={idx} cx={c.x} cy={c.y} r={c.r} fill="#FDE68A" opacity={c.alpha * (0.4 + 0.6 * impactSp)} />
        ))}

        {/* Vertical Golden Orbital Laser Beam */}
        {beamProgress > 0 ? (
          <>
            <line
              x1="450"
              y1="0"
              x2="450"
              y2={310 * beamProgress}
              stroke="#F5A623"
              strokeWidth="14"
              opacity="0.32"
            />
            <line
              x1="450"
              y1="0"
              x2="450"
              y2={310 * beamProgress}
              stroke="#FEF3C7"
              strokeWidth="4"
              opacity="0.95"
            />
          </>
        ) : null}

        {/* Impact Burst */}
        {frame >= strikeFrame ? (
          <g opacity={impactSp}>
            <circle cx="450" cy="310" r={110 * impactSp} fill="url(#strikeCore)" opacity="0.55" />
            <circle cx="450" cy="310" r="10" fill="#FFFFFF" />
          </g>
        ) : null}
      </svg>

      {/* Coordinate Tag */}
      <div
        style={{
          position: "absolute",
          bottom: 22,
          left: 24,
          padding: "8px 14px",
          backgroundColor: "rgba(11,12,14,0.86)",
          borderLeft: "3px solid #F5A623",
          fontFamily: FONT_MONO,
          fontSize: 16,
          fontWeight: 700,
          color: "#FDE68A",
        }}
      >
        LIBREVILLE, GABON • 0°23&apos;N 9°27&apos;E
      </div>
    </div>
  );
};

/* ============================================================================
 * 8. OBSIDIAN NODE GRAPH (t_033.jpg style -> Blackout Crash)
 * ============================================================================ */
type GraphNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  r: number;
  color: string;
  appearAt: number;
  major?: boolean;
};

const GRAPH_NODES: GraphNode[] = [
  { id: "hub", label: "TON BUSINESS", x: 450, y: 310, r: 22, color: "#F5A623", appearAt: 0, major: true },
  { id: "comm", label: "Communauté (15,4K)", x: 240, y: 175, r: 16, color: "#38BDF8", appearAt: 12, major: true },
  { id: "prod", label: "320 Produits", x: 660, y: 185, r: 15, color: "#A78BFA", appearAt: 78, major: true },
  { id: "cli", label: "4 850 Clients", x: 470, y: 470, r: 17, color: "#34D399", appearAt: 112, major: true },
  // Satellites
  { id: "n1", label: "Abonnés", x: 115, y: 105, r: 8, color: "#38BDF8", appearAt: 18 },
  { id: "n2", label: "Partages", x: 140, y: 240, r: 7, color: "#38BDF8", appearAt: 26 },
  { id: "n3", label: "Reach", x: 310, y: 90, r: 8, color: "#60A5FA", appearAt: 34 },
  { id: "n4", label: "Commentaires", x: 205, y: 325, r: 7, color: "#38BDF8", appearAt: 44 },
  { id: "n5", label: "Trafic", x: 345, y: 225, r: 7, color: "#94A3B8", appearAt: 52 },
  { id: "n6", label: "Contenus", x: 560, y: 110, r: 8, color: "#A78BFA", appearAt: 84 },
  { id: "n7", label: "Catalogue", x: 785, y: 130, r: 8, color: "#C084FC", appearAt: 92 },
  { id: "n8", label: "Fiches prix", x: 775, y: 265, r: 7, color: "#A78BFA", appearAt: 98 },
  { id: "n9", label: "Promotions", x: 575, y: 270, r: 7, color: "#94A3B8", appearAt: 104 },
  { id: "n10", label: "Commandes", x: 645, y: 410, r: 9, color: "#34D399", appearAt: 120 },
  { id: "n11", label: "Panier", x: 770, y: 475, r: 7, color: "#10B981", appearAt: 128 },
  { id: "n12", label: "Avis 5★", x: 300, y: 455, r: 8, color: "#34D399", appearAt: 134 },
  { id: "n13", label: "Récurrence", x: 565, y: 555, r: 7, color: "#10B981", appearAt: 142 },
  { id: "n14", label: "DM Inbox", x: 175, y: 500, r: 8, color: "#34D399", appearAt: 148 },
  { id: "n15", label: "Recommandations", x: 375, y: 560, r: 7, color: "#6EE7B7", appearAt: 154 },
  { id: "n16", label: "Confiance", x: 430, y: 155, r: 7, color: "#FBBF24", appearAt: 62 },
  { id: "n17", label: "Stories", x: 85, y: 365, r: 6, color: "#64748B", appearAt: 68 },
  { id: "n18", label: "Sauvegardes", x: 815, y: 365, r: 6, color: "#64748B", appearAt: 138 },
];

const GRAPH_EDGES: Array<[string, string]> = [
  ["hub", "comm"],
  ["hub", "prod"],
  ["hub", "cli"],
  ["hub", "n5"],
  ["hub", "n9"],
  ["hub", "n16"],
  ["comm", "n1"],
  ["comm", "n2"],
  ["comm", "n3"],
  ["comm", "n4"],
  ["comm", "n5"],
  ["comm", "n17"],
  ["prod", "n6"],
  ["prod", "n7"],
  ["prod", "n8"],
  ["prod", "n9"],
  ["prod", "n18"],
  ["cli", "n10"],
  ["cli", "n12"],
  ["cli", "n13"],
  ["cli", "n14"],
  ["cli", "n15"],
  ["n10", "n11"],
  ["n10", "n18"],
  ["n4", "n14"],
  ["n3", "n16"],
];

export const ObsidianNodeGraph: React.FC<{ crashFrame: number; width?: number; height?: number }> = ({
  crashFrame,
  width = 900,
  height = 620,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = fps / 30;
  const crashed = frame >= crashFrame;
  const nodeMap = new Map(GRAPH_NODES.map((n) => [n.id, n]));
  const blink = Math.floor(frame / Math.max(1, Math.round(8 * s))) % 2 === 0 ? 1 : 0.45;

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        borderRadius: 6,
        border: `1px solid ${crashed ? "rgba(239, 68, 68, 0.55)" : "rgba(255,255,255,0.1)"}`,
        backgroundColor: crashed ? "rgba(14, 6, 8, 0.92)" : "rgba(10, 12, 16, 0.92)",
        overflow: "hidden",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 900 620" preserveAspectRatio="xMidYMid meet">
        {/* Connecting Filaments */}
        {GRAPH_EDGES.map(([aId, bId], idx) => {
          const a = nodeMap.get(aId);
          const b = nodeMap.get(bId);
          if (!a || !b) return null;
          const appear = Math.round(Math.max(a.appearAt, b.appearAt) * s);
          if (frame < appear || crashed) return null;
          const op = interpolate(frame, [appear, appear + Math.round(10 * s)], [0, 0.42], { extrapolateRight: "clamp" });
          return (
            <line
              key={idx}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="rgba(148, 163, 184, 0.65)"
              strokeWidth="1.5"
              opacity={op}
            />
          );
        })}

        {/* Nodes */}
        {GRAPH_NODES.map((n) => {
          const appearAt = Math.round(n.appearAt * s);
          if (frame < appearAt) return null;
          const isHub = n.id === "hub";
          if (crashed && !isHub) {
            return (
              <g key={n.id} opacity="0.14">
                <circle cx={n.x} cy={n.y} r={n.r * 0.65} fill="#334155" />
              </g>
            );
          }
          const op = interpolate(frame, [appearAt, appearAt + Math.round(8 * s)], [0, 1], { extrapolateRight: "clamp" });
          const pulse = isHub ? 1 + Math.sin(frame / (5 * s)) * 0.08 : 1;
          return (
            <g key={n.id} opacity={op}>
              {isHub ? (
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={n.r * 2.1 * pulse}
                  fill={crashed ? "rgba(239, 68, 68, 0.25)" : `${n.color}22`}
                />
              ) : null}
              <circle
                cx={n.x}
                cy={n.y}
                r={n.r * pulse}
                fill={crashed && isHub ? "#EF4444" : n.color}
                stroke="#0B0C0E"
                strokeWidth="2"
                opacity={crashed && isHub ? blink : 1}
              />
              <text
                x={n.x}
                y={n.y + n.r + 18}
                textAnchor="middle"
                fill={crashed && isHub ? "#FCA5A5" : n.major ? "#F8FAFC" : "#94A3B8"}
                fontFamily={n.major ? FONT_DISPLAY : FONT_MONO}
                fontSize={n.major ? 17 : 13}
                fontWeight={n.major ? 800 : 600}
              >
                {crashed && isHub ? "CONNEXION PERDUE" : n.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Blackout Alert Strip */}
      {crashed ? (
        <div
          style={{
            position: "absolute",
            bottom: 26,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "12px 26px",
            backgroundColor: "rgba(185, 28, 28, 0.9)",
            border: "1.5px solid #FCA5A5",
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 700,
            color: "#FFFFFF",
            letterSpacing: "0.08em",
            whiteSpace: "nowrap",
          }}
        >
          ● 0 CLIENT JOIGNABLE — RÉSEAU COUPÉ
        </div>
      ) : null}
    </div>
  );
};
