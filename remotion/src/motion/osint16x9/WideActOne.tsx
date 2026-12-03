import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Loop,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BROLL_AVAILABLE, BROLL_FRAMES } from "../brollManifest";
import { FacebookLogo, InstagramLogo, TikTokLogo, YouTubeLogo } from "../components/BrandIcons";
import { CrtGlitchOverlay } from "../components/CinemaOverlays";
import { GabonMap } from "../components/GabonMap";
import {
  CornerBrackets,
  HandDrawnAnnotation,
  ObsidianNodeGraph,
  OrbitalGabonBeam,
  OsintCanvas,
} from "../osint/OsintPrimitives";
import { FONT_DISPLAY, FONT_MONO, FONT_SERIF, sec60 } from "../timelineData";
import { SILKY_EASE, SILKY_SPRING, useCinemaTransition } from "./motionCurve";

/* ============================================================================
 * WIDE SCENE 1: 2-COLUMN HOOK (0.00s - 4.55s) @ 60fps
 * ============================================================================ */
export const WideScene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec60(4.55);
  const { opacity, scale } = useCinemaTransition(dur, { fadeInSec: 0.2, fadeOutSec: 0.25 });

  const leftIn = spring({ frame, fps, config: SILKY_SPRING });
  const rightIn = spring({ frame: Math.max(0, frame - 10), fps, config: SILKY_SPRING });
  const dangerAt = sec60(1.72);
  const isDanger = frame >= dangerAt;
  const dangerSp = spring({ frame: Math.max(0, frame - dangerAt), fps, config: SILKY_SPRING });

  const censorW = interpolate(frame, [dangerAt, dangerAt + sec60(0.28)], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: SILKY_EASE,
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas
        photo="doc-01-entrepreneur.jpg"
        broll="smartphone"
        backdropOpacity={0.24}
        backdropFilter={isDanger ? "grayscale(0.85) contrast(1.22) brightness(0.45)" : "contrast(1.12) saturate(0.75) brightness(0.54)"}
        accentColor={isDanger ? "#EF4444" : "#F5A623"}
        durationInFrames={dur}
      />

      {isDanger && frame < dangerAt + sec60(0.32) ? <CrtGlitchOverlay intensity={0.8} /> : null}

      <AbsoluteFill
        style={{
          padding: "90px 80px 130px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 64,
          transform: `scale(${scale})`,
        }}
      >
        {/* Left Column: Woven Dossier Tag + CornerBrackets Verdict */}
        <div
          style={{
            width: 720,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 44,
            opacity: leftIn,
            transform: `translateX(${interpolate(leftIn, [0, 1], [-40, 0])}px)`,
          }}
        >
          <div style={{ position: "relative" }}>
            <div
              style={{
                position: "absolute",
                left: -100,
                right: -100,
                top: "42%",
                height: 18,
                background: isDanger
                  ? "linear-gradient(90deg, transparent, rgba(239,68,68,0.8), transparent)"
                  : "linear-gradient(90deg, transparent, rgba(245,166,35,0.85), transparent)",
                filter: "blur(6px)",
                transform: "rotate(-6deg)",
              }}
            />
            <div
              style={{
                position: "relative",
                width: 640,
                padding: "30px 44px",
                backgroundColor: "#E6D9C2",
                backgroundImage:
                  "repeating-linear-gradient(45deg, rgba(0,0,0,0.025) 0px, rgba(0,0,0,0.025) 2px, transparent 2px, transparent 4px)",
                borderLeft: "14px solid #D5C5A7",
                borderRight: "14px solid #D5C5A7",
                boxShadow: "0 28px 75px rgba(0,0,0,0.72)",
                transform: "rotate(-1.2deg)",
                textAlign: "center",
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#6B5B45", letterSpacing: "0.14em" }}>
                DOSSIER // ENTREPRISE
              </div>
              <div style={{ position: "relative", display: "inline-block", marginTop: 10, fontFamily: FONT_DISPLAY, fontSize: 44, fontWeight: 900, color: "#1C1917" }}>
                SUR FACEBOOK ?
                {isDanger ? (
                  <div
                    style={{
                      position: "absolute",
                      left: -10,
                      top: "8%",
                      bottom: "6%",
                      width: `${censorW}%`,
                      backgroundColor: "#141414",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: "#EF4444", letterSpacing: "0.16em" }}>
                      CENSURÉ // COUPÉ
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {isDanger ? (
            <div style={{ opacity: dangerSp, transform: `scale(${interpolate(dangerSp, [0, 1], [0.92, 1])})` }}>
              <CornerBrackets color="#EF4444" size={26} padding={22}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: FONT_DISPLAY, fontSize: 48, fontWeight: 900, color: "#FFFFFF" }}>
                    IL POURRAIT <span style={{ color: "#EF4444" }}>DISPARAÎTRE</span>
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: "#F5A623", marginTop: 8, letterSpacing: "0.14em" }}>
                    DU JOUR AU LENDEMAIN
                  </div>
                </div>
              </CornerBrackets>
            </div>
          ) : null}
        </div>

        {/* Right Column: 3D Tilted Business Terminal */}
        <div
          style={{
            width: 780,
            backgroundColor: "#0D0F12",
            border: `1px solid ${isDanger ? "rgba(239,68,68,0.65)" : "rgba(255,255,255,0.16)"}`,
            borderTop: `3px solid ${isDanger ? "#EF4444" : "#3B82F6"}`,
            padding: 26,
            boxShadow: "0 30px 90px rgba(0,0,0,0.8)",
            transform: `perspective(1400px) rotateY(${isDanger ? -2 : -5}deg) rotateX(2.5deg) translateX(${interpolate(rightIn, [0, 1], [40, 0])}px)`,
            opacity: rightIn * (isDanger ? 0.56 : 1),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <FacebookLogo size={54} />
              <div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color: "#FFFFFF" }}>
                  Ma Boutique Pro
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: "#94A3B8" }}>
                  fb.com/boutique • 14,8K abonnés
                </div>
              </div>
            </div>
            <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: isDanger ? "#EF4444" : "#10B981" }}>
              {isDanger ? "● DISCONNECTED" : "● ONLINE"}
            </span>
          </div>

          <div style={{ height: 340, overflow: "hidden", position: "relative", border: "1px solid rgba(255,255,255,0.08)" }}>
            {BROLL_AVAILABLE.smartphone ? (
              <Loop durationInFrames={BROLL_FRAMES.smartphone * 2}>
                <OffthreadVideo
                  muted
                  src={staticFile("broll/smartphone.mp4")}
                  style={{ width: "100%", height: "100%", objectFit: "cover", opacity: isDanger ? 0.25 : 0.78 }}
                />
              </Loop>
            ) : null}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * WIDE SCENE 2: ORBITAL STRIKE -> GABON MAP -> PRESS + 4 SHUTDOWNS (4.55s - 12.50s)
 * ============================================================================ */
export const WideScene2Gabon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec60(12.5 - 4.55);
  const { opacity, scale } = useCinemaTransition(dur, { fadeInSec: 0.25, fadeOutSec: 0.25 });

  const showOrbital = frame < sec60(1.65);
  const showMap = frame >= sec60(1.45) && frame < sec60(3.65);
  const showPress = frame >= sec60(3.35);

  const pressIn = spring({ frame: Math.max(0, frame - sec60(3.35)), fps, config: SILKY_SPRING });

  const platforms = [
    { name: "Facebook", cue: sec60(4.15), Logo: FacebookLogo },
    { name: "TikTok", cue: sec60(4.8), Logo: TikTokLogo },
    { name: "Instagram", cue: sec60(5.45), Logo: InstagramLogo },
    { name: "YouTube", cue: sec60(6.25), Logo: YouTubeLogo },
  ];

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas
        photo="doc-02-libreville-dusk.jpg"
        broll="city-night"
        backdropOpacity={0.2}
        backdropFilter="grayscale(0.55) contrast(1.2) brightness(0.45)"
        accentColor="#F5A623"
        durationInFrames={dur}
      />

      <AbsoluteFill
        style={{
          padding: "86px 72px 130px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          transform: `scale(${scale})`,
        }}
      >
        {/* Beat A: Widescreen Orbital Laser Strike */}
        {showOrbital ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#F5A623", letterSpacing: "0.14em" }}>
              FÉVRIER 2026 // CIBLE : GABON
            </div>
            <OrbitalGabonBeam strikeFrame={sec60(0.4)} width={1480} height={680} />
          </div>
        ) : null}

        {/* Beat B: Tactical Gabon Map Zoom */}
        {showMap ? (
          <div
            style={{
              position: showOrbital ? "absolute" : "relative",
              transform: "scale(1.26)",
              opacity: interpolate(frame, [sec60(1.45), sec60(1.75), sec60(3.35), sec60(3.65)], [0, 1, 1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <GabonMap cutFrame={sec60(2.35)} />
          </div>
        ) : null}

        {/* Beat C: Reference t_018.jpg 16:9 Split (Left: Fanned Newspapers | Right: 4 Shutdown Tiles) */}
        {showPress ? (
          <div
            style={{
              width: 1680,
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 48,
              opacity: pressIn,
            }}
          >
            {/* Left: Luminous Thread + Framed Fanned Newspapers */}
            <div style={{ position: "relative", width: 1020, paddingTop: 22 }}>
              <svg width="1020" height="50" viewBox="0 0 1020 50" style={{ position: "absolute", top: -22, left: 0, pointerEvents: "none" }}>
                <line x1="150" y1="0" x2="540" y2="46" stroke="#F5A623" strokeWidth="2.5" style={{ filter: "drop-shadow(0 0 8px #F5A623)" }} />
                <circle cx="540" cy="46" r="5" fill="#FDE68A" />
              </svg>

              <div
                style={{
                  backgroundColor: "#0B0C0E",
                  border: "8px solid #F8FAFC",
                  padding: "32px 28px",
                  boxShadow: "0 26px 80px rgba(0,0,0,0.85)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: "#F5A623", letterSpacing: "0.1em" }}>
                    PRESSE INTERNATIONALE • 17 FÉV. 2026
                  </span>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: "#94A3B8" }}>DÉCISION HAC GABON</span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.18fr 1fr", gap: 16, alignItems: "center" }}>
                  <div style={{ backgroundColor: "#E5DEC9", color: "#111827", padding: 18, transform: "rotate(-4deg)", boxShadow: "0 12px 28px rgba(0,0,0,0.5)" }}>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 700, borderBottom: "2px solid #111", paddingBottom: 5 }}>AFRICANEWS</div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 23, fontWeight: 900, marginTop: 10, lineHeight: 1.2 }}>
                      Blocage national des plateformes
                    </div>
                  </div>

                  <div style={{ backgroundColor: "#F5EFE0", color: "#111827", padding: "22px 20px", transform: "rotate(1deg) scale(1.04)", boxShadow: "0 18px 40px rgba(0,0,0,0.65)", position: "relative", zIndex: 2 }}>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: "#B91C1C", borderBottom: "2px solid #111", paddingBottom: 5 }}>
                      TV5MONDE • 17 FÉV. 2026
                    </div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 27, fontWeight: 900, marginTop: 10, lineHeight: 1.2 }}>
                      Réseaux sociaux suspendus jusqu&apos;à nouvel ordre
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <HandDrawnAnnotation
                        width={320}
                        height={18}
                        d="M 4 10 Q 160 2 312 11"
                        startPoint={[4, 10]}
                        endPoint={[312, 11]}
                        startFrame={sec60(3.75)}
                        duration={34}
                        color="#FACC15"
                        strokeWidth={6}
                      />
                    </div>
                  </div>

                  <div style={{ backgroundColor: "#E5DEC9", color: "#111827", padding: 18, transform: "rotate(4deg)", boxShadow: "0 12px 28px rgba(0,0,0,0.5)" }}>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 700, borderBottom: "2px solid #111", paddingBottom: 5 }}>
                      DIRECT INFOS GABON
                    </div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 23, fontWeight: 900, marginTop: 10, lineHeight: 1.2 }}>
                      248 jours de coupure e-commerce
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: 4 Platform Shutdown Tiles */}
            <div style={{ width: 540, display: "flex", flexDirection: "column", gap: 18 }}>
              {platforms.map(({ name, cue, Logo }) => {
                const pAge = Math.max(0, frame - cue);
                const active = frame >= cue;
                const sp = spring({ frame: pAge, fps, config: SILKY_SPRING });
                return (
                  <div
                    key={name}
                    style={{
                      opacity: active ? sp : 0.16,
                      transform: `translateX(${active ? interpolate(sp, [0, 1], [28, 0]) : 18}px)`,
                      backgroundColor: "#0D0F12",
                      border: `1px solid ${active ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.1)"}`,
                      borderLeft: `4px solid ${active ? "#EF4444" : "#334155"}`,
                      padding: "20px 24px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                      <div style={{ filter: active ? "grayscale(0.75)" : undefined }}>
                        <Logo size={50} />
                      </div>
                      <span style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color: "#F8FAFC" }}>
                        {name}
                      </span>
                    </div>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: active ? "#EF4444" : "#475569" }}>
                      {active ? "[×] COUPÉ" : "ACTIF"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * WIDE SCENE 3: IMAGINE -> PANORAMIC OBSIDIAN GRAPH -> BLACKOUT (12.50s - 21.75s)
 * ============================================================================ */
export const WideScene3Obsidian: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec60(21.75 - 12.5);
  const { opacity, scale } = useCinemaTransition(dur, { fadeInSec: 0.25, fadeOutSec: 0.28 });

  const imagineOnly = frame < sec60(1.05);
  const imagineSp = spring({ frame, fps, config: SILKY_SPRING });
  const crashFrame = sec60(6.65);
  const crashed = frame >= crashFrame;

  if (imagineOnly) {
    return (
      <AbsoluteFill style={{ opacity }}>
        <OsintCanvas broll="business" backdropOpacity={0.14} accentColor="#F5A623" durationInFrames={dur} />
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center", opacity: imagineSp, transform: `scale(${interpolate(imagineSp, [0, 1], [0.88, 1.04])})` }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: "#F5A623", letterSpacing: "0.24em", marginBottom: 12 }}>
              RECONSTITUTION
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 138, fontWeight: 900, color: "#FFFFFF" }}>
              Imagine…
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas
        photo={crashed ? "doc-03-server-blackout.jpg" : undefined}
        broll={crashed ? "server" : "business"}
        backdropOpacity={crashed ? 0.24 : 0.14}
        backdropFilter={crashed ? "grayscale(0.6) contrast(1.3) brightness(0.42)" : "grayscale(0.8) contrast(1.2) brightness(0.45)"}
        accentColor={crashed ? "#EF4444" : "#38BDF8"}
        durationInFrames={dur}
      />

      {crashed && frame < crashFrame + sec60(0.32) ? <CrtGlitchOverlay intensity={0.9} /> : null}

      <AbsoluteFill
        style={{
          padding: "86px 80px 125px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          transform: `scale(${scale})`,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: crashed ? "#EF4444" : "#F5A623", letterSpacing: "0.14em" }}>
            {crashed ? "RUPTURE TOTALE // 0 ACCÈS" : "GRAPHE D'ACTIFS // DES ANNÉES DE TRAVAIL"}
          </div>
          <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 44, fontWeight: 900, color: "#FFFFFF", margin: "4px 0 0" }}>
            {crashed ? "IMPOSSIBLE DE LES JOINDRE." : "TON RÉSEAU D'AUDIENCE"}
          </h2>
        </div>

        <ObsidianNodeGraph crashFrame={crashFrame} width={1620} height={680} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
