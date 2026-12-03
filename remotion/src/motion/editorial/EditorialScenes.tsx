import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Check, Compass, Cpu, Globe, GraduationCap, Plane, TrendingUp } from "lucide-react";
import { DrapeauSVG } from "../../effets/Drapeaux";
import {
  BrollWindow,
  EASE_EDITORIAL,
  EDITORIAL_FPS,
  EditorialPaperBg,
  FONT_DISPLAY,
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  MaskedReveal,
  PALETTE,
  prog,
} from "./EditorialPrimitives";

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 1 : L'ACCROCHE ÉDITORIALE (0.0s -> 10.0s | 300 frames)
// Fond papier albâtre, typographie magazine, révélation des 3 drapeaux SVG
// ═══════════════════════════════════════════════════════════════════════════════
export const ActOneEditorialHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Strike-through lines synced to voiceover:
  // 0.79s "pétrole" (f=24), 2.72s "d'or" (f=82)
  const strike1 = prog(frame, 26, 16);
  const strike2 = prog(frame, 82, 16);

  // 3.98s "Et pourtant, trois petits pays..." (f=119) -> smooth transition to 3-country reveal
  const phase2 = prog(frame, 118, 22);
  const heroShiftY = interpolate(phase2, [0, 1], [0, -160]);
  const heroScale = interpolate(phase2, [0, 1], [1, 0.86]);
  const heroOp = interpolate(phase2, [0, 1], [1, 0.32]);

  // 8.5s "le numérique" (f=255)
  const numPop = prog(frame, 250, 16);

  const paysList = [
    { code: "SG", nom: "Singapour", continent: "Asie", delay: 136 },
    { code: "EE", nom: "Estonie", continent: "Europe", delay: 152 },
    { code: "RW", nom: "Rwanda", continent: "Afrique", delay: 168 },
  ];

  // Subtle fade-out into Act 2 curtain at f=288..300
  const outOp = interpolate(frame, [286, 300], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: outOp }}>
      <EditorialPaperBg />

      {/* Top editorial masthead */}
      <div
        style={{
          position: "absolute",
          top: 86,
          left: 72,
          right: 72,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1.5px solid ${PALETTE.paperBorder}`,
          paddingBottom: 18,
          opacity: prog(frame, 0, 16),
        }}
      >
        <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: "0.14em", color: PALETTE.inkMuted }}>
          DOSSIER ÉCONOMIQUE
        </span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: PALETTE.vermilion }}>
          00 / INTRO
        </span>
      </div>

      {/* Phase 1: Kinetic statements */}
      <div
        style={{
          position: "absolute",
          top: 450,
          left: 72,
          right: 72,
          transform: `translateY(${heroShiftY}px) scale(${heroScale})`,
          transformOrigin: "left top",
          opacity: heroOp,
        }}
      >
        <MaskedReveal delay={2} dur={18}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 82, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.08 }}>
            Aucune goutte
            <br />
            de{" "}
            <span style={{ position: "relative", display: "inline-block", fontStyle: "italic", color: PALETTE.inkMuted }}>
              pétrole.
              <span
                style={{
                  position: "absolute",
                  left: -4,
                  top: "56%",
                  height: 7,
                  width: `${strike1 * 104}%`,
                  backgroundColor: PALETTE.vermilion,
                  borderRadius: 4,
                }}
              />
            </span>
          </div>
        </MaskedReveal>

        <div style={{ height: 42 }} />

        <MaskedReveal delay={62} dur={18}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 82, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.08 }}>
            Aucune mine
            <br />
            <span style={{ position: "relative", display: "inline-block", fontStyle: "italic", color: PALETTE.inkMuted }}>
              d'or.
              <span
                style={{
                  position: "absolute",
                  left: -4,
                  top: "56%",
                  height: 7,
                  width: `${strike2 * 106}%`,
                  backgroundColor: PALETTE.vermilion,
                  borderRadius: 4,
                }}
              />
            </span>
          </div>
        </MaskedReveal>
      </div>

      {/* Phase 2: The 3 countries + SVG Flags */}
      {frame >= 116 ? (
        <div
          style={{
            position: "absolute",
            top: 720,
            left: 72,
            right: 72,
          }}
        >
          <MaskedReveal delay={122} dur={18}>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: PALETTE.vermilion,
                marginBottom: 14,
              }}
            >
              ET POURTANT
            </div>
          </MaskedReveal>

          <MaskedReveal delay={130} dur={18}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.12, marginBottom: 42 }}>
              Trois petits pays ont réécrit les règles du jeu.
            </div>
          </MaskedReveal>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {paysList.map((p) => {
              const sp = spring({ frame: Math.max(0, frame - p.delay), fps, config: { damping: 18, stiffness: 130 } });
              return (
                <div
                  key={p.code}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "24px 30px",
                    borderRadius: 18,
                    background: PALETTE.paperCard,
                    border: `1.5px solid ${PALETTE.paperBorder}`,
                    boxShadow: "0 10px 28px rgba(18,19,22,0.06)",
                    opacity: sp,
                    transform: `translateY(${(1 - sp) * 38}px)`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                    <DrapeauSVG code={p.code} width={76} radius={8} />
                    <div>
                      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 38, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.1 }}>
                        {p.nom}
                      </div>
                      <div style={{ fontFamily: FONT_MONO, fontSize: 19, color: PALETTE.inkMuted, marginTop: 4 }}>
                        {p.continent.toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 22,
                      fontWeight: 700,
                      color: PALETTE.inkFaint,
                    }}
                  >
                    {p.code}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 8.5s Highlight Pill: "LE NUMÉRIQUE" */}
          <div
            style={{
              marginTop: 42,
              display: "flex",
              alignItems: "center",
              gap: 18,
              opacity: numPop,
              transform: `translateY(${(1 - numPop) * 24}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: PALETTE.inkMuted }}>
              UN SEUL LEVIER :
            </div>
            <div
              style={{
                padding: "12px 26px",
                borderRadius: 10,
                background: PALETTE.ink,
                color: PALETTE.paper,
                fontFamily: FONT_DISPLAY,
                fontSize: 32,
                fontWeight: 800,
                letterSpacing: "0.04em",
              }}
            >
              LE NUMÉRIQUE
            </div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 2 : SINGAPOUR (10.0s -> 25.55s | 467 frames, local 0..467)
// Full-bleed graded B-roll city-night + courbe PIB/hab 1965 -> 2025 ($516 -> $95k)
// ═══════════════════════════════════════════════════════════════════════════════
export const ActTwoSingapore: React.FC = () => {
  const frame = useCurrentFrame();
  // Local timestamps:
  // 0.13s (f=4): "Premier exemple : Singapour"
  // 2.94s (f=88): "En 1965, son revenu par habitant dépasse à peine 500 $"
  // 7.63s (f=229): "Soixante ans plus tard, il franchit les 90 000 $"
  // 11.58s (f=347): "Un bond historique bâti sur le commerce, l'éducation et la tech"

  const curtain = prog(frame, 0, 20);
  const bgScale = interpolate(frame, [0, 467], [1.02, 1.12]);
  const cardIn = prog(frame, 68, 22);

  // Curve drawing from 1965 -> 2025 starts at f=215 ("Soixante ans plus tard")
  const curveProg = interpolate(frame, [212, 316], [0, 1], {
    easing: EASE_EDITORIAL,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Animated GDP counter: stays at $516 until curve starts, then climbs to $95,000
  const gdpVal =
    frame < 212
      ? Math.round(interpolate(frame, [100, 155], [0, 516], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
      : Math.round(516 + Math.pow(curveProg, 1.35) * (95000 - 516));

  const yearLabel = frame < 212 ? "1965" : String(Math.round(1965 + curveProg * 60));
  const badgeIn = prog(frame, 290, 18);

  // Second B-roll crossfade at f=335 (business.mp4)
  const broll2Op = prog(frame, 335, 22);

  // 3 pillars at bottom: commerce (387), éducation (408), tech (430)
  const pillars = [
    { label: "Commerce", icon: Globe, f: 382 },
    { label: "Éducation", icon: GraduationCap, f: 404 },
    { label: "Tech", icon: Cpu, f: 424 },
  ];

  // Smooth exit wipe
  const outOp = interpolate(frame, [452, 467], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // SVG path length ~ 920
  const pathLen = 960;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.slate, opacity: outOp }}>
      {/* Full-bleed graded B-roll 1: city-night.mp4 */}
      <AbsoluteFill
        style={{
          clipPath: `inset(${(1 - curtain) * 100}% 0 0 0)`,
        }}
      >
        <OffthreadVideo
          src={staticFile("broll/city-night.mp4")}
          muted
          trimBefore={Math.round(2 * EDITORIAL_FPS)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${bgScale})`,
            filter: "contrast(1.08) saturate(0.86) brightness(0.72)",
          }}
        />
        {/* Crossfade into business.mp4 on pillars */}
        {frame >= 330 ? (
          <AbsoluteFill style={{ opacity: broll2Op }}>
            <OffthreadVideo
              src={staticFile("broll/business.mp4")}
              muted
              trimBefore={Math.round(1 * EDITORIAL_FPS)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${bgScale})`,
                filter: "contrast(1.06) saturate(0.82) brightness(0.58)",
              }}
            />
          </AbsoluteFill>
        ) : null}

        {/* Editorial dark gradient scrim for crisp legibility */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(14,16,20,0.82) 0%, rgba(14,16,20,0.34) 38%, rgba(14,16,20,0.84) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* Top Country Header with Crisp SVG Flag */}
      <div
        style={{
          position: "absolute",
          top: 86,
          left: 68,
          right: 68,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: prog(frame, 8, 18),
          transform: `translateY(${(1 - prog(frame, 8, 18)) * 20}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <DrapeauSVG code="SG" width={88} radius={10} />
          <div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: "0.14em", color: PALETTE.gold }}>
              01 / 03 • ASIE DU SUD-EST
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.05 }}>
              Singapour
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Financial Times-style Data Sheet Card */}
      <div
        style={{
          position: "absolute",
          top: 390,
          left: 68,
          right: 68,
          borderRadius: 24,
          background: "rgba(244,241,234,0.96)",
          border: `1.5px solid ${PALETTE.paperBorder}`,
          padding: "36px 38px 34px",
          boxShadow: "0 30px 70px rgba(0,0,0,0.42)",
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 48}px)`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, letterSpacing: "0.1em", color: PALETTE.inkMuted }}>
              PIB PAR HABITANT • BANQUE MONDIALE
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 82,
                fontWeight: 900,
                color: PALETTE.ink,
                lineHeight: 1.05,
                marginTop: 8,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {gdpVal.toLocaleString("fr-FR")} $
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div
              style={{
                padding: "8px 16px",
                borderRadius: 10,
                background: PALETTE.ink,
                color: PALETTE.paper,
                fontFamily: FONT_MONO,
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {yearLabel}
            </div>
            <div
              style={{
                marginTop: 12,
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(200,75,36,0.14)",
                color: PALETTE.vermilion,
                fontFamily: FONT_MONO,
                fontSize: 21,
                fontWeight: 800,
                opacity: badgeIn,
                transform: `scale(${0.85 + badgeIn * 0.15})`,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <TrendingUp size={20} /> ×180 en 60 ans
            </div>
          </div>
        </div>

        {/* Animated Exponential Growth SVG Curve */}
        <div style={{ marginTop: 28 }}>
          <svg width="868" height="310" viewBox="0 0 868 310" style={{ display: "block", width: "100%", height: "auto" }}>
            {[60, 140, 220, 278].map((y, i) => (
              <line key={i} x1="0" y1={y} x2="868" y2={y} stroke="#DCD5C7" strokeWidth="1.5" strokeDasharray={i < 3 ? "5 6" : undefined} />
            ))}
            {/* Area gradient */}
            <defs>
              <linearGradient id="sgGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={PALETTE.vermilion} stopOpacity="0.24" />
                <stop offset="100%" stopColor={PALETTE.vermilion} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M 24 272 C 210 268, 360 245, 510 185 C 640 132, 745 86, 842 36 L 842 278 L 24 278 Z"
              fill="url(#sgGrad)"
              opacity={curveProg}
            />
            {/* Main crisp line */}
            <path
              d="M 24 272 C 210 268, 360 245, 510 185 C 640 132, 745 86, 842 36"
              fill="none"
              stroke={PALETTE.vermilion}
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeDasharray={pathLen}
              strokeDashoffset={pathLen * (1 - curveProg)}
            />
            {/* Start node 1965 */}
            <circle cx="24" cy="272" r="9" fill={PALETTE.ink} />
            <text x="24" y="302" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill={PALETTE.inkMuted}>
              1965 (516 $)
            </text>
            {/* End node 2025 */}
            <circle cx="842" cy="36" r="10" fill={PALETTE.vermilion} opacity={curveProg > 0.9 ? 1 : 0} />
            <text
              x="842"
              y="302"
              textAnchor="end"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="700"
              fill={PALETTE.vermilion}
              opacity={curveProg > 0.65 ? 1 : 0}
            >
              2025 (&gt; 90 000 $)
            </text>
          </svg>
        </div>
      </div>

      {/* 3 Pillars sliding in smoothly below the card */}
      <div
        style={{
          position: "absolute",
          top: 1090,
          left: 68,
          right: 68,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 18,
        }}
      >
        {pillars.map(({ label, icon: Icon, f }) => {
          const p = prog(frame, f, 18);
          return (
            <div
              key={label}
              style={{
                padding: "24px 20px",
                borderRadius: 18,
                background: "rgba(18,21,28,0.88)",
                border: "1px solid rgba(255,255,255,0.16)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                opacity: p,
                transform: `translateY(${(1 - p) * 28}px)`,
              }}
            >
              <Icon size={34} color={PALETTE.gold} strokeWidth={2} />
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 25, fontWeight: 700, color: "#FFFFFF" }}>{label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 3 : ESTONIE (25.55s -> 40.40s | 446 frames, local 0..446)
// Split-screen éditorial papier + B-roll coding/server + jauge 99 % + 3 services
// ═══════════════════════════════════════════════════════════════════════════════
export const ActThreeEstonia: React.FC = () => {
  const frame = useCurrentFrame();
  // Local timestamps:
  // 0.17s (f=5): "Deuxième exemple : l'Estonie"
  // 2.80s (f=84): "1,3 million d'habitants"
  // 4.72s (f=142): "99 % des services publics accessibles en ligne 24h/24"
  // 10.10s (f=303): "Impôts" (303), "vote" (324), "création d'entreprise" (342)

  const wipeX = prog(frame, 0, 18);
  const ringProg = interpolate(frame, [138, 224], [0, 0.99], {
    easing: EASE_EDITORIAL,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pctVal = Math.round(ringProg * 100);
  const radius = 86;
  const circ = 2 * Math.PI * radius;

  const services = [
    { label: "Déclaration d'impôts", tag: "3 min", f: 300 },
    { label: "Vote électronique sécurisé", tag: "i-Voting", f: 324 },
    { label: "Création d'entreprise", tag: "< 1 heure", f: 344 },
  ];

  const broll2Op = prog(frame, 295, 18);
  const outOp = interpolate(frame, [432, 446], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        clipPath: `inset(0 ${(1 - wipeX) * 100}% 0 0)`,
        opacity: outOp,
      }}
    >
      <EditorialPaperBg />

      {/* Top Country Header with SVG Estonia Flag */}
      <div
        style={{
          position: "absolute",
          top: 86,
          left: 68,
          right: 68,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1.5px solid ${PALETTE.paperBorder}`,
          paddingBottom: 22,
          opacity: prog(frame, 8, 16),
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <DrapeauSVG code="EE" width={88} radius={10} />
          <div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, letterSpacing: "0.14em", color: PALETTE.vermilion }}>
              02 / 03 • EUROPE DU NORD
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 62, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.05 }}>
              Estonie
            </div>
          </div>
        </div>
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 12,
            background: PALETTE.paperCard,
            border: `1.5px solid ${PALETTE.paperBorder}`,
            textAlign: "right",
            opacity: prog(frame, 76, 16),
          }}
        >
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color: PALETTE.ink }}>1,3 M</div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: PALETTE.inkMuted }}>HABITANTS</div>
        </div>
      </div>

      {/* Upper Architectural B-roll Window: coding.mp4 -> server.mp4 */}
      <div
        style={{
          position: "absolute",
          top: 256,
          left: 68,
          right: 68,
          opacity: prog(frame, 14, 20),
          transform: `translateY(${(1 - prog(frame, 14, 20)) * 26}px)`,
        }}
      >
        <div style={{ position: "relative" }}>
          <BrollWindow
            src="broll/coding.mp4"
            trimS={0.5}
            height={480}
            radius={22}
            caption="INFRASTRUCTURE X-ROAD • E-ESTONIA"
            darkScrim={0.18}
            durationFrames={446}
          />
          {frame >= 290 ? (
            <div style={{ position: "absolute", inset: 0, opacity: broll2Op }}>
              <BrollWindow
                src="broll/server.mp4"
                trimS={0.5}
                height={480}
                radius={22}
                caption="SERVICES PUBLICS DÉCENTRALISÉS • 24H/24"
                darkScrim={0.2}
                durationFrames={160}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* 99% Radial Gauge Card */}
      <div
        style={{
          position: "absolute",
          top: 774,
          left: 68,
          right: 68,
          padding: "32px 36px",
          borderRadius: 22,
          background: PALETTE.paperCard,
          border: `1.5px solid ${PALETTE.paperBorder}`,
          boxShadow: "0 14px 36px rgba(18,19,22,0.06)",
          display: "flex",
          alignItems: "center",
          gap: 36,
          opacity: prog(frame, 128, 18),
          transform: `translateY(${(1 - prog(frame, 128, 18)) * 30}px)`,
        }}
      >
        <div style={{ position: "relative", width: 204, height: 204, flexShrink: 0 }}>
          <svg width="204" height="204" viewBox="0 0 204 204" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="102" cy="102" r={radius} fill="none" stroke="#EAE4D8" strokeWidth="16" />
            <circle
              cx="102"
              cy="102"
              r={radius}
              fill="none"
              stroke={PALETTE.vermilion}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - ringProg)}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT_SERIF,
              fontSize: 58,
              fontWeight: 900,
              color: PALETTE.ink,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {pctVal}%
          </div>
        </div>
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.1em", color: PALETTE.vermilion }}>
            ÉTAT 100 % NUMÉRIQUE
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.12, marginTop: 8 }}>
            Des services publics accessibles en ligne, 24h/24.
          </div>
        </div>
      </div>

      {/* 3 Synced Service Rows */}
      <div
        style={{
          position: "absolute",
          top: 1084,
          left: 68,
          right: 68,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {services.map((s) => {
          const p = prog(frame, s.f, 16);
          return (
            <div
              key={s.label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "22px 28px",
                borderRadius: 16,
                background: PALETTE.paperCard,
                border: `1.5px solid ${PALETTE.paperBorder}`,
                opacity: p,
                transform: `translateX(${(1 - p) * -32}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 10,
                    background: PALETTE.ink,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Check size={24} color={PALETTE.paper} strokeWidth={3} />
                </div>
                <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700, color: PALETTE.ink }}>
                  {s.label}
                </span>
              </div>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 700,
                  color: PALETTE.vermilion,
                  padding: "6px 14px",
                  borderRadius: 8,
                  background: "rgba(200,75,36,0.10)",
                }}
              >
                {s.tag}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 4 : RWANDA (40.40s -> 52.40s | 360 frames, local 0..360)
// Studio documentaire ardoise + smartphone.mp4 B-roll + trajectoire drone + temps
// ═══════════════════════════════════════════════════════════════════════════════
export const ActFourRwanda: React.FC = () => {
  const frame = useCurrentFrame();
  // Local timestamps:
  // 0.18s (f=5): "Troisième exemple : le Rwanda"
  // 3.06s (f=92): "Avec Kigali comme hub technologique"
  // 6.95s (f=208): "drones médicaux au monde"
  // 8.28s (f=248): "livrant du sang et des vaccins en quelques minutes au lieu de plusieurs heures"

  const inOp = prog(frame, 0, 16);
  const droneProg = interpolate(frame, [160, 275], [0, 1], {
    easing: EASE_EDITORIAL,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Comparison bars
  const compIn = prog(frame, 240, 18);
  const roadBar = prog(frame, 250, 24);
  const droneBar = prog(frame, 266, 22);

  const outOp = interpolate(frame, [346, 360], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Drone marker position along quadratic curve M 90 130 Q 420 12 750 116
  const t = droneProg;
  const dx = (1 - t) * (1 - t) * 90 + 2 * (1 - t) * t * 420 + t * t * 750;
  const dy = (1 - t) * (1 - t) * 130 + 2 * (1 - t) * t * 12 + t * t * 116;

  return (
    <AbsoluteFill style={{ opacity: inOp * outOp }}>
      <EditorialPaperBg dark />

      {/* Top Country Header with SVG Rwanda Flag */}
      <div
        style={{
          position: "absolute",
          top: 86,
          left: 68,
          right: 68,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${PALETTE.slateBorder}`,
          paddingBottom: 22,
          opacity: prog(frame, 6, 16),
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <DrapeauSVG code="RW" width={88} radius={10} />
          <div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, letterSpacing: "0.14em", color: PALETTE.gold }}>
              03 / 03 • AFRIQUE DE L'EST
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.05 }}>
              Rwanda
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#A1A1AA", fontFamily: FONT_MONO, fontSize: 18 }}>
          <Compass size={22} color={PALETTE.gold} /> KIGALI
        </div>
      </div>

      {/* Crisp B-roll Window: smartphone.mp4 */}
      <div
        style={{
          position: "absolute",
          top: 256,
          left: 68,
          right: 68,
          opacity: prog(frame, 18, 18),
          transform: `translateY(${(1 - prog(frame, 18, 18)) * 28}px)`,
        }}
      >
        <BrollWindow
          src="broll/smartphone.mp4"
          trimS={1.5}
          height={500}
          radius={22}
          caption="KIGALI INNOVATION CITY • 01°56'S 30°03'E"
          darkScrim={0.22}
          durationFrames={360}
        />
      </div>

      {/* Autonomous Medical Drone Trajectory Card */}
      <div
        style={{
          position: "absolute",
          top: 794,
          left: 68,
          right: 68,
          padding: "30px 34px",
          borderRadius: 22,
          background: PALETTE.slateCard,
          border: `1px solid ${PALETTE.slateBorder}`,
          opacity: prog(frame, 138, 18),
          transform: `translateY(${(1 - prog(frame, 138, 18)) * 24}px)`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, letterSpacing: "0.1em", color: PALETTE.gold }}>
            1ER RÉSEAU NATIONAL DE DRONES MÉDICAUX
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: "#A1A1AA" }}>ZIPLINE • SANG &amp; VACCINS</div>
        </div>

        <svg width="840" height="170" viewBox="0 0 840 170" style={{ display: "block", width: "100%", height: "auto" }}>
          <path d="M 90 130 Q 420 12 750 116" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="3" strokeDasharray="8 8" />
          <path
            d="M 90 130 Q 420 12 750 116"
            fill="none"
            stroke={PALETTE.gold}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="720"
            strokeDashoffset={720 * (1 - droneProg)}
          />
          <circle cx="90" cy="130" r="10" fill="#FFFFFF" />
          <text x="90" y="160" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="18" fill="#D4D4D8">
            BASE KIGALI
          </text>
          <circle cx="750" cy="116" r="10" fill={PALETTE.emerald} />
          <text x="750" y="150" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="18" fill={PALETTE.emerald}>
            CLINIQUE RURALE
          </text>
          {/* Moving Drone Beacon */}
          <g transform={`translate(${dx}, ${dy})`}>
            <circle r="18" fill="rgba(201,154,59,0.25)" />
            <circle r="8" fill={PALETTE.gold} />
          </g>
        </svg>
      </div>

      {/* Time Compression Comparison: Hours -> Minutes */}
      <div
        style={{
          position: "absolute",
          top: 1084,
          left: 68,
          right: 68,
          padding: "32px 34px",
          borderRadius: 22,
          background: PALETTE.slateCard,
          border: `1px solid ${PALETTE.slateBorder}`,
          opacity: compIn,
          transform: `translateY(${(1 - compIn) * 28}px)`,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, letterSpacing: "0.1em", color: "#A1A1AA", marginBottom: 22 }}>
          TEMPS DE LIVRAISON MÉDICALE
        </div>

        {/* Route */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: "#A1A1AA" }}>Par la route</span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 25, fontWeight: 700, color: "#A1A1AA" }}>3 à 4 heures</span>
          </div>
          <div style={{ height: 18, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <div style={{ width: `${roadBar * 100}%`, height: "100%", borderRadius: 99, background: "#52525B" }} />
          </div>
        </div>

        {/* Drone */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: "#FFFFFF" }}>
              <Plane size={24} color={PALETTE.emerald} /> Par drone autonome
            </span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 800, color: PALETTE.emerald }}>~15 minutes</span>
          </div>
          <div style={{ height: 18, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <div style={{ width: `${droneBar * 18}%`, height: "100%", borderRadius: 99, background: PALETTE.emerald }} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 5 : LA LEÇON FINALE (52.40s -> 64.50s | 363 frames, local 0..363)
// Fond papier albâtre pur, 3 drapeaux alignés + manifeste typographique calme
// ═══════════════════════════════════════════════════════════════════════════════
export const ActFiveEditorialFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Local timestamps:
  // 0.20s (f=6): "Trois continents."
  // 1.82s (f=55): "Zéro ressource miracle."
  // 4.02s (f=121): "La richesse d'un pays ne dépend plus de son sous-sol,"
  // 6.69s (f=201): "mais de la vitesse à laquelle il forme ses talents et construit ses outils numériques."

  const inOp = prog(frame, 0, 18);
  const lineW = prog(frame, 20, 28);
  const highlight1 = prog(frame, 232, 20);
  const highlight2 = prog(frame, 276, 22);

  const flags = [
    { code: "SG", label: "ASIE", delay: 6 },
    { code: "EE", label: "EUROPE", delay: 16 },
    { code: "RW", label: "AFRIQUE", delay: 26 },
  ];

  return (
    <AbsoluteFill style={{ opacity: inOp }}>
      <EditorialPaperBg />

      {/* Top Editorial Line */}
      <div
        style={{
          position: "absolute",
          top: 86,
          left: 72,
          right: 72,
          display: "flex",
          justifyContent: "space-between",
          borderBottom: `1.5px solid ${PALETTE.paperBorder}`,
          paddingBottom: 18,
        }}
      >
        <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: "0.14em", color: PALETTE.inkMuted }}>
          CONCLUSION
        </span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: PALETTE.vermilion }}>
          3 CONTINENTS
        </span>
      </div>

      {/* 3 SVG Flags Triad */}
      <div
        style={{
          position: "absolute",
          top: 280,
          left: 72,
          right: 72,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {flags.map((f) => {
          const sp = spring({ frame: Math.max(0, frame - f.delay), fps, config: { damping: 18, stiffness: 120 } });
          return (
            <div
              key={f.code}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
                padding: "24px 36px",
                borderRadius: 20,
                background: PALETTE.paperCard,
                border: `1.5px solid ${PALETTE.paperBorder}`,
                boxShadow: "0 12px 30px rgba(18,19,22,0.06)",
                opacity: sp,
                transform: `translateY(${(1 - sp) * 32}px)`,
              }}
            >
              <DrapeauSVG code={f.code} width={104} radius={10} />
              <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: "0.1em", color: PALETTE.inkMuted }}>
                {f.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Connecting editorial hairline */}
      <div
        style={{
          position: "absolute",
          top: 525,
          left: 72,
          width: `${lineW * 936}px`,
          height: 2,
          background: PALETTE.ink,
          opacity: 0.16,
        }}
      />

      {/* Manifesto Typography */}
      <div
        style={{
          position: "absolute",
          top: 585,
          left: 72,
          right: 72,
        }}
      >
        <MaskedReveal delay={50} dur={18}>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: PALETTE.vermilion,
              marginBottom: 34,
            }}
          >
            ZÉRO RESSOURCE MIRACLE
          </div>
        </MaskedReveal>

        <MaskedReveal delay={116} dur={20}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.18 }}>
            La richesse d'un pays ne dépend plus de son sous-sol,
          </div>
        </MaskedReveal>

        <div style={{ height: 34 }} />

        <MaskedReveal delay={196} dur={22}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 62, fontWeight: 700, fontStyle: "italic", color: PALETTE.inkMuted, lineHeight: 1.24 }}>
            mais de la vitesse à laquelle il{" "}
            <span
              style={{
                color: PALETTE.ink,
                fontStyle: "normal",
                fontWeight: 900,
                backgroundImage: `linear-gradient(90deg, rgba(200,75,36,0.22) ${highlight1 * 100}%, transparent ${highlight1 * 100}%)`,
                padding: "0 8px",
                borderRadius: 6,
              }}
            >
              forme ses talents
            </span>{" "}
            et construit ses{" "}
            <span
              style={{
                color: PALETTE.ink,
                fontStyle: "normal",
                fontWeight: 900,
                backgroundImage: `linear-gradient(90deg, rgba(201,154,59,0.28) ${highlight2 * 100}%, transparent ${highlight2 * 100}%)`,
                padding: "0 8px",
                borderRadius: 6,
              }}
            >
              outils numériques.
            </span>
          </div>
        </MaskedReveal>
      </div>
    </AbsoluteFill>
  );
};
