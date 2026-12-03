import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Eye, FileText, Layers, Mic, Sparkles, TrendingUp, Zap } from "lucide-react";
import {
  EASE_LIQUID,
  EASE_SNAP,
  FONT_DISPLAY,
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  GlassCursor,
  LCOLOR,
  LIQUID_FPS,
  LiquidGlassPanel,
  pLin,
  SunlitStudioBg,
} from "./LiquidPrimitives";

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 1 : ACCROCHE 3 SECONDES + FERMETURE PAGE 3D (0.00s -> 9.45s | 567 frames)
// Exact DNA Vidéo 2 (Lowup) : studio lumineux, chrono verre 00:03->00:01,
// fenêtre navigateur 3D qui scrolle puis le curseur en verre ferme la page !
// ═══════════════════════════════════════════════════════════════════════════════
export const Act1ThreeSeconds: React.FC = () => {
  const frame = useCurrentFrame();
  // Timings clés (60fps):
  // 0..175 (0..2.9s): Chrono 00:03 -> 00:02 -> 00:01 au centre + fenêtre derrière
  // 178 (2.97s): "Pas une de plus." -> chrono disparaît, fenêtre 3D s'incline, titre "PAS UNE DE PLUS."
  // 378 (6.30s): "scrolle" -> contenu du navigateur scrolle vite vers le haut
  // 420 (7.00s): "ferme la page" -> curseur glisse sur le point rouge et clique -> fenêtre se referme !

  const countSec = frame < 60 ? "00:03" : frame < 120 ? "00:02" : "00:01";
  const ringProg = interpolate(frame, [0, 172], [1, 0.04], { extrapolateRight: "clamp" });
  const timerOut = pLin(frame, 168, 22, EASE_SNAP);

  // 3D tilted browser camera choreography
  const winTiltY = interpolate(pLin(frame, 174, 48), [0, 1], [0, -14]);
  const winTiltX = interpolate(pLin(frame, 174, 48), [0, 1], [0, 7]);
  const winScale = interpolate(pLin(frame, 174, 48), [0, 1], [0.88, 1.04]);

  // Page scroll inside browser on "scrolle" (f=360..418)
  const pageScroll = interpolate(pLin(frame, 358, 56), [0, 1], [0, -290]);

  // Cursor trajectory: enters at f=310, hovers scroll at f=365, glides to red close dot at f=422, CLICKS at f=432!
  const curIn = pLin(frame, 305, 24);
  const toClose = pLin(frame, 395, 34, EASE_LIQUID);
  const curX = interpolate(toClose, [0, 1], [620, 198]);
  const curY = interpolate(toClose, [0, 1], [1040, 622]);
  const clickP = pLin(frame, 428, 24);

  // Browser closes smoothly right after click (f=440..480)
  const closeP = pLin(frame, 440, 34, EASE_SNAP);
  const outOp = interpolate(frame, [542, 567], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Dynamic kinetic words synced to speech:
  // "PAS UNE DE PLUS." (178..330), "IL SCROLLE." (368..418), "IL FERME LA PAGE." (420..505)
  const showPasPlus = frame >= 174 && frame < 348;
  const showScroll = frame >= 362 && frame < 420;
  const showFerme = frame >= 420 && frame < 525;

  const r = 164;
  const circ = 2 * Math.PI * r;

  return (
    <AbsoluteFill style={{ opacity: outOp }}>
      <SunlitStudioBg />

      {/* 3D Perspective Browser Mockup */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          perspective: "1300px",
        }}
      >
        <div
          style={{
            width: 840,
            height: 680,
            borderRadius: 28,
            background: "#FFFFFF",
            border: "1.5px solid rgba(22,22,26,0.09)",
            boxShadow: "0 40px 90px rgba(24,24,42,0.14)",
            overflow: "hidden",
            transform: `scale(${winScale * (1 - closeP * 0.25)}) rotateY(${winTiltY}deg) rotateX(${winTiltX}deg) translateY(${closeP * 120}px)`,
            opacity: 1 - closeP,
            filter: timerOut < 0.8 ? `blur(${(1 - timerOut) * 6}px)` : undefined,
          }}
        >
          {/* macOS Window Chrome */}
          <div
            style={{
              height: 58,
              padding: "0 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid #ECEAE4",
              background: "#FAF9F6",
            }}
          >
            <div style={{ display: "flex", gap: 11 }}>
              <div
                style={{
                  width: 17,
                  height: 17,
                  borderRadius: "50%",
                  background: "#FF5F56",
                  transform: `scale(${clickP > 0 && clickP < 0.7 ? 1.35 : 1})`,
                  boxShadow: clickP > 0 && clickP < 0.7 ? "0 0 14px rgba(255,95,86,0.8)" : "none",
                }}
              />
              <div style={{ width: 17, height: 17, borderRadius: "50%", background: "#FFBD2E" }} />
              <div style={{ width: 17, height: 17, borderRadius: "50%", background: "#27C93F" }} />
            </div>
            <div
              style={{
                width: 300,
                height: 26,
                borderRadius: 8,
                background: "#EFECE6",
              }}
            />
            <div style={{ width: 64 }} />
          </div>

          {/* Clean geometric page content inside browser that scrolls */}
          <div style={{ padding: 44, transform: `translateY(${pageScroll}px)` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40 }}>
              <div style={{ width: 120, height: 18, borderRadius: 9, background: "#16161A" }} />
              <div style={{ width: 110, height: 34, borderRadius: 99, background: LCOLOR.blue }} />
            </div>
            <div style={{ width: "76%", height: 28, borderRadius: 10, background: "#D8D4CC", marginBottom: 18 }} />
            <div style={{ width: "52%", height: 22, borderRadius: 10, background: "#E8E4DC", marginBottom: 42 }} />
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24 }}>
              <div
                style={{
                  height: 240,
                  borderRadius: 20,
                  background: "linear-gradient(135deg, #2B5BFF 0%, #6366F1 100%)",
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div
                  style={{
                    flex: 1,
                    borderRadius: 20,
                    background: "linear-gradient(135deg, #E14DF0 0%, #A855F7 100%)",
                  }}
                />
                <div
                  style={{
                    flex: 1,
                    borderRadius: 20,
                    background: "linear-gradient(135deg, #F97352 0%, #FB923C 100%)",
                  }}
                />
              </div>
            </div>
            <div style={{ marginTop: 32, height: 180, borderRadius: 20, background: "#F3F1EC" }} />
          </div>
        </div>
      </AbsoluteFill>

      {/* Frosted Liquid Glass 3-Second Countdown Ring (f=0..186) */}
      {timerOut < 0.99 ? (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: 1 - timerOut,
            transform: `scale(${1 + timerOut * 0.22})`,
          }}
        >
          <div
            style={{
              width: 390,
              height: 390,
              borderRadius: "50%",
              background: "rgba(22,22,26,0.58)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: "1.5px solid rgba(255,255,255,0.35)",
              boxShadow: "0 30px 70px rgba(0,0,0,0.28)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <svg width="390" height="390" viewBox="0 0 390 390" style={{ position: "absolute", transform: "rotate(-90deg)" }}>
              <defs>
                <linearGradient id="timerGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={LCOLOR.coral} />
                  <stop offset="100%" stopColor={LCOLOR.magenta} />
                </linearGradient>
              </defs>
              <circle cx="195" cy="195" r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="8" />
              <circle
                cx="195"
                cy="195"
                r={r}
                fill="none"
                stroke="url(#timerGrad)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - ringProg)}
              />
            </svg>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 72,
                  fontWeight: 700,
                  color: "#FFFFFF",
                  letterSpacing: "0.02em",
                }}
              >
                {countSec}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  fontWeight: 600,
                  color: "rgba(255,255,255,0.75)",
                  marginTop: 6,
                }}
              >
                pour convaincre
              </div>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Clean Kinetic Typography Beats Floating cleanly in Upper Studio */}
      {showPasPlus ? (
        <div
          style={{
            position: "absolute",
            top: 230,
            left: 72,
            right: 72,
            textAlign: "center",
            opacity: pLin(frame, 176, 18),
            transform: `translateY(${(1 - pLin(frame, 176, 18)) * 34}px)`,
          }}
        >
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 82, fontWeight: 900, fontStyle: "italic", color: LCOLOR.ink, letterSpacing: "-0.03em", lineHeight: 1.02 }}>
            PAS UNE
            <br />
            DE <span style={{ color: LCOLOR.blue }}>PLUS.</span>
          </div>
        </div>
      ) : null}

      {showScroll ? (
        <div
          style={{
            position: "absolute",
            top: 245,
            left: 72,
            right: 72,
            textAlign: "center",
            opacity: pLin(frame, 362, 14),
            transform: `translateY(${(1 - pLin(frame, 362, 14)) * 28}px)`,
          }}
        >
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 80, fontWeight: 900, fontStyle: "italic", color: LCOLOR.ink }}>
            IL SCROLLE.
          </div>
        </div>
      ) : null}

      {showFerme ? (
        <div
          style={{
            position: "absolute",
            top: 235,
            left: 72,
            right: 72,
            textAlign: "center",
            opacity: pLin(frame, 420, 16),
            transform: `translateY(${(1 - pLin(frame, 420, 16)) * 28}px)`,
          }}
        >
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 74, fontWeight: 900, fontStyle: "italic", color: LCOLOR.ink, lineHeight: 1.06 }}>
            IL FERME
            <br />
            <span style={{ color: LCOLOR.coral }}>LA PAGE.</span>
          </div>
        </div>
      ) : null}

      {/* Transparent 3D Glass Cursor closing the browser */}
      <GlassCursor x={curX} y={curY} opacity={curIn * (1 - closeP)} clickProgress={clickP} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 2 : APPLE LIQUID GLASS 3D MORPH (9.35s -> 15.75s | 384 frames, local 0..384)
// Exact DNA Vidéo 1 (m2-res_640p) : fond crépuscule flouté + pilule Liquid Glass
// cliquée par le curseur -> morph fluide en panneau verre 3D -> clic module ->
// icône jaillit vers la caméra et ouvre l'écran suivant !
// ═══════════════════════════════════════════════════════════════════════════════
export const Act2LiquidGlassMorph: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timings locaux (60fps):
  // 0..24: fondu fluide sur décor nocturne flouté
  // 18..72: curseur glisse sur la pilule Liquid Glass "Votre vidéo" et CLIQUE à f=72!
  // 82..135: la pilule MORPHE en grand panneau 3D Liquid Glass avec 4 lignes!
  // 155..238: le panneau s'incline en 3D (rotateY/rotateX) tandis que le curseur glisse sur "Motion 60fps" et CLIQUE à f=244!
  // 254..310: l'icône Motion 60fps jaillit en avant + la caméra zoome à travers pour ouvrir Acte 3!

  const inOp = pLin(frame, 0, 22);
  const morphP = spring({ frame: Math.max(0, frame - 80), fps, config: { damping: 18, stiffness: 110 } });
  const tiltP = pLin(frame, 145, 75, EASE_LIQUID);
  const popIconP = spring({ frame: Math.max(0, frame - 248), fps, config: { damping: 16, stiffness: 140 } });
  const zoomOutP = pLin(frame, 336, 46, EASE_SNAP);

  // Morphing dimensions of the Liquid Glass container (Pill -> Full 3D Glass Card)
  const cardW = interpolate(morphP, [0, 1], [540, 860]);
  const cardH = interpolate(morphP, [0, 1], [140, 740]);
  const cardRad = interpolate(morphP, [0, 1], [72, 42]);

  // 3D dynamic perspective rotation like Video 1
  const rotY = interpolate(tiltP, [0, 1], [0, 14]);
  const rotX = interpolate(tiltP, [0, 1], [0, 8]);
  const camZoom = interpolate(tiltP, [0, 1], [1, 1.12]) * interpolate(zoomOutP, [0, 1], [1, 2.5]);

  // Cursor path: enters -> clicks pill (f=70) -> moves to row #3 "Motion 60fps" -> clicks (f=244)
  const c1 = pLin(frame, 16, 46, EASE_LIQUID);
  const c2 = pLin(frame, 155, 76, EASE_LIQUID);
  const curX = frame < 155 ? interpolate(c1, [0, 1], [860, 610]) : interpolate(c2, [0, 1], [610, 310]);
  const curY = frame < 155 ? interpolate(c1, [0, 1], [1340, 995]) : interpolate(c2, [0, 1], [995, 1065]);
  const click1 = pLin(frame, 66, 22);
  const click2 = pLin(frame, 238, 22);

  const rows = [
    { icon: FileText, name: "Script", desc: "Structure claire & percutante", meta: "01" },
    { icon: Mic, name: "Voix off", desc: "Rythme naturel & fluide", meta: "02" },
    { icon: Sparkles, name: "Motion 60fps", desc: "Transitions & verre 3D", meta: "03", active: true },
    { icon: Layers, name: "Sound design", desc: "Effets tactiles synchronisés", meta: "04" },
  ];

  const blurExit = interpolate(zoomOutP, [0, 0.55, 1], [0, 12, 22]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#080C17",
        opacity: inOp * (1 - interpolate(zoomOutP, [0.7, 1], [0, 1], { extrapolateLeft: "clamp" })),
        filter: blurExit > 0.4 ? `blur(${blurExit.toFixed(1)}px)` : undefined,
      }}
    >
      {/* Serene blurred dusk landscape B-roll backdrop (exact Video 1 mood) */}
      <AbsoluteFill style={{ transform: `scale(${1.12 + tiltP * 0.08})` }}>
        <OffthreadVideo
          src={staticFile("broll/city-night.mp4")}
          muted
          trimBefore={45}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(14px) brightness(0.52) saturate(1.15) contrast(1.1)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 50% 42%, rgba(56,120,210,0.22) 0%, rgba(8,12,24,0.78) 80%)",
          }}
        />
      </AbsoluteFill>

      {/* Subtle floating headline above the glass UI */}
      <div
        style={{
          position: "absolute",
          top: 205,
          left: 72,
          right: 72,
          textAlign: "center",
          opacity: pLin(frame, 10, 24) * (1 - popIconP * 0.6),
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: "0.22em", color: "rgba(255,255,255,0.62)", marginBottom: 12 }}>
          FLUIDE &amp; VISUEL
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.12 }}>
          Chaque écran s'enchaîne avec <span style={{ fontStyle: "italic", color: "#93C5FD" }}>clarté.</span>
        </div>
      </div>

      {/* 3D Liquid Glass Morphing Container */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          perspective: "1300px",
          transform: "translateY(40px)",
        }}
      >
        <div
          style={{
            transform: `scale(${camZoom}) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <LiquidGlassPanel
            style={{
              width: cardW,
              height: cardH,
              borderRadius: cardRad,
              overflow: "hidden",
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: morphP < 0.35 ? "center" : "flex-start",
              padding: morphP < 0.35 ? "0 44px" : "40px 36px",
            }}
          >
            {/* State 1: Initial Pill Label ("Votre message") */}
            {morphP < 0.45 ? (
              <div
                style={{
                  textAlign: "center",
                  fontFamily: FONT_SANS,
                  fontSize: 40,
                  fontWeight: 600,
                  color: "#FFFFFF",
                  letterSpacing: "-0.01em",
                  opacity: 1 - morphP * 2.2,
                }}
              >
                Votre <span style={{ fontWeight: 800 }}>message</span>
              </div>
            ) : (
              /* State 2: Expanded Liquid Glass Panel with 4 sleek rows */
              <div style={{ opacity: Math.min(1, (morphP - 0.35) * 1.6) }}>
                <div style={{ textAlign: "center", marginBottom: 30 }}>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 40, fontWeight: 700, color: "#FFFFFF" }}>Studio</div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: "rgba(255,255,255,0.62)", marginTop: 4 }}>
                    Expérience visuelle interactive
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {rows.map((row, idx) => {
                    const Icon = row.icon;
                    const isHighlighted = row.active && frame >= 225;
                    const rowIn = pLin(frame, 98 + idx * 10, 20);
                    return (
                      <div
                        key={row.name}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "20px 24px",
                          borderRadius: 20,
                          background: isHighlighted
                            ? "rgba(255,255,255,0.24)"
                            : "rgba(255,255,255,0.08)",
                          border: isHighlighted
                            ? "1.5px solid rgba(255,255,255,0.68)"
                            : "1px solid rgba(255,255,255,0.18)",
                          opacity: rowIn,
                          transform: `translateY(${(1 - rowIn) * 20}px) scale(${isHighlighted ? 1.03 : 1})`,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                          <div
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: 15,
                              background: isHighlighted
                                ? "linear-gradient(135deg, #2B5BFF, #A855F7)"
                                : "rgba(255,255,255,0.14)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Icon size={28} color="#FFFFFF" strokeWidth={2.2} />
                          </div>
                          <div>
                            <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: "#FFFFFF" }}>
                              {row.name}
                            </div>
                            <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: "rgba(255,255,255,0.68)", marginTop: 2 }}>
                              {row.desc}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: "rgba(255,255,255,0.75)" }}>
                          {row.meta}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </LiquidGlassPanel>
        </div>

        {/* Pop-out Floating Liquid Icon Orb (exact Video 1 Spotify pop-out moment!) */}
        {frame >= 246 ? (
          <div
            style={{
              position: "absolute",
              width: 170,
              height: 170,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #2B5BFF 0%, #9333EA 60%, #E14DF0 100%)",
              border: "3px solid rgba(255,255,255,0.85)",
              boxShadow: "0 30px 90px rgba(43,91,255,0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${popIconP * (1 + zoomOutP * 6)})`,
              opacity: popIconP,
            }}
          >
            <Sparkles size={76} color="#FFFFFF" strokeWidth={2} />
          </div>
        ) : null}
      </AbsoluteFill>

      {/* Glass Cursor clicking pill -> clicking Motion 60fps */}
      <GlassCursor
        x={curX}
        y={curY}
        opacity={pLin(frame, 14, 16) * (1 - popIconP)}
        clickProgress={frame < 140 ? click1 : click2}
        darkBg
      />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 3 : CARTES KPI & COURBE EN VERRE (15.65s -> 20.65s | 300 frames)
// Exact DNA Vidéo 2 (Lowup "Outil de vente") : fond lumineux + ombres feuillage,
// carte Engagement 8.425K + courbe animée bleu->violet + tooltip pic flottant !
// ═══════════════════════════════════════════════════════════════════════════════
export const Act3KpiCards: React.FC = () => {
  const frame = useCurrentFrame();

  const inP = pLin(frame, 0, 24);
  const outP = pLin(frame, 274, 26, EASE_SNAP);

  // KPI rolling counter 0 -> 8.425K ("Vos chiffres prennent vie")
  const kpiVal = interpolate(pLin(frame, 18, 95), [0, 1], [1.2, 8.425]);
  // Spline curve draws live
  const curveP = pLin(frame, 55, 115, EASE_LIQUID);
  const tooltipIn = pLin(frame, 130, 26);

  // Gentle 3D parallax sway
  const driftX = Math.sin(frame / 45) * 10;
  const driftY = Math.cos(frame / 55) * 8;

  const bars = [0.28, 0.42, 0.36, 0.54, 0.68, 0.62, 0.96];

  return (
    <AbsoluteFill
      style={{
        opacity: inP * (1 - outP),
        transform: `scale(${0.94 + inP * 0.06}) translateX(${-outP * 160}px)`,
      }}
    >
      <SunlitStudioBg />

      {/* Top Floating Glass KPI Card ("Engagement hebdomadaire 8.425K") */}
      <div
        style={{
          position: "absolute",
          top: 215,
          left: 110,
          right: 110,
          transform: `translate(${driftX}px, ${(1 - inP) * 50 + driftY}px) rotate(-1.5deg)`,
        }}
      >
        <LiquidGlassPanel light style={{ borderRadius: 28, padding: "32px 36px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 600, color: LCOLOR.inkSoft }}>
                Engagement hebdomadaire
              </div>
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 72,
                  fontWeight: 800,
                  color: LCOLOR.ink,
                  marginTop: 6,
                  fontVariantNumeric: "tabular-nums",
                  letterSpacing: "-0.03em",
                }}
              >
                {kpiVal.toFixed(3)}K
              </div>
            </div>
            <div
              style={{
                padding: "10px 18px",
                borderRadius: 99,
                background: "rgba(43,91,255,0.10)",
                color: LCOLOR.blue,
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <TrendingUp size={22} /> +340%
            </div>
          </div>

          {/* Animated minimalist gradient bar pills */}
          <div style={{ marginTop: 26, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 14, alignItems: "end", height: 118 }}>
            {bars.map((h, i) => {
              const bp = pLin(frame, 20 + i * 7, 26);
              const isLast = i === bars.length - 1;
              return (
                <div
                  key={i}
                  style={{
                    height: `${Math.max(18, h * bp * 112)}px`,
                    borderRadius: 14,
                    background: isLast
                      ? "linear-gradient(180deg, #2B5BFF 0%, #9333EA 100%)"
                      : "rgba(22,22,26,0.08)",
                  }}
                />
              );
            })}
          </div>
        </LiquidGlassPanel>
      </div>

      {/* Center Frosted Glass Pill Banner ("OUTIL DE CROISSANCE") */}
      <div
        style={{
          position: "absolute",
          top: 790,
          left: 72,
          right: 72,
          display: "flex",
          justifyContent: "center",
          zIndex: 20,
        }}
      >
        <LiquidGlassPanel
          light
          style={{
            padding: "26px 56px",
            borderRadius: 999,
            transform: `scale(${0.92 + pLin(frame, 14, 24) * 0.08})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 56,
              fontWeight: 900,
              fontStyle: "italic",
              color: LCOLOR.ink,
              letterSpacing: "-0.02em",
              textAlign: "center",
              lineHeight: 1.05,
            }}
          >
            OUTIL DE
            <br />
            <span style={{ color: LCOLOR.blue }}>CROISSANCE</span>
          </div>
        </LiquidGlassPanel>
      </div>

      {/* Bottom Floating Glass Curve Card ("Évolution des vues") */}
      <div
        style={{
          position: "absolute",
          top: 1090,
          left: 84,
          right: 84,
          transform: `translate(${-driftX * 0.8}px, ${(1 - pLin(frame, 26, 26)) * 60 - driftY * 0.6}px) rotate(1.2deg)`,
        }}
      >
        <LiquidGlassPanel light style={{ borderRadius: 30, padding: "34px 36px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LCOLOR.ink }}>
              Évolution des vues
            </span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 19, color: LCOLOR.inkSoft }}>30 JOURS</span>
          </div>

          <div style={{ position: "relative" }}>
            <svg width="840" height="300" viewBox="0 0 840 300" style={{ width: "100%", height: "auto", display: "block" }}>
              <defs>
                <linearGradient id="lowupLine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#60A5FA" />
                  <stop offset="55%" stopColor="#2B5BFF" />
                  <stop offset="100%" stopColor="#9333EA" />
                </linearGradient>
                <linearGradient id="lowupArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[60, 140, 220, 280].map((y) => (
                <line key={y} x1="0" y1={y} x2="840" y2={y} stroke="rgba(22,22,26,0.07)" strokeWidth="1.5" />
              ))}
              <path
                d="M 20 250 C 140 245, 220 205, 310 190 C 410 174, 480 115, 580 128 C 680 140, 740 58, 820 42 L 820 280 L 20 280 Z"
                fill="url(#lowupArea)"
                opacity={curveP}
              />
              <path
                d="M 20 250 C 140 245, 220 205, 310 190 C 410 174, 480 115, 580 128 C 680 140, 740 58, 820 42"
                fill="none"
                stroke="url(#lowupLine)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="1000"
                strokeDashoffset={1000 * (1 - curveP)}
              />
              <circle cx="820" cy="42" r="11" fill={LCOLOR.violet} opacity={curveP > 0.9 ? 1 : 0} />
              <circle cx="820" cy="42" r="22" fill="rgba(147,51,234,0.22)" opacity={curveP > 0.9 ? 1 : 0} />
            </svg>

            {/* Floating Violet Peak Tooltip Pill */}
            <div
              style={{
                position: "absolute",
                right: 36,
                top: 12,
                padding: "12px 20px",
                borderRadius: 14,
                background: "linear-gradient(135deg, #2B5BFF, #9333EA)",
                color: "#FFFFFF",
                fontFamily: FONT_SANS,
                fontSize: 22,
                fontWeight: 700,
                boxShadow: "0 14px 32px rgba(43,91,255,0.35)",
                opacity: tooltipIn,
                transform: `translateY(${(1 - tooltipIn) * 16}px)`,
              }}
            >
              +82% rétention • Clients
            </div>
          </div>
        </LiquidGlassPanel>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 4 : FICHE 3D INCLINÉE "30 SEC." + STORES (20.55s -> 25.35s | 288 frames)
// Exact DNA Vidéo 2 (Lowup 30 SEC. / 60 SEC. hero shot) : ombres de stores,
// carte blanche 3D inclinée, 3 boutons verre circulaires + barre dégradée !
// ═══════════════════════════════════════════════════════════════════════════════
export const Act4TiltedCard30s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timings locaux (60fps):
  // 0..24: carte 3D glisse depuis la droite
  // 84 (21.95s): "capter" -> orb 1 pops
  // 126 (22.66s): "expliquer" -> orb 2 pops
  // 198 (23.86s): "convertir" -> orb 3 pops
  // 262..288: glisse hors champ à gauche

  const enter = pLin(frame, 0, 28, EASE_LIQUID);
  const exit = pLin(frame, 260, 28, EASE_SNAP);

  const cardRotY = interpolate(frame, [0, 288], [-15, -7]);
  const cardRotX = interpolate(frame, [0, 288], [5, 2]);
  const progressFill = pLin(frame, 18, 225, EASE_LIQUID);
  const secDisp = Math.min(30, Math.round(progressFill * 30));

  const orbs = [
    { label: "Capter", icon: Eye, f: 74, grad: "linear-gradient(135deg, #2B5BFF, #60A5FA)" },
    { label: "Expliquer", icon: Sparkles, f: 120, grad: "linear-gradient(135deg, #F97352, #FBBF24)" },
    { label: "Convertir", icon: Zap, f: 186, grad: "linear-gradient(135deg, #9333EA, #E14DF0)" },
  ];

  // Glass cursor glides cleanly across the 3 orbs
  const curX = interpolate(frame, [40, 82, 126, 192], [860, 310, 540, 770], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const curY = interpolate(frame, [40, 82, 126, 192], [1340, 1080, 1080, 1080], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const clickOrb = frame < 105 ? pLin(frame, 76, 18) : frame < 160 ? pLin(frame, 122, 18) : pLin(frame, 188, 18);

  return (
    <AbsoluteFill style={{ opacity: 1 - exit }}>
      <SunlitStudioBg blinds />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          perspective: "1300px",
        }}
      >
        <div
          style={{
            width: 840,
            padding: "46px 52px 48px",
            borderRadius: 34,
            background: "linear-gradient(150deg, #FFFFFF 0%, #F9F7F2 100%)",
            border: "1.5px solid rgba(255,255,255,0.95)",
            boxShadow:
              "0 45px 100px rgba(24,24,42,0.16), -18px 22px 0px rgba(22,22,26,0.03)",
            transform: `translateX(${(1 - enter) * 260 - exit * 260}px) rotateY(${cardRotY}deg) rotateX(${cardRotX}deg)`,
          }}
        >
          {/* Minimal 3 grey window dots */}
          <div style={{ display: "flex", gap: 10, marginBottom: 34 }}>
            <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#D6D3CD" }} />
            <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#D6D3CD" }} />
            <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#D6D3CD" }} />
          </div>

          <div style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: LCOLOR.blue, letterSpacing: "0.06em" }}>
            30 SEC.
          </div>

          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 64,
              fontWeight: 800,
              color: LCOLOR.ink,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              marginTop: 14,
              marginBottom: 56,
            }}
          >
            Capter.
            <br />
            Expliquer.
            <br />
            <span style={{ color: LCOLOR.violet }}>Convertir.</span>
          </div>

          {/* 3 Tactile Circular Glass Orbs */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 28, marginBottom: 58 }}>
            {orbs.map((o) => {
              const Icon = o.icon;
              const sp = spring({ frame: Math.max(0, frame - o.f), fps, config: { damping: 14, stiffness: 160 } });
              return (
                <div
                  key={o.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 18,
                    opacity: sp,
                    transform: `scale(${0.65 + sp * 0.35}) translateY(${(1 - sp) * 26}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 148,
                      height: 148,
                      borderRadius: "50%",
                      background: "linear-gradient(145deg, #FFFFFF 0%, #E9E6DF 100%)",
                      border: "3px solid rgba(255,255,255,0.95)",
                      boxShadow: "0 18px 36px rgba(22,22,26,0.14), inset 0 4px 10px rgba(255,255,255,0.9)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 92,
                        height: 92,
                        borderRadius: "50%",
                        background: o.grad,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 10px 24px rgba(43,91,255,0.28)",
                      }}
                    >
                      <Icon size={44} color="#FFFFFF" strokeWidth={2.2} />
                    </div>
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LCOLOR.inkSoft }}>
                    {o.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Gradient Progress Bar ("Durée 00:00 / 00:30") */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 600, color: LCOLOR.inkSoft }}>Durée</span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: LCOLOR.inkSoft }}>
                00:{String(secDisp).padStart(2, "0")} / 00:30
              </span>
            </div>
            <div style={{ height: 20, borderRadius: 99, background: "#EBE7DF", overflow: "hidden" }}>
              <div
                style={{
                  width: `${Math.max(8, progressFill * 100)}%`,
                  height: "100%",
                  borderRadius: 99,
                  background: "linear-gradient(90deg, #F97352 0%, #E14DF0 55%, #2B5BFF 100%)",
                }}
              />
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <GlassCursor x={curX} y={curY} opacity={pLin(frame, 36, 18) * (1 - exit)} clickProgress={clickOrb} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACTE 5 : FINALE FIGMA + PILULE QUI MORPHE (25.25s -> 31.00s | 345 frames)
// Exact DNA Vidéo 2 finale : poignées bleues Figma -> phrase épurée où la pilule
// colorée bascule en rythme : claire (bleu) -> fluide (corail) -> mémorable (violet) !
// ═══════════════════════════════════════════════════════════════════════════════
export const Act5FigmaPillFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timings locaux (60fps, start = 25.25s = f1515):
  // 10 (25.41s): "Transformez votre message"
  // 94 (26.83s): "en une vidéo"
  // 114 (27.16s): "claire" (bleu)
  // 156 (27.87s): "fluide" (corail)
  // 182 (28.28s): "mémorable" (violet/magenta)

  const inP = pLin(frame, 0, 22);
  const handlesFade = 1 - pLin(frame, 64, 24);

  const stage = frame < 154 ? 0 : frame < 180 ? 1 : 2;
  const pills = [
    { word: "claire", bg: "linear-gradient(135deg, #2B5BFF, #3B82F6)", w: 250, f: 110 },
    { word: "fluide", bg: "linear-gradient(135deg, #F97352, #FB923C)", w: 245, f: 154 },
    { word: "mémorable", bg: "linear-gradient(135deg, #9333EA, #E14DF0)", w: 410, f: 180 },
  ];
  const activePill = pills[stage];
  const pillSpring = spring({
    frame: Math.max(0, frame - activePill.f),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const fadeOut = interpolate(frame, [315, 345], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: inP * fadeOut }}>
      <SunlitStudioBg />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: "0 72px",
        }}
      >
        <div style={{ textAlign: "center", position: "relative" }}>
          {/* Subtle Figma Blue Selection Frame on entry */}
          <div
            style={{
              display: "inline-block",
              position: "relative",
              padding: "22px 34px",
              border: handlesFade > 0.02 ? `2.5px solid rgba(43,91,255,${handlesFade * 0.75})` : "2.5px solid transparent",
              borderRadius: 12,
            }}
          >
            {handlesFade > 0.02 ? (
              <>
                {[
                  { left: -9, top: -9 },
                  { right: -9, top: -9 },
                  { left: -9, bottom: -9 },
                  { right: -9, bottom: -9 },
                ].map((pos, i) => (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      ...pos,
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: LCOLOR.blue,
                      opacity: handlesFade,
                    }}
                  />
                ))}
              </>
            ) : null}

            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 64,
                fontWeight: 800,
                color: LCOLOR.ink,
                letterSpacing: "-0.03em",
                lineHeight: 1.18,
              }}
            >
              Transformez votre message
            </div>
          </div>

          {/* Line 2: "en une vidéo [MORPHING COLOR PILL]" */}
          {frame >= 86 ? (
            <div
              style={{
                marginTop: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: 20,
                opacity: pLin(frame, 86, 20),
                transform: `translateY(${(1 - pLin(frame, 86, 20)) * 28}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 64,
                  fontWeight: 800,
                  color: LCOLOR.ink,
                  letterSpacing: "-0.03em",
                }}
              >
                en une vidéo
              </span>

              {frame >= 108 ? (
                <div
                  style={{
                    padding: "12px 34px",
                    borderRadius: 999,
                    background: activePill.bg,
                    color: "#FFFFFF",
                    fontFamily: FONT_SANS,
                    fontSize: 60,
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    boxShadow: "0 18px 44px rgba(147,51,234,0.28)",
                    transform: `scale(${0.86 + pillSpring * 0.14})`,
                  }}
                >
                  {activePill.word}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Clean understated brand sign-off */}
          <div
            style={{
              marginTop: 96,
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: LCOLOR.inkSoft,
              opacity: pLin(frame, 205, 28),
            }}
          >
            MOTIVY STUDIO • MOTION DESIGN
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
