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
import {
  FacebookLogo,
  InstagramLogo,
  TikTokLogo,
  YouTubeLogo,
} from "../components/BrandIcons";
import { CrtGlitchOverlay } from "../components/CinemaOverlays";
import { GabonMap } from "../components/GabonMap";
import { FONT_DISPLAY, FONT_MONO, FONT_SERIF, sec } from "../timelineData";
import {
  CornerBrackets,
  HandDrawnAnnotation,
  ObsidianNodeGraph,
  OrbitalGabonBeam,
  OsintCanvas,
} from "./OsintPrimitives";

const useSceneOpacity = (dur: number, fi = 5, fo = 6) => {
  const frame = useCurrentFrame();
  const a = fi > 0 ? interpolate(frame, [0, fi], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const b = fo > 0 ? interpolate(frame, [dur - fo, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return a * b;
};

/* ============================================================================
 * OSINT SCENE 1: DOSSIER CENSURE + MONITOR 3D (0.00s - 4.55s)
 * ============================================================================ */
export const OsintScene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(4.55);
  const opacity = useSceneOpacity(dur, 3, 6);

  const labelIn = spring({ frame, fps, config: { damping: 14, stiffness: 185 } });
  const dangerAt = sec(1.72);
  const isDanger = frame >= dangerAt;
  const dangerSp = spring({ frame: Math.max(0, frame - dangerAt), fps, config: { damping: 13, stiffness: 220 } });

  // Censure bar sweeps across at dangerAt
  const censorW = interpolate(frame, [dangerAt, dangerAt + 8], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas
        photo="doc-01-entrepreneur.jpg"
        broll="smartphone"
        backdropOpacity={0.28}
        backdropFilter={isDanger ? "grayscale(0.85) contrast(1.25) brightness(0.45)" : "contrast(1.12) saturate(0.75) brightness(0.55)"}
        accentColor={isDanger ? "#EF4444" : "#F5A623"}
        durationInFrames={dur}
      />

      {isDanger && frame < dangerAt + 10 ? <CrtGlitchOverlay intensity={0.85} /> : null}

      <AbsoluteFill
        style={{
          padding: "120px 56px 240px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
        }}
      >
        {/* Woven Beige Dossier Tag (t_005.jpg inspiration) with Warm Amber Light Ray behind */}
        <div style={{ position: "relative", transform: `scale(${interpolate(labelIn, [0, 1], [0.88, 1])})`, opacity: labelIn }}>
          <div
            style={{
              position: "absolute",
              left: -120,
              right: -120,
              top: "42%",
              height: 16,
              background: isDanger
                ? "linear-gradient(90deg, transparent, rgba(239,68,68,0.8), transparent)"
                : "linear-gradient(90deg, transparent, rgba(245,166,35,0.85), transparent)",
              filter: "blur(6px)",
              transform: "rotate(-7deg)",
            }}
          />

          <div
            style={{
              position: "relative",
              width: 640,
              padding: "26px 46px",
              backgroundColor: "#E6D9C2",
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(0,0,0,0.025) 0px, rgba(0,0,0,0.025) 2px, transparent 2px, transparent 4px)",
              borderLeft: "14px solid #D5C5A7",
              borderRight: "14px solid #D5C5A7",
              boxShadow: "0 26px 70px rgba(0,0,0,0.72)",
              transform: "rotate(-1.2deg)",
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#6B5B45", letterSpacing: "0.14em" }}>
              DOSSIER // ENTREPRISE
            </div>
            <div
              style={{
                position: "relative",
                display: "inline-block",
                marginTop: 8,
                fontFamily: FONT_DISPLAY,
                fontSize: 44,
                fontWeight: 900,
                color: "#1C1917",
              }}
            >
              SUR FACEBOOK ?
              {/* Animated Censorship Bar on "DISPARAÎTRE" */}
              {isDanger ? (
                <div
                  style={{
                    position: "absolute",
                    left: -10,
                    top: "10%",
                    bottom: "8%",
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

        {/* Sharp 3D Tilted Business Terminal / Feed */}
        <div
          style={{
            width: 840,
            backgroundColor: "#0D0F12",
            border: `1px solid ${isDanger ? "rgba(239,68,68,0.65)" : "rgba(255,255,255,0.14)"}`,
            borderTop: `3px solid ${isDanger ? "#EF4444" : "#3B82F6"}`,
            padding: 24,
            boxShadow: "0 28px 80px rgba(0,0,0,0.7)",
            transform: `perspective(1200px) rotateY(${isDanger ? -2 : -5}deg) rotateX(3deg)`,
            opacity: isDanger ? 0.52 : 1,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <FacebookLogo size={50} />
              <div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 800, color: "#FFFFFF" }}>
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

          <div style={{ height: 210, overflow: "hidden", position: "relative", border: "1px solid rgba(255,255,255,0.08)" }}>
            {BROLL_AVAILABLE.smartphone ? (
              <Loop durationInFrames={BROLL_FRAMES.smartphone}>
                <OffthreadVideo
                  muted
                  src={staticFile("broll/smartphone.mp4")}
                  style={{ width: "100%", height: "100%", objectFit: "cover", opacity: isDanger ? 0.25 : 0.72 }}
                />
              </Loop>
            ) : null}
          </div>
        </div>

        {/* Tactical CornerBrackets Verdict */}
        {isDanger ? (
          <div style={{ opacity: dangerSp, transform: `scale(${interpolate(dangerSp, [0, 1], [0.9, 1])})` }}>
            <CornerBrackets color="#EF4444" size={26} padding={20}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 46, fontWeight: 900, color: "#FFFFFF", letterSpacing: "0.02em" }}>
                  IL POURRAIT <span style={{ color: "#EF4444" }}>DISPARAÎTRE</span>
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: "#F5A623", marginTop: 6, letterSpacing: "0.14em" }}>
                  DU JOUR AU LENDEMAIN
                </div>
              </div>
            </CornerBrackets>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * OSINT SCENE 2: ORBITAL STRIKE -> GABON MAP -> NEWSPAPERS FAN (4.55s - 12.50s)
 * ============================================================================ */
export const OsintScene2Gabon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(12.5 - 4.55);
  const opacity = useSceneOpacity(dur, 4, 6);

  // Beat A: 0.00 - 1.55s local -> Orbital Planet Laser Strike
  // Beat B: 1.55 - 3.35s local -> Tactical Gabon Map + Network Cut at 2.35s (6.90s global)
  // Beat C: 3.35 - 7.95s local -> Fanned Newspapers on Dark Board + Yellow Marker + 4 Platform Shutdowns
  const showOrbital = frame < sec(1.65);
  const showMap = frame >= sec(1.45) && frame < sec(3.65);
  const showPress = frame >= sec(3.35);

  const pressIn = spring({ frame: Math.max(0, frame - sec(3.35)), fps, config: { damping: 15, stiffness: 185 } });

  const platforms = [
    { name: "Facebook", cue: sec(4.15), Logo: FacebookLogo },
    { name: "TikTok", cue: sec(4.8), Logo: TikTokLogo },
    { name: "Instagram", cue: sec(5.45), Logo: InstagramLogo },
    { name: "YouTube", cue: sec(6.25), Logo: YouTubeLogo },
  ];

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas
        photo="doc-02-libreville-dusk.jpg"
        broll="city-night"
        backdropOpacity={0.22}
        backdropFilter="grayscale(0.55) contrast(1.2) brightness(0.45)"
        accentColor="#F5A623"
        durationInFrames={dur}
      />

      <AbsoluteFill
        style={{
          padding: "118px 54px 230px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        {/* Beat A: Orbital Laser Strike (t_008.jpg style) */}
        {showOrbital ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#F5A623", letterSpacing: "0.14em" }}>
              FÉVRIER 2026 // CIBLE : GABON
            </div>
            <OrbitalGabonBeam strikeFrame={12} />
          </div>
        ) : null}

        {/* Beat B: Tactical Gabon Map Zoom + Submarine Cable Cut */}
        {showMap ? (
          <div
            style={{
              position: showOrbital ? "absolute" : "relative",
              opacity: interpolate(frame, [sec(1.45), sec(1.75), sec(3.35), sec(3.65)], [0, 1, 1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <GabonMap cutFrame={sec(2.35)} />
          </div>
        ) : null}

        {/* Beat C: Fanned Newspapers on Dark Board + Luminous Thread + Yellow Pencil + 4 Shutdowns */}
        {showPress ? (
          <div
            style={{
              width: 900,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 22,
              opacity: pressIn,
            }}
          >
            {/* Golden Investigation Wire Connecting to White Evidence Frame (t_018.jpg style) */}
            <div style={{ position: "relative", width: 900, paddingTop: 28 }}>
              <svg
                width="900"
                height="48"
                viewBox="0 0 900 48"
                style={{ position: "absolute", top: -18, left: 0, pointerEvents: "none" }}
              >
                <line
                  x1="120"
                  y1="0"
                  x2="520"
                  y2="46"
                  stroke="#F5A623"
                  strokeWidth="2.5"
                  style={{ filter: "drop-shadow(0 0 8px #F5A623)" }}
                />
                <circle cx="520" cy="46" r="5" fill="#FDE68A" />
              </svg>

              {/* Framed Fanned Newspaper Collage */}
              <div
                style={{
                  backgroundColor: "#0B0C0E",
                  border: "8px solid #F8FAFC",
                  padding: "26px 24px",
                  boxShadow: "0 26px 70px rgba(0,0,0,0.85)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: "#F5A623", letterSpacing: "0.1em" }}>
                    PRESSE INTERNATIONALE • 17 FÉV. 2026
                  </span>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 14, color: "#94A3B8" }}>
                    DÉCISION HAC GABON
                  </span>
                </div>

                {/* 3 Fanned Newspaper Sheets */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr 1fr", gap: 14, alignItems: "center" }}>
                  <div
                    style={{
                      backgroundColor: "#E5DEC9",
                      color: "#111827",
                      padding: 14,
                      transform: "rotate(-4deg)",
                      boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
                    }}
                  >
                    <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 700, borderBottom: "2px solid #111", paddingBottom: 4 }}>
                      AFRICANEWS
                    </div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 20, fontWeight: 900, marginTop: 8, lineHeight: 1.2 }}>
                      Blocage national des plateformes
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: "#F5EFE0",
                      color: "#111827",
                      padding: "18px 16px",
                      transform: "rotate(1deg) scale(1.04)",
                      boxShadow: "0 16px 36px rgba(0,0,0,0.65)",
                      position: "relative",
                      zIndex: 2,
                    }}
                  >
                    <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 700, color: "#B91C1C", borderBottom: "2px solid #111", paddingBottom: 4 }}>
                      TV5MONDE • 17 FÉV. 2026
                    </div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 24, fontWeight: 900, marginTop: 10, lineHeight: 1.2 }}>
                      Réseaux sociaux suspendus jusqu&apos;à nouvel ordre
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <HandDrawnAnnotation
                        width={290}
                        height={18}
                        d="M 4 10 Q 145 2 282 11"
                        startPoint={[4, 10]}
                        endPoint={[282, 11]}
                        startFrame={sec(3.75)}
                        duration={18}
                        color="#FACC15"
                        strokeWidth={6}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: "#E5DEC9",
                      color: "#111827",
                      padding: 14,
                      transform: "rotate(4deg)",
                      boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
                    }}
                  >
                    <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 700, borderBottom: "2px solid #111", paddingBottom: 4 }}>
                      DIRECT INFOS GABON
                    </div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 20, fontWeight: 900, marginTop: 8, lineHeight: 1.2 }}>
                      248 jours de coupure e-commerce
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Sharp Charcoal Platform Tiles Switching Offline in Sync with Voice */}
            <div style={{ width: 900, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {platforms.map(({ name, cue, Logo }) => {
                const pAge = Math.max(0, frame - cue);
                const active = frame >= cue;
                const sp = spring({ frame: pAge, fps, config: { damping: 14, stiffness: 220 } });
                return (
                  <div
                    key={name}
                    style={{
                      opacity: active ? sp : 0.14,
                      transform: `translateY(${active ? interpolate(sp, [0, 1], [20, 0]) : 16}px)`,
                      backgroundColor: "#0D0F12",
                      border: `1px solid ${active ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.1)"}`,
                      borderLeft: `3px solid ${active ? "#EF4444" : "#334155"}`,
                      padding: "18px 22px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <div style={{ filter: active ? "grayscale(0.75)" : undefined }}>
                        <Logo size={48} />
                      </div>
                      <span style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 800, color: "#F8FAFC" }}>
                        {name}
                      </span>
                    </div>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: active ? "#EF4444" : "#475569" }}>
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
 * OSINT SCENE 3: IMAGINE -> OBSIDIAN NODE GRAPH -> BLACKOUT (12.50s - 21.75s)
 * ============================================================================ */
export const OsintScene3Obsidian: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(21.75 - 12.5);
  const opacity = useSceneOpacity(dur, 4, 6);

  const imagineOnly = frame < sec(1.05);
  const imagineSp = spring({ frame, fps, config: { damping: 15, stiffness: 185 } });
  const crashFrame = sec(6.65); // 19.15s global
  const crashed = frame >= crashFrame;

  if (imagineOnly) {
    return (
      <AbsoluteFill style={{ opacity }}>
        <OsintCanvas broll="business" backdropOpacity={0.14} accentColor="#F5A623" durationInFrames={dur} />
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center", opacity: imagineSp, transform: `scale(${interpolate(imagineSp, [0, 1], [0.85, 1.03])})` }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: "#F5A623", letterSpacing: "0.22em", marginBottom: 10 }}>
              RECONSTITUTION
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 118, fontWeight: 900, color: "#FFFFFF" }}>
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
        backdropOpacity={crashed ? 0.25 : 0.14}
        backdropFilter={crashed ? "grayscale(0.6) contrast(1.3) brightness(0.42)" : "grayscale(0.8) contrast(1.2) brightness(0.45)"}
        accentColor={crashed ? "#EF4444" : "#38BDF8"}
        durationInFrames={dur}
      />

      {crashed && frame < crashFrame + 10 ? <CrtGlitchOverlay intensity={0.9} /> : null}

      <AbsoluteFill
        style={{
          padding: "118px 54px 230px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: crashed ? "#EF4444" : "#F5A623", letterSpacing: "0.14em" }}>
            {crashed ? "RUPTURE TOTALE // 0 ACCÈS" : "GRAPHE D'ACTIFS // DES ANNÉES DE TRAVAIL"}
          </div>
          <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 44, fontWeight: 900, color: "#FFFFFF", margin: "6px 0 0" }}>
            {crashed ? "IMPOSSIBLE DE LES JOINDRE." : "TON RÉSEAU D'AUDIENCE"}
          </h2>
        </div>

        <ObsidianNodeGraph crashFrame={crashFrame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
