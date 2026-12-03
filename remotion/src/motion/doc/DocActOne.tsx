import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Loop,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AlertTriangle, Lock } from "lucide-react";
import { BROLL_AVAILABLE, BROLL_FRAMES } from "../brollManifest";
import {
  FacebookLogo,
  GabonFlagBadge,
  InstagramLogo,
  TikTokLogo,
  YouTubeLogo,
} from "../components/BrandIcons";
import {
  CinemaBackdrop,
  CrtGlitchOverlay,
  HighlighterMark,
  NewsClipping,
  TornPaperBanner,
} from "../components/CinemaOverlays";
import { GabonMap } from "../components/GabonMap";
import { FONT_DISPLAY, FONT_MONO, FONT_SERIF, FONT_UI, PALETTE, sec } from "../timelineData";

const useSceneFade = (durationInFrames: number, fadeIn = 6, fadeOut = 8) => {
  const frame = useCurrentFrame();
  const enter = fadeIn > 0 ? interpolate(frame, [0, fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const exit =
    fadeOut > 0
      ? interpolate(frame, [durationInFrames - fadeOut, durationInFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  return enter * exit;
};

/* ============================================================================
 * DOC SCENE 1: HOOK (0.00s - 4.55s)
 * "Ton business est sur Facebook ? Alors il pourrait disparaître du jour au lendemain."
 * ============================================================================ */
export const DocScene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(4.55);
  const opacity = useSceneFade(duration, 3, 6);

  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 175 } });
  const dangerAt = sec(1.72);
  const isDanger = frame >= dangerAt;
  const dangerAge = Math.max(0, frame - dangerAt);

  const stampIn = spring({
    frame: Math.max(0, frame - sec(1.85)),
    fps,
    config: { damping: 12, stiffness: 250, mass: 0.7 },
  });

  const glitchIntensity = interpolate(frame, [dangerAt, dangerAt + 5, sec(3.2), sec(4.3)], [0, 1, 0.9, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const jitterX = isDanger ? Math.sin(frame * 4.2) * 8 * glitchIntensity : 0;
  const jitterY = isDanger ? Math.cos(frame * 5.7) * 4 * glitchIntensity : 0;
  const cardDissolve = interpolate(frame, [sec(2.5), sec(4.2)], [1, 0.22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <CinemaBackdrop
        photo="doc-01-entrepreneur.jpg"
        broll="smartphone"
        brollOpacity={0.28}
        photoOpacity={0.86}
        kenBurnsStart={1.03}
        kenBurnsEnd={1.13}
        filter={
          isDanger
            ? "contrast(1.2) saturate(0.55) brightness(0.58)"
            : "contrast(1.12) saturate(0.88) brightness(0.72)"
        }
        tintColor={isDanger ? "#450A0A" : "#081226"}
        tintOpacity={isDanger ? 0.34 : 0.24}
        durationInFrames={duration}
      />

      {isDanger ? <CrtGlitchOverlay intensity={glitchIntensity * 0.85} /> : null}

      <AbsoluteFill
        style={{
          padding: "120px 56px 280px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 34,
        }}
      >
        {/* Editorial Hook Headline */}
        <div style={{ textAlign: "center", opacity: cardIn }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 18px",
              borderRadius: 6,
              backgroundColor: isDanger ? "rgba(220, 38, 38, 0.24)" : "rgba(24, 119, 242, 0.22)",
              border: `1.5px solid ${isDanger ? "#F87171" : "#60A5FA"}`,
              marginBottom: 18,
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: isDanger ? "#FCA5A5" : "#BFDBFE",
              }}
            >
              {isDanger ? "● ALERTE CRITIQUE" : "● OBSERVATION TERRAIN"}
            </span>
          </div>

          <h1
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 60,
              fontWeight: 900,
              lineHeight: 1.08,
              color: "#FFFFFF",
              margin: 0,
              textTransform: "uppercase",
              textShadow: "0 10px 34px rgba(0,0,0,0.65)",
            }}
          >
            Ton business est sur{" "}
            <span style={{ color: isDanger ? "#EF4444" : "#3B82F6" }}>Facebook ?</span>
          </h1>
        </div>

        {/* 3D Perspective Facebook Business Page Card with Live Video Feed inside */}
        <div
          style={{
            position: "relative",
            width: 830,
            transform: `perspective(1100px) rotateY(${isDanger ? -2 : -6}deg) rotateX(3deg) translate(${jitterX}px, ${jitterY}px) scale(${interpolate(cardIn, [0, 1], [0.88, 1])})`,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(12, 18, 32, 0.92)",
              border: `2px solid ${isDanger ? "rgba(239, 68, 68, 0.6)" : "rgba(59, 130, 246, 0.45)"}`,
              borderRadius: 28,
              padding: 28,
              boxShadow: isDanger
                ? "0 30px 90px rgba(220, 38, 38, 0.35)"
                : "0 30px 90px rgba(0, 0, 0, 0.65)",
              opacity: cardDissolve,
              filter: isDanger ? `grayscale(${Math.min(0.9, dangerAge / 30)})` : undefined,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <FacebookLogo size={64} />
                <div>
                  <div style={{ fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 800, color: "#FFFFFF" }}>
                    Ma Boutique Pro
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: "#93C5FD", marginTop: 2 }}>
                    PAGE BUSINESS • 14,8K ABONNÉS
                  </div>
                </div>
              </div>
              <div
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  backgroundColor: isDanger ? "rgba(239,68,68,0.22)" : "rgba(16,185,129,0.2)",
                  fontFamily: FONT_MONO,
                  fontSize: 17,
                  fontWeight: 700,
                  color: isDanger ? "#FCA5A5" : "#6EE7B7",
                }}
              >
                {isDanger ? "ERREUR 404" : "EN LIGNE"}
              </div>
            </div>

            {/* Live Video B-roll Inside the Social Card */}
            <div
              style={{
                height: 220,
                borderRadius: 18,
                overflow: "hidden",
                position: "relative",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {BROLL_AVAILABLE.smartphone ? (
                <Loop durationInFrames={BROLL_FRAMES.smartphone}>
                  <OffthreadVideo
                    muted
                    src={staticFile("broll/smartphone.mp4")}
                    style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.72 }}
                  />
                </Loop>
              ) : null}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, transparent 30%, rgba(8,12,22,0.85) 100%)",
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  padding: "16px 20px",
                }}
              >
                <span style={{ fontFamily: FONT_UI, fontSize: 21, fontWeight: 700, color: "#F8FAFC" }}>
                  Catalogue produits & commandes clients
                </span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: "#94A3B8" }}>
                  fb.com/boutique
                </span>
              </div>
            </div>
          </div>

          {/* Red Ink Stamp on Danger */}
          {frame >= sec(1.85) ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  transform: `rotate(-8deg) scale(${interpolate(stampIn, [0, 1], [1.9, 1])})`,
                  opacity: stampIn,
                  backgroundColor: "rgba(185, 28, 28, 0.94)",
                  border: "4px solid #FCA5A5",
                  borderRadius: 16,
                  padding: "18px 40px",
                  boxShadow: "0 20px 60px rgba(220, 38, 38, 0.7)",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <AlertTriangle size={42} color="#FFFFFF" strokeWidth={2.6} />
                <span style={{ fontFamily: FONT_DISPLAY, fontSize: 38, fontWeight: 900, color: "#FFFFFF", letterSpacing: "0.08em" }}>
                  SUSPENDU
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Torn Paper Headline below */}
        <TornPaperBanner
          enterFrame={sec(1.9)}
          title="IL POURRAIT DISPARAÎTRE"
          subtitle="DU JOUR AU LENDEMAIN"
          bg="#DC2626"
          tilt={-1.2}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DOC SCENE 2: GABON FEB 2026 BREAKING NEWS + MAP + PRESS (4.55s - 12.50s)
 * ============================================================================ */
export const DocScene2GabonNews: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(12.5 - 4.55);
  const opacity = useSceneFade(duration, 6, 8);

  const cutFrame = sec(2.35); // ~6.9s global
  const isCut = frame >= cutFrame;
  const phaseB = frame >= sec(4.1); // ~8.65s global (Facebook, TikTok, Instagram, YouTube)

  const tickerShift = -(frame * 4.5) % 1200;

  const mapFadeOut = interpolate(frame, [sec(3.85), sec(4.35)], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const phaseBIn = spring({
    frame: Math.max(0, frame - sec(4.1)),
    fps,
    config: { damping: 16, stiffness: 180 },
  });

  const platforms = [
    { name: "Facebook", cue: sec(4.15), Logo: FacebookLogo },
    { name: "TikTok", cue: sec(4.8), Logo: TikTokLogo },
    { name: "Instagram", cue: sec(5.45), Logo: InstagramLogo },
    { name: "YouTube", cue: sec(6.25), Logo: YouTubeLogo },
  ];

  return (
    <AbsoluteFill style={{ opacity }}>
      <CinemaBackdrop
        photo="doc-02-libreville-dusk.jpg"
        broll="city-night"
        brollOpacity={0.34}
        photoOpacity={0.8}
        kenBurnsStart={1.0}
        kenBurnsEnd={1.12}
        filter={
          isCut
            ? "contrast(1.18) saturate(0.6) brightness(0.55)"
            : "contrast(1.1) saturate(0.85) brightness(0.66)"
        }
        tintColor={isCut ? "#450A0A" : "#081426"}
        tintOpacity={isCut ? 0.36 : 0.25}
        durationInFrames={duration}
      />

      {isCut && frame < cutFrame + 16 ? <CrtGlitchOverlay intensity={0.75} /> : null}

      <AbsoluteFill
        style={{
          padding: "118px 54px 280px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 20,
        }}
      >
        {/* Breaking News TV Ticker */}
        <div
          style={{
            width: 900,
            borderRadius: 10,
            overflow: "hidden",
            border: "1.5px solid rgba(239, 68, 68, 0.6)",
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            display: "flex",
            alignItems: "center",
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.55)",
          }}
        >
          <div
            style={{
              backgroundColor: "#DC2626",
              padding: "12px 20px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexShrink: 0,
            }}
          >
            <GabonFlagBadge />
            <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.06em" }}>
              FLASH INFO
            </span>
          </div>
          <div style={{ flex: 1, overflow: "hidden", whiteSpace: "nowrap", padding: "0 16px" }}>
            <div
              style={{
                display: "inline-block",
                transform: `translateX(${tickerShift}px)`,
                fontFamily: FONT_MONO,
                fontSize: 17,
                fontWeight: 700,
                color: "#FCA5A5",
                letterSpacing: "0.06em",
              }}
            >
              17 FÉVRIER 2026 • HAC GABON : SUSPENSION IMMÉDIATE DES RÉSEAUX SOCIAUX • FACEBOOK, TIKTOK, INSTAGRAM, YOUTUBE BLOQUÉS • 17 FÉVRIER 2026 • HAC GABON : SUSPENSION IMMÉDIATE •
            </div>
          </div>
        </div>

        {/* Phase A (0 - 4.3s): Cartographic Gabon Map + First Press Clipping */}
        {mapFadeOut > 0.02 ? (
          <div
            style={{
              width: 900,
              opacity: mapFadeOut,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <GabonMap cutFrame={cutFrame} />

            <div style={{ width: 880, marginTop: -54 }}>
              <NewsClipping
                outlet="TV5MONDE · AFRICANEWS"
                dateLabel="17 FÉV. 2026"
                tag="DÉPÊCHE"
                tiltDeg={-1.2}
                enterFrame={sec(1.4)}
                headline={
                  <>
                    La HAC ordonne la{" "}
                    <HighlighterMark startFrame={sec(2.35)} duration={16} color="rgba(239, 68, 68, 0.34)">
                      suspension immédiate des réseaux sociaux
                    </HighlighterMark>{" "}
                    au Gabon
                  </>
                }
                subline="Coupure annoncée « jusqu'à nouvel ordre » sur l'ensemble du territoire national."
              />
            </div>
          </div>
        ) : null}

        {/* Phase B (4.1s - 7.95s): Press Clippings Collage + 4 Platform Evidence Cards with SVG Red Cross */}
        {phaseB ? (
          <div
            style={{
              position: "absolute",
              top: 198,
              left: 90,
              right: 90,
              display: "flex",
              flexDirection: "column",
              gap: 20,
              opacity: phaseBIn,
            }}
          >
            {/* Stacked News Clippings */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <NewsClipping
                outlet="TV5MONDE · AFRICANEWS"
                dateLabel="17 FÉV. 2026"
                tag="ARCHIVE PRESSE"
                tiltDeg={-1.1}
                enterFrame={sec(4.1)}
                headline={
                  <>
                    Suspension immédiate des plateformes :{" "}
                    <HighlighterMark startFrame={sec(4.3)} duration={14} color="rgba(239, 68, 68, 0.32)">
                      Facebook, TikTok, Instagram et YouTube
                    </HighlighterMark>
                  </>
                }
              />

              <NewsClipping
                outlet="DIRECT INFOS GABON"
                dateLabel="BILAN 2026"
                tag="IMPACT ÉCO"
                badgeColor="#1E293B"
                tiltDeg={1.4}
                enterFrame={sec(4.65)}
                headline={
                  <>
                    248 jours de blocage :{" "}
                    <HighlighterMark startFrame={sec(4.95)} duration={16} color="rgba(245, 158, 11, 0.38)">
                      e-commerçants et créateurs privés de leur audience
                    </HighlighterMark>
                  </>
                }
              />
            </div>

            {/* 2x2 Platforms Struck Out with Hand-Drawn Red SVG X */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginTop: 6 }}>
              {platforms.map(({ name, cue, Logo }) => {
                const pAge = Math.max(0, frame - cue);
                const visible = frame >= cue;
                const pop = spring({ frame: pAge, fps, config: { damping: 14, stiffness: 220 } });
                const strikeProgress = interpolate(pAge, [6, 16], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });

                return (
                  <div
                    key={name}
                    style={{
                      position: "relative",
                      opacity: visible ? pop : 0,
                      transform: `scale(${interpolate(pop, [0, 1], [0.88, 1])})`,
                      backgroundColor: "rgba(24, 12, 18, 0.92)",
                      border: "2px solid rgba(239, 68, 68, 0.55)",
                      borderRadius: 18,
                      padding: "20px 22px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      boxShadow: "0 16px 38px rgba(0, 0, 0, 0.45)",
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <div style={{ filter: "grayscale(0.65) brightness(0.85)" }}>
                        <Logo size={54} />
                      </div>
                      <span style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color: "#E2E8F0" }}>
                        {name}
                      </span>
                    </div>

                    {/* Animated Hand-drawn Red SVG X */}
                    <svg width="46" height="46" viewBox="0 0 46 46">
                      <line
                        x1="8"
                        y1="8"
                        x2="38"
                        y2="38"
                        stroke="#EF4444"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray="44"
                        strokeDashoffset={44 * (1 - Math.min(1, strikeProgress * 2))}
                      />
                      <line
                        x1="38"
                        y1="8"
                        x2="8"
                        y2="38"
                        stroke="#EF4444"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray="44"
                        strokeDashoffset={44 * (1 - Math.max(0, (strikeProgress - 0.5) * 2))}
                      />
                    </svg>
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
 * DOC SCENE 3: IMAGINE... YEARS OF GROWTH -> SUDDEN BLACKOUT (12.50s - 21.75s)
 * ============================================================================ */
export const DocScene3Imagine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(21.75 - 12.5);
  const opacity = useSceneFade(duration, 6, 8);

  const imagineOnly = frame < sec(1.05);
  const imagineIn = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });

  const crashAt = sec(6.65); // 19.15s global
  const crashed = frame >= crashAt;
  const crashSpring = spring({
    frame: Math.max(0, frame - crashAt),
    fps,
    config: { damping: 12, stiffness: 240 },
  });

  const communityVal = crashed
    ? 0
    : Math.round(interpolate(frame, [sec(1.1), sec(3.4)], [0, 15400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  const productsVal = crashed
    ? 0
    : Math.round(interpolate(frame, [sec(3.7), sec(4.9)], [0, 320], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  const clientsVal = crashed
    ? 0
    : Math.round(interpolate(frame, [sec(4.8), sec(6.2)], [0, 4850], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));

  const curveDraw = interpolate(frame, [sec(1.1), sec(6.2)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (imagineOnly) {
    return (
      <AbsoluteFill style={{ opacity }}>
        <CinemaBackdrop
          broll="business"
          brollOpacity={0.42}
          filter="grayscale(1) contrast(1.3) brightness(0.42)"
          durationInFrames={duration}
        />
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 180 }}>
          <div style={{ transform: `scale(${interpolate(imagineIn, [0, 1], [0.8, 1.04])})`, opacity: imagineIn, textAlign: "center" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: "#38BDF8", letterSpacing: "0.2em", marginBottom: 12 }}>
              SCÉNARIO RÉEL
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
      {/* Backdrop cuts sharply from business analytics to server blackout on crash */}
      {crashed ? (
        <CinemaBackdrop
          photo="doc-03-server-blackout.jpg"
          broll="server"
          brollOpacity={0.34}
          photoOpacity={0.85}
          kenBurnsStart={1.08}
          kenBurnsEnd={1.16}
          filter="contrast(1.25) saturate(0.8) brightness(0.55)"
          tintColor="#7F1D1D"
          tintOpacity={0.42}
          durationInFrames={duration}
        />
      ) : (
        <CinemaBackdrop
          broll="business"
          brollOpacity={0.42}
          kenBurnsStart={1.0}
          kenBurnsEnd={1.08}
          filter="contrast(1.12) saturate(0.72) brightness(0.48)"
          tintColor="#081426"
          tintOpacity={0.38}
          durationInFrames={duration}
        />
      )}

      {crashed && frame < crashAt + 15 ? <CrtGlitchOverlay intensity={0.9} /> : null}

      <AbsoluteFill
        style={{
          padding: "120px 56px 280px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        {/* Top Archival Video + Polaroid Metrics */}
        <div
          style={{
            width: 900,
            borderRadius: 24,
            overflow: "hidden",
            border: `2px solid ${crashed ? "rgba(239,68,68,0.65)" : "rgba(56,189,248,0.35)"}`,
            backgroundColor: "rgba(10, 16, 28, 0.88)",
            boxShadow: "0 24px 70px rgba(0, 0, 0, 0.6)",
          }}
        >
          {/* Live B-Roll Archival Monitor Strip */}
          <div style={{ height: 280, position: "relative", overflow: "hidden" }}>
            {BROLL_AVAILABLE[crashed ? "server" : "business"] ? (
              <Loop durationInFrames={BROLL_FRAMES[crashed ? "server" : "business"]}>
                <OffthreadVideo
                  muted
                  src={staticFile(`broll/${crashed ? "server" : "business"}.mp4`)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    filter: crashed ? "grayscale(0.7) contrast(1.3) sepia(0.3) hue-rotate(-30deg)" : "contrast(1.08) brightness(0.78)",
                  }}
                />
              </Loop>
            ) : null}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, rgba(6,10,18,0.3) 0%, rgba(10,16,28,0.92) 100%)",
                padding: "20px 26px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 16,
                    fontWeight: 700,
                    padding: "6px 12px",
                    borderRadius: 6,
                    backgroundColor: crashed ? "rgba(220,38,38,0.85)" : "rgba(15,23,42,0.85)",
                    color: "#FFFFFF",
                  }}
                >
                  {crashed ? "● SIGNAL PERDU" : "● TRAJECTOIRE SUR 3 ANS"}
                </span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: "#CBD5E1" }}>
                  {crashed ? "ERR_CONNECTION_REFUSED" : "AN 1 → AN 3"}
                </span>
              </div>

              {/* 3 Metrics Row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                {[
                  { label: "Communauté", val: communityVal.toLocaleString("fr-FR"), cue: sec(1.1) },
                  { label: "Produits publiés", val: productsVal.toLocaleString("fr-FR"), cue: sec(3.65) },
                  { label: "Clients fidèles", val: clientsVal.toLocaleString("fr-FR"), cue: sec(4.75) },
                ].map((m) => (
                  <div
                    key={m.label}
                    style={{
                      backgroundColor: crashed ? "rgba(38,12,16,0.9)" : "rgba(15,23,42,0.85)",
                      border: `1.5px solid ${crashed ? "#EF4444" : "rgba(255,255,255,0.14)"}`,
                      borderRadius: 14,
                      padding: "14px 16px",
                      opacity: frame >= m.cue ? 1 : 0.25,
                    }}
                  >
                    <div style={{ fontFamily: FONT_UI, fontSize: 17, fontWeight: 600, color: "#94A3B8" }}>
                      {m.label}
                    </div>
                    <div
                      style={{
                        fontFamily: FONT_DISPLAY,
                        fontSize: 38,
                        fontWeight: 900,
                        color: crashed ? "#EF4444" : "#34D399",
                        fontVariantNumeric: "tabular-nums",
                        marginTop: 4,
                      }}
                    >
                      {m.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Vox-Style Editorial Chart */}
          <div style={{ padding: "22px 26px", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 26, fontWeight: 800, color: "#FFFFFF" }}>
                {crashed ? "Effondrement de l'accès client" : "Croissance de ton audience"}
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: crashed ? "#FCA5A5" : "#6EE7B7" }}>
                {crashed ? "-100 %" : "+340 %"}
              </span>
            </div>

            <svg width="100%" height="230" viewBox="0 0 840 230">
              {[45, 105, 165].map((y) => (
                <line key={y} x1="0" y1={y} x2="840" y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
              ))}
              {!crashed ? (
                <path
                  d="M 15 200 C 140 188, 260 152, 380 124 C 520 92, 660 44, 815 18"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="920"
                  strokeDashoffset={920 * (1 - curveDraw)}
                />
              ) : (
                <>
                  <path
                    d="M 15 200 C 140 188, 260 152, 380 124 C 490 96, 560 54, 620 26 L 642 204 L 825 204"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="642" cy="204" r="10" fill="#EF4444" />
                </>
              )}
            </svg>

            {/* Blackout Lock Overlay on Crash */}
            {crashed ? (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: "rgba(18, 4, 8, 0.78)",
                  backdropFilter: "blur(5px)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  opacity: crashSpring,
                }}
              >
                <div
                  style={{
                    width: 86,
                    height: 86,
                    borderRadius: "50%",
                    backgroundColor: "rgba(239, 68, 68, 0.24)",
                    border: "3px solid #EF4444",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${interpolate(crashSpring, [0, 1], [1.4, 1])})`,
                  }}
                >
                  <Lock size={42} color="#FCA5A5" />
                </div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 36, fontWeight: 900, color: "#FFFFFF" }}>
                  0 CLIENT JOIGNABLE
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: "#FCA5A5", letterSpacing: "0.06em" }}>
                  TU NE PEUX PLUS LES JOINDRE
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
