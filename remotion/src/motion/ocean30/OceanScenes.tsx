import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Anchor } from "lucide-react";
import { DrapeauSVG } from "../../effets/Drapeaux";
import {
  COLORS,
  EASE_EXPO_OUT,
  EASE_SNAP,
  FONT_DISPLAY,
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  getShake,
  KineticMask,
  OCEAN_FPS,
  pRange,
  useCameraDrift,
} from "./OceanPrimitives";

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 1 : ORBITAL HOOK (0.00s -> 3.05s | frames 0..183)
// Full-bleed Earth from Space B-roll + animated orbital satellite tracking ring
// Ends with aggressive VERTICAL WHIP-PAN PLUNGE + motion blur into ocean!
// ═══════════════════════════════════════════════════════════════════════════════
export const Scene1SpaceHook: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = useCameraDrift(6, 5, 0.35);

  // Continuous slow push-in toward Earth, then sudden whip-pan UP (plunge down!) at f=162..183
  const pushIn = interpolate(frame, [0, 162], [1.05, 1.24], { extrapolateRight: "clamp" });
  const whip = pRange(frame, 160, 22, EASE_SNAP);
  const whipY = interpolate(whip, [0, 1], [0, -1920]);
  const whipBlur = interpolate(whip, [0, 0.45, 1], [0, 26, 18]);

  // Animated satellite orbiting around Earth
  const satAngle = interpolate(frame, [0, 175], [-38, 28]);
  const ringScale = pRange(frame, 8, 36, EASE_EXPO_OUT);

  // "FAUX." slam right at 2.75s (f=165 -> visible just before whip finishes)
  const fauxStrike = pRange(frame, 154, 10, EASE_EXPO_OUT);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        transform: `translateY(${whipY}px)`,
        filter: whipBlur > 0.5 ? `blur(${whipBlur.toFixed(1)}px)` : undefined,
      }}
    >
      {/* Full-bleed Space / Earth B-roll */}
      <AbsoluteFill
        style={{
          transform: `translate(${drift.x}px, ${drift.y}px) scale(${pushIn}) rotate(${drift.rot}deg)`,
        }}
      >
        <OffthreadVideo
          src={staticFile("broll/space.mp4")}
          muted
          trimBefore={60}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.16) saturate(1.12)",
          }}
        />
      </AbsoluteFill>

      {/* Orbital tracking reticle overlay (thin, architectural, zero boxes) */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
        <svg width="960" height="960" viewBox="0 0 960 960" style={{ transform: `scale(${0.86 + ringScale * 0.14})`, opacity: ringScale * 0.85 }}>
          <ellipse
            cx="480"
            cy="480"
            rx="410"
            ry="155"
            fill="none"
            stroke="rgba(56,189,248,0.45)"
            strokeWidth="2"
            strokeDasharray="10 12"
            transform="rotate(-18 480 480)"
          />
          <circle cx="480" cy="480" r="320" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
          {/* Orbiting satellite dot + telemetry line */}
          <g transform={`rotate(${satAngle} 480 480)`}>
            <circle cx="800" cy="480" r="10" fill={COLORS.electric} />
            <circle cx="800" cy="480" r="24" fill="none" stroke={COLORS.electric} strokeWidth="2" opacity="0.55" />
          </g>
        </svg>
      </AbsoluteFill>

      {/* Integrated Kinetic Headline floating cleanly over upper space */}
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 76,
          right: 76,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.26em",
            color: COLORS.cyan,
            marginBottom: 18,
            opacity: pRange(frame, 4, 20),
          }}
        >
          LE MYTHE DES SATELLITES
        </div>
        <KineticMask delay={12} dur={28}>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 78,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              textShadow: "0 12px 40px rgba(0,0,0,0.8)",
            }}
          >
            INTERNET VIENT
            <br />
            DE L'ESPACE ?
          </div>
        </KineticMask>
      </div>

      {/* Red slash strike right before whip plunge */}
      {frame >= 152 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <div
            style={{
              width: `${fauxStrike * 880}px`,
              height: 12,
              background: COLORS.red,
              transform: "rotate(-11deg)",
              boxShadow: "0 0 40px rgba(239,68,68,0.9)",
              borderRadius: 6,
            }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 2 : DEEP OCEAN 99% REVEAL (2.82s -> 8.10s | frames 169..486, local 0..317)
// Enters via vertical whip-pan from below -> "FAUX." impact -> Full-bleed ocean
// with giant 3D parallax "99%" + glowing fiber pulses -> Zoom-through punch-out!
// ═══════════════════════════════════════════════════════════════════════════════
export const Scene2OceanAbyss: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drift = useCameraDrift(7, 6, 0.3);

  // Whip-in settle from bottom (f=0..20)
  const whipIn = pRange(frame, 0, 20, EASE_EXPO_OUT);
  const inY = interpolate(whipIn, [0, 1], [1500, 0]);
  const inBlur = interpolate(whipIn, [0, 0.5, 1], [22, 6, 0]);

  // Zoom-through punch-out into 3D Map at f=292..317
  const punchOut = pRange(frame, 290, 27, EASE_SNAP);
  const outScale = interpolate(punchOut, [0, 1], [1, 2.7]);
  const outBlur = interpolate(punchOut, [0, 0.5, 1], [0, 12, 22]);
  const outOp = interpolate(punchOut, [0.75, 1], [1, 0], { extrapolateLeft: "clamp" });

  // "FAUX." slam (f=8..58) then sweeps away cleanly
  const fauxSpring = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 220 } });
  const fauxOut = pRange(frame, 52, 16, EASE_SNAP);

  // Giant "99%" reveal at f=74 ("quatre-vingt-dix-neuf pour cent")
  const pctIn = pRange(frame, 68, 28, EASE_EXPO_OUT);
  const pctCount = Math.round(interpolate(frame, [68, 126], [12, 99], { easing: EASE_EXPO_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  // Glowing submarine fiber pulse streaking across the seabed
  const cableDraw = pRange(frame, 118, 84, EASE_EXPO_OUT);
  const packetPos = interpolate(frame, [130, 300], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgScale = interpolate(frame, [0, 317], [1.06, 1.22]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        transform: `translateY(${inY}px) scale(${outScale})`,
        filter: inBlur + outBlur > 0.4 ? `blur(${(inBlur + outBlur).toFixed(1)}px)` : undefined,
        opacity: outOp,
      }}
    >
      {/* Full-bleed underwater ocean B-roll graded deep abyssal blue */}
      <AbsoluteFill
        style={{
          transform: `translate(${drift.x}px, ${drift.y}px) scale(${bgScale})`,
        }}
      >
        <OffthreadVideo
          src={staticFile("broll/ocean-deep.mp4")}
          muted
          trimBefore={90}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.22) saturate(1.1) brightness(0.62) hue-rotate(8deg)",
          }}
        />
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(2,10,24,0.68) 0%, rgba(2,18,38,0.28) 45%, rgba(2,8,20,0.85) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* Midground glowing submarine fiber cables streaking horizontally in parallax */}
      <AbsoluteFill style={{ pointerEvents: "none", transform: `translate(${drift.x * 2.2}px, ${drift.y * 1.8}px)` }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <defs>
            <filter id="glowCyan" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="8" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* 3 depth-layered fiber optic lines */}
          <path
            d="M -60 1240 C 260 1180, 520 1330, 1140 1210"
            fill="none"
            stroke="rgba(0,229,255,0.28)"
            strokeWidth="3"
            strokeDasharray="1400"
            strokeDashoffset={1400 * (1 - cableDraw)}
          />
          <path
            d="M -60 1310 C 310 1380, 660 1190, 1140 1280"
            fill="none"
            stroke={COLORS.electric}
            strokeWidth="5.5"
            filter="url(#glowCyan)"
            strokeDasharray="1400"
            strokeDashoffset={1400 * (1 - cableDraw)}
          />
          {/* High-speed light packet travelling along main cable */}
          {frame >= 130 ? (
            <circle
              cx={interpolate(packetPos, [0, 1], [-20, 1100])}
              cy={1310 - Math.sin(packetPos * Math.PI * 1.4) * 55}
              r="11"
              fill="#FFFFFF"
              filter="url(#glowCyan)"
            />
          ) : null}
        </svg>
      </AbsoluteFill>

      {/* Iconic "FAUX." Impact Beat */}
      {frame < 74 ? (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: 1 - fauxOut,
            transform: `scale(${0.65 + fauxSpring * 0.35 + fauxOut * 0.4})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 190,
              fontWeight: 900,
              letterSpacing: "-0.05em",
              color: "#FFFFFF",
              textShadow: "0 0 60px rgba(239,68,68,0.65), 0 18px 50px rgba(0,0,0,0.8)",
            }}
          >
            FAUX<span style={{ color: COLORS.red }}>.</span>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Giant 3D-depth "99%" floating directly in the abyss (ZERO card box!) */}
      {frame >= 64 ? (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            transform: `translate(${drift.x * 1.6}px, ${-70 + (1 - pctIn) * 90}px)`,
            opacity: pctIn,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.28em",
              color: COLORS.electric,
              marginBottom: 8,
            }}
          >
            TRAFIC INTERNET MONDIAL
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 270,
              fontWeight: 900,
              lineHeight: 0.92,
              letterSpacing: "-0.06em",
              color: "#FFFFFF",
              fontVariantNumeric: "tabular-nums",
              textShadow: "0 20px 80px rgba(0,229,255,0.42), 0 8px 30px rgba(0,0,0,0.85)",
            }}
          >
            {pctCount}
            <span style={{ fontSize: 140, color: COLORS.electric }}>%</span>
          </div>
          <div
            style={{
              marginTop: 22,
              fontFamily: FONT_SERIF,
              fontStyle: "italic",
              fontSize: 52,
              fontWeight: 700,
              color: "rgba(255,255,255,0.9)",
              textShadow: "0 6px 24px rgba(0,0,0,0.9)",
            }}
          >
            au fond des océans
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 3 : 3D TILTED GEOLAYERS SUBMARINE CABLE MAP (7.95s -> 13.95s | 360 frames)
// Enters via Zoom-Through Match-Cut -> 3D tilted world map slowly banking with
// glowing submarine fiber arcs + SVG Country Flags -> Zooms into glowing node!
// ═══════════════════════════════════════════════════════════════════════════════
export const Scene3WorldCableMap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Enter from zoom-through (0.72 -> 1.0), exit by zooming deep into landing node (1.0 -> 3.2)
  const enter = pRange(frame, 0, 26, EASE_EXPO_OUT);
  const exitZoom = pRange(frame, 330, 30, EASE_SNAP);

  // Continuous 3D banking camera motion across Atlantic -> Africa -> Asia
  const camRotX = interpolate(frame, [0, 330], [32, 20]);
  const camRotY = interpolate(frame, [0, 330], [-10, 9]);
  const camScale = interpolate(enter, [0, 1], [0.72, 1.08]) * interpolate(exitZoom, [0, 1], [1, 3.2]);
  const camPanX = interpolate(frame, [0, 330], [110, -140]);
  const blur = interpolate(enter, [0, 0.4, 1], [14, 3, 0]) + interpolate(exitZoom, [0, 0.5, 1], [0, 10, 22]);

  // Cable arcs draw progressively
  const cableP = pRange(frame, 18, 120, EASE_EXPO_OUT);
  const kmVal = interpolate(frame, [105, 195], [0, 1.5], { easing: EASE_EXPO_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cablesCount = Math.round(interpolate(frame, [18, 95], [0, 600], { easing: EASE_EXPO_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const moonIn = pRange(frame, 212, 28, EASE_EXPO_OUT);

  // Hubs with crisp SVG Country Flags
  const hubs = [
    { code: "US", x: 170, y: 295, label: "New York", d: 28 },
    { code: "FR", x: 470, y: 255, label: "Marseille", d: 44 },
    { code: "BJ", x: 485, y: 445, label: "Afrique Ouest", d: 62 },
    { code: "SG", x: 815, y: 455, label: "Singapour", d: 82 },
    { code: "JP", x: 930, y: 295, label: "Tokyo", d: 98 },
  ];

  // Submarine routes
  const routes = [
    "M 170 295 Q 320 205 470 255", // Transatlantic US -> FR
    "M 170 295 Q 320 340 485 445", // South Atlantic US -> West Africa
    "M 470 255 Q 430 355 485 445", // Europe -> West Africa (2Africa/ACE)
    "M 485 445 Q 535 585 645 555 Q 740 530 815 455", // Around Africa -> Asia
    "M 470 255 Q 645 340 815 455", // Suez -> Indian Ocean -> Singapore
    "M 815 455 Q 895 390 930 295", // Singapore -> Tokyo
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#040812",
        filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
        opacity: interpolate(exitZoom, [0.75, 1], [1, 0], { extrapolateLeft: "clamp" }),
      }}
    >
      {/* Subtle deep ocean bathymetry background + graded server/city light hint */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(14,48,88,0.62) 0%, rgba(4,8,18,0.98) 76%)",
        }}
      />

      {/* 3D PERSPECTIVE WORLD MAP STAGE */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          perspective: "1100px",
        }}
      >
        <div
          style={{
            width: 1120,
            height: 760,
            transform: `translateX(${camPanX}px) translateY(40px) scale(${camScale}) rotateX(${camRotX}deg) rotateY(${camRotY}deg) rotateZ(-3deg)`,
            transformStyle: "preserve-3d",
            position: "relative",
          }}
        >
          <svg width="1120" height="760" viewBox="0 0 1120 760" style={{ overflow: "visible" }}>
            <defs>
              <filter id="cableGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Latitude/Longitude tactical grid */}
            {[120, 240, 360, 480, 600].map((y) => (
              <line key={y} x1="0" y1={y} x2="1120" y2={y} stroke="rgba(56,189,248,0.10)" strokeWidth="1" />
            ))}
            {[160, 320, 480, 640, 800, 960].map((x) => (
              <line key={x} x1={x} y1="60" x2={x} y2="680" stroke="rgba(56,189,248,0.10)" strokeWidth="1" />
            ))}

            {/* Stylized Editorial Continents (North/South America, Europe, Africa, Asia, Australia) */}
            <g fill="rgba(24,38,62,0.88)" stroke="rgba(125,211,252,0.28)" strokeWidth="1.8">
              {/* Americas */}
              <path d="M 65 165 L 220 140 L 260 220 L 210 315 L 155 345 L 135 280 L 85 245 Z" />
              <path d="M 190 385 L 275 415 L 305 505 L 245 645 L 205 630 L 185 480 Z" />
              {/* Europe */}
              <path d="M 415 160 L 540 140 L 590 215 L 545 275 L 445 285 L 410 230 Z" />
              {/* Africa */}
              <path d="M 420 310 L 560 305 L 625 405 L 575 565 L 515 605 L 465 495 L 405 405 Z" />
              {/* Asia */}
              <path d="M 590 145 L 905 140 L 975 260 L 885 390 L 795 450 L 680 390 L 595 290 Z" />
              {/* Australia */}
              <path d="M 835 520 L 955 510 L 985 600 L 885 630 L 820 580 Z" />
            </g>

            {/* Glowing Submarine Fiber Cables */}
            {routes.map((d, idx) => (
              <g key={idx}>
                <path
                  d={d}
                  fill="none"
                  stroke={COLORS.electric}
                  strokeWidth="4"
                  strokeLinecap="round"
                  filter="url(#cableGlow)"
                  strokeDasharray="680"
                  strokeDashoffset={680 * (1 - Math.min(1, Math.max(0, cableP * 1.4 - idx * 0.08)))}
                />
                {/* High-speed data pulse dash travelling live along cables */}
                <path
                  d={d}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeDasharray="16 140"
                  strokeDashoffset={-frame * 4.5 - idx * 35}
                  opacity={cableP}
                />
              </g>
            ))}

            {/* Pulsing Landing Station Nodes */}
            {hubs.map((h) => {
              const sp = spring({ frame: Math.max(0, frame - h.d), fps, config: { damping: 14, stiffness: 180 } });
              return (
                <g key={h.code} transform={`translate(${h.x}, ${h.y})`} opacity={sp}>
                  <circle r={12 + (frame % 45) * 0.45} fill="none" stroke={COLORS.electric} strokeWidth="1.8" opacity={1 - (frame % 45) / 45} />
                  <circle r="7" fill="#FFFFFF" filter="url(#cableGlow)" />
                </g>
              );
            })}
          </svg>

          {/* Crisp SVG Country Flags floating in 3D space above landing nodes */}
          {hubs.map((h) => {
            const sp = spring({ frame: Math.max(0, frame - h.d), fps, config: { damping: 16, stiffness: 160 } });
            return (
              <div
                key={`flag-${h.code}`}
                style={{
                  position: "absolute",
                  left: h.x - 24,
                  top: h.y - 54,
                  opacity: sp,
                  transform: `scale(${sp}) translateZ(26px)`,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <DrapeauSVG code={h.code} width={44} radius={5} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Top Kinetic Data Callouts — floating cleanly without heavy boxes */}
      <div
        style={{
          position: "absolute",
          top: 145,
          left: 68,
          right: 68,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <div style={{ opacity: pRange(frame, 10, 22) }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: "0.2em", color: COLORS.cyan }}>
            INFRASTRUCTURE MONDIALE
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 108, fontWeight: 900, color: "#FFFFFF", lineHeight: 0.96, fontVariantNumeric: "tabular-nums" }}>
            {cablesCount}
            <span style={{ color: COLORS.electric }}>+</span>
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: "rgba(255,255,255,0.75)" }}>
            câbles sous-marins
          </div>
        </div>

        <div style={{ textAlign: "right", opacity: pRange(frame, 100, 22) }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 96, fontWeight: 900, color: COLORS.amber, lineHeight: 0.96, fontVariantNumeric: "tabular-nums" }}>
            {kmVal.toFixed(1).replace(".", ",")}M
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, letterSpacing: "0.1em", color: "rgba(255,255,255,0.8)" }}>
            KILOMÈTRES
          </div>
        </div>
      </div>

      {/* Bottom-mid Distance Terre-Lune kinetic bar */}
      <div
        style={{
          position: "absolute",
          bottom: 310,
          left: 88,
          right: 88,
          opacity: moonIn,
          transform: `translateY(${(1 - moonIn) * 32}px)`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700, letterSpacing: "0.14em", color: "#FFFFFF" }}>
            TERRE
          </span>
          <span style={{ fontFamily: FONT_DISPLAY, fontSize: 34, fontWeight: 900, color: COLORS.amber }}>
            ≈ 4× LA DISTANCE TERRE–LUNE
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700, letterSpacing: "0.14em", color: "#FFFFFF" }}>
            LUNE
          </span>
        </div>
        <div style={{ height: 4, background: "rgba(255,255,255,0.18)", borderRadius: 4, overflow: "hidden" }}>
          <div
            style={{
              width: `${moonIn * 100}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${COLORS.electric}, ${COLORS.amber})`,
              boxShadow: `0 0 18px ${COLORS.electric}`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 4 : ZOOM INSIDE THE FIBER CABLE (13.85s -> 17.30s | 207 frames)
// Full-bleed glowing fiber/server B-roll + animated concentric cable cross-section
// expanding layer by layer -> Horizontal WHIP-PAN left into cargo ship!
// ═══════════════════════════════════════════════════════════════════════════════
export const Scene4FiberCore: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drift = useCameraDrift(5, 5, 0.3);

  // Enter zoom-settle (1.4 -> 1.0) & horizontal whip-pan LEFT at f=184..207
  const enter = pRange(frame, 0, 22, EASE_EXPO_OUT);
  const whip = pRange(frame, 184, 23, EASE_SNAP);
  const xOut = interpolate(whip, [0, 1], [0, -1080]);
  const blur = interpolate(enter, [0, 0.5, 1], [16, 4, 0]) + interpolate(whip, [0, 0.45, 1], [0, 24, 16]);

  const r1 = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 150 } });
  const r2 = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 16, stiffness: 150 } });
  const r3 = spring({ frame: Math.max(0, frame - 36), fps, config: { damping: 16, stiffness: 150 } });
  const corePulse = 1 + Math.sin(frame * 0.22) * 0.08;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#04060B",
        transform: `translateX(${xOut}px) scale(${interpolate(enter, [0, 1], [1.35, 1])})`,
        filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
      }}
    >
      {/* Full-bleed dark data-center server cinema B-roll */}
      <AbsoluteFill style={{ transform: `translate(${drift.x}px, ${drift.y}px) scale(1.12)` }}>
        <OffthreadVideo
          src={staticFile("broll/server.mp4")}
          muted
          trimBefore={30}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.22) brightness(0.45) saturate(0.95)",
          }}
        />
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 48%, rgba(0,229,255,0.12) 0%, rgba(4,6,12,0.85) 75%)" }} />
      </AbsoluteFill>

      {/* Precision Animated Submarine Cable Cross-Section */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: "translateY(-80px)" }}>
        <svg width="780" height="780" viewBox="0 0 780 780">
          <defs>
            <filter id="coreGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="12" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Layer 1: Steel Armor */}
          <circle
            cx="390"
            cy="390"
            r={305 * r1}
            fill="rgba(20,28,42,0.72)"
            stroke="rgba(148,163,184,0.65)"
            strokeWidth="16"
            strokeDasharray="24 12"
            transform={`rotate(${frame * 0.25} 390 390)`}
          />
          {/* Layer 2: Copper / Insulation */}
          <circle
            cx="390"
            cy="390"
            r={210 * r2}
            fill="rgba(15,23,42,0.85)"
            stroke={COLORS.amber}
            strokeWidth="10"
            opacity={r2}
          />
          {/* Layer 3: Optical Glass Fiber Core */}
          <circle
            cx="390"
            cy="390"
            r={96 * r3}
            fill="rgba(0,229,255,0.12)"
            stroke={COLORS.electric}
            strokeWidth="4"
            opacity={r3}
          />
          {/* Individual hair-thin glowing glass fibers */}
          {[
            [390, 390],
            [352, 368],
            [428, 368],
            [352, 412],
            [428, 412],
            [390, 344],
            [390, 436],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={10 * r3 * corePulse}
              fill="#FFFFFF"
              stroke={COLORS.electric}
              strokeWidth="4"
              filter="url(#coreGlow)"
              opacity={r3}
            />
          ))}
        </svg>
      </AbsoluteFill>

      {/* Clean technical callouts */}
      <div style={{ position: "absolute", top: 185, left: 72, right: 72, textAlign: "center" }}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, letterSpacing: "0.24em", color: COLORS.electric, opacity: pRange(frame, 10, 20) }}>
          COUPE DU CÂBLE • DIAMÈTRE 20 MM
        </div>
        <KineticMask delay={18} dur={24}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 66, fontWeight: 900, color: "#FFFFFF", marginTop: 10 }}>
            FINES COMME UN CHEVEU
          </div>
        </KineticMask>
      </div>

      {/* Hair-thin metric callout below rings */}
      <div
        style={{
          position: "absolute",
          bottom: 345,
          left: 72,
          right: 72,
          display: "flex",
          justifyContent: "center",
          gap: 54,
          opacity: pRange(frame, 48, 24),
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: "rgba(255,255,255,0.55)", letterSpacing: "0.14em" }}>ARMURE</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 800, color: "#E2E8F0", marginTop: 4 }}>Acier &amp; Cuivre</div>
        </div>
        <div style={{ width: 1.5, background: "rgba(255,255,255,0.2)" }} />
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: COLORS.electric, letterSpacing: "0.14em" }}>CŒUR OPTIQUE</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 800, color: "#FFFFFF", marginTop: 4 }}>0,125 mm</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 5 : CARGO ANCHOR DANGER + IMPACT BLACKOUT (17.20s -> 22.15s | 297 frames)
// Enters via horizontal whip-pan from right -> full-bleed cargo-ship B-roll ->
// steel anchor drops -> IMPACT at f=152 (19.73s) -> shake, cable snap, red alert!
// ═══════════════════════════════════════════════════════════════════════════════
export const Scene5AnchorStrike: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = useCameraDrift(6, 5, 0.35);

  const whipIn = pRange(frame, 0, 20, EASE_EXPO_OUT);
  const xIn = interpolate(whipIn, [0, 1], [1080, 0]);
  const inBlur = interpolate(whipIn, [0, 0.5, 1], [22, 5, 0]);

  // Anchor drops from top (f=35) and STRIKES the glowing submarine cable at f=152 (19.73s!)
  const IMPACT_F = 152;
  const anchorDrop = interpolate(frame, [30, IMPACT_F], [0, 1], {
    easing: EASE_SNAP,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const anchorY = interpolate(anchorDrop, [0, 1], [-120, 1085]);
  const struck = frame >= IMPACT_F;
  const shake = getShake(frame, IMPACT_F, 22, 34);

  // Brief blackout glitch right on impact (f=152..162)
  const blackout = frame >= IMPACT_F && frame <= IMPACT_F + 7;
  const redPulse = struck ? 0.32 + Math.sin((frame - IMPACT_F) * 0.35) * 0.14 : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#050304",
        transform: `translate(${xIn + shake.x}px, ${shake.y}px) rotate(${shake.rot}deg)`,
        filter: inBlur > 0.4 ? `blur(${inBlur.toFixed(1)}px)` : undefined,
      }}
    >
      {/* Full-bleed Cargo Ship / Stormy Sea B-roll */}
      <AbsoluteFill style={{ transform: `translate(${drift.x}px, ${drift.y}px) scale(${interpolate(frame, [0, 297], [1.06, 1.2])})` }}>
        <OffthreadVideo
          src={staticFile("broll/cargo-ship.mp4")}
          muted
          trimBefore={30}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: struck
              ? "contrast(1.32) saturate(0.25) brightness(0.45)"
              : "contrast(1.18) saturate(0.72) brightness(0.62)",
          }}
        />
        <AbsoluteFill
          style={{
            background: struck
              ? `linear-gradient(180deg, rgba(180,20,20,${redPulse}) 0%, rgba(10,4,6,0.88) 100%)`
              : "linear-gradient(180deg, rgba(8,14,26,0.68) 0%, rgba(4,8,16,0.78) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* Dropping Anchor + Glowing Submarine Cable Snapping at bottom */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <defs>
            <linearGradient id="chainFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={struck ? COLORS.red : "#FFFFFF"} stopOpacity="0" />
              <stop offset="52%" stopColor={struck ? COLORS.red : "#FFFFFF"} stopOpacity={struck ? "0.18" : "0.55"} />
              <stop offset="100%" stopColor={struck ? COLORS.red : "#FFFFFF"} stopOpacity={struck ? "0.85" : "0.75"} />
            </linearGradient>
          </defs>
          {/* Vertical anchor chain (faded cleanly through upper headline zone) */}
          <line
            x1="540"
            y1="0"
            x2="540"
            y2={anchorY + 40}
            stroke="url(#chainFade)"
            strokeWidth="6"
            strokeDasharray="16 12"
          />
          {/* Submarine fiber cable across seabed */}
          {!struck ? (
            <path
              d="M -40 1200 Q 540 1165 1120 1200"
              fill="none"
              stroke={COLORS.electric}
              strokeWidth="7"
            />
          ) : (
            <>
              {/* Snapped left & right ends recoiling */}
              <path d="M -40 1200 Q 260 1180 465 1255" fill="none" stroke={COLORS.red} strokeWidth="7" />
              <path d="M 615 1255 Q 820 1180 1120 1200" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="6" strokeDasharray="12 12" />
            </>
          )}
        </svg>

        {/* Crisp Vector Steel Anchor icon dropping */}
        <div
          style={{
            position: "absolute",
            left: 540 - 66,
            top: anchorY,
            filter: struck ? "drop-shadow(0 0 28px rgba(239,68,68,0.9))" : "drop-shadow(0 12px 28px rgba(0,0,0,0.85))",
          }}
        >
          <Anchor size={132} color={struck ? COLORS.red : "#F8FAFC"} strokeWidth={2.4} />
        </div>
      </AbsoluteFill>

      {/* Impact Alert Telemetry */}
      {struck && !blackout ? (
        <div
          style={{
            position: "absolute",
            top: 320,
            left: 68,
            right: 68,
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "10px 26px",
              border: `2px solid ${COLORS.red}`,
              borderRadius: 8,
              background: "rgba(239,68,68,0.18)",
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "0.24em",
              color: "#FCA5A5",
              marginBottom: 20,
            }}
          >
            RUPTURE DÉTECTÉE • 80% DES PANNES
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 102,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 0.98,
              letterSpacing: "-0.04em",
              textShadow: "0 0 50px rgba(239,68,68,0.75)",
            }}
          >
            CONNEXION
            <br />
            <span style={{ color: COLORS.red }}>COUPÉE.</span>
          </div>
        </div>
      ) : null}

      {/* Momentary power-cut blackout frames */}
      {blackout ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: 0.92 }} /> : null}
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 6 : RAPID MATCH-CUT MONTAGE + CINEMA FINALE (22.15s -> 28.00s | 351 frames)
// 3 lightning-fast 0.42s B-roll speed-ramps (smartphone -> coding -> city-night)
// resolving seamlessly into deep ocean finale with luminous beam & editorial punchline!
// ═══════════════════════════════════════════════════════════════════════════════
export const Scene6MontageFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = useCameraDrift(5, 4, 0.25);

  // Rapid 26-frame (~0.43s) cinema match-cuts:
  // 0..26: smartphone.mp4 | 26..52: coding.mp4 | 52..78: city-night.mp4 | 78..351: ocean-deep.mp4 Finale!
  const isFinale = frame >= 78;
  const fFinale = Math.max(0, frame - 78);

  const beamDraw = pRange(fFinale, 6, 46, EASE_EXPO_OUT);
  const titleIn = pRange(fFinale, 16, 30, EASE_EXPO_OUT);
  const fadeOut = interpolate(frame, [312, 351], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Active flash-cut clip
  const flashClip =
    frame < 26
      ? { src: "broll/smartphone.mp4", trim: 45, local: frame }
      : frame < 52
        ? { src: "broll/coding.mp4", trim: 30, local: frame - 26 }
        : { src: "broll/city-night.mp4", trim: 60, local: frame - 52 };

  return (
    <AbsoluteFill style={{ backgroundColor: "#02050B", opacity: fadeOut }}>
      {!isFinale ? (
        <AbsoluteFill
          style={{
            transform: `scale(${interpolate(flashClip.local, [0, 26], [1.24, 1.04], { easing: EASE_EXPO_OUT })})`,
          }}
        >
          <OffthreadVideo
            src={staticFile(flashClip.src)}
            muted
            trimBefore={flashClip.trim}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "contrast(1.2) saturate(1.05) brightness(0.78)",
            }}
          />
          <AbsoluteFill
            style={{
              background: "linear-gradient(180deg, rgba(2,6,14,0.45) 0%, rgba(2,6,14,0.72) 100%)",
            }}
          />
        </AbsoluteFill>
      ) : (
        <>
          {/* Breathtaking Deep Ocean Pull-Back Finale */}
          <AbsoluteFill
            style={{
              transform: `translate(${drift.x}px, ${drift.y}px) scale(${interpolate(fFinale, [0, 273], [1.22, 1.04], { easing: EASE_EXPO_OUT })})`,
            }}
          >
            <OffthreadVideo
              src={staticFile("broll/ocean-deep.mp4")}
              muted
              trimBefore={360}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "contrast(1.24) brightness(0.42) saturate(1.1)",
              }}
            />
            <AbsoluteFill
              style={{
                background: "radial-gradient(circle at 50% 50%, rgba(0,229,255,0.14) 0%, rgba(2,6,14,0.88) 76%)",
              }}
            />
          </AbsoluteFill>

          {/* Single Luminous Fiber Beam crossing the abyss */}
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
            <div
              style={{
                width: `${beamDraw * 1080}px`,
                height: 3,
                background: `linear-gradient(90deg, transparent 0%, ${COLORS.electric} 35%, #FFFFFF 50%, ${COLORS.electric} 65%, transparent 100%)`,
                boxShadow: `0 0 32px ${COLORS.electric}`,
                transform: "translateY(115px)",
              }}
            />
          </AbsoluteFill>

          {/* Minimalist Cinema Closing Statement */}
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              padding: "0 84px",
              textAlign: "center",
              opacity: titleIn,
              transform: `translateY(${(1 - titleIn) * 34 - 50}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: "0.28em",
                color: COLORS.electric,
                marginBottom: 24,
              }}
            >
              L'AUTOROUTE INVISIBLE
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 70,
                fontWeight: 800,
                color: "#FFFFFF",
                lineHeight: 1.16,
                textShadow: "0 12px 42px rgba(0,0,0,0.85)",
              }}
            >
              Chaque message traverse d'abord{" "}
              <span style={{ fontStyle: "italic", color: COLORS.electric }}>l'océan.</span>
            </div>
          </AbsoluteFill>
        </>
      )}
    </AbsoluteFill>
  );
};
