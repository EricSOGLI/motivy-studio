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
import { BadgeCheck, Calendar, Code2, Globe, MessageSquare, Send, Smartphone, Sparkles } from "lucide-react";
import { BROLL_AVAILABLE, BROLL_FRAMES } from "../brollManifest";
import { CinemaBackdrop, HighlighterMark } from "../components/CinemaOverlays";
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
 * DOC SCENE 7: CINEMA LETTERBOX MANIFESTO (44.35s - 47.65s)
 * ============================================================================ */
export const DocScene7Manifesto: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(47.65 - 44.35);
  const opacity = useSceneFade(duration, 5, 8);

  const barH = interpolate(frame, [0, 12], [0, 92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, duration], [0.97, 1.05]);
  const line1 = spring({ frame, fps, config: { damping: 14, stiffness: 205 } });
  const line2 = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 205 } });
  const line3 = spring({ frame: Math.max(0, frame - 32), fps, config: { damping: 13, stiffness: 215 } });

  return (
    <AbsoluteFill style={{ opacity }}>
      <CinemaBackdrop
        photo="doc-02-libreville-dusk.jpg"
        broll="business"
        brollOpacity={0.28}
        photoOpacity={0.52}
        kenBurnsStart={1.06}
        kenBurnsEnd={1.15}
        filter="contrast(1.25) saturate(0.55) sepia(0.35) brightness(0.42)"
        tintColor="#451A03"
        tintOpacity={0.48}
        durationInFrames={duration}
      />

      {/* Top & Bottom 2.39:1 Cinema Letterbox Bars (92px so Captions at bottom:110px stay clear) */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: barH, backgroundColor: "#000000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: barH, backgroundColor: "#000000" }} />

      <AbsoluteFill
        style={{
          padding: "120px 64px 280px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${zoom})`,
            textAlign: "center",
            maxWidth: 920,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: PALETTE.gold, letterSpacing: "0.2em" }}>
            LE PRINCIPE FONDAMENTAL
          </div>

          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 64,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.08,
              opacity: line1,
              transform: `translateY(${interpolate(line1, [0, 1], [24, 0])}px)`,
            }}
          >
            Ne construis pas ton business
          </div>

          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 52,
              fontWeight: 800,
              color: "#E2E8F0",
              lineHeight: 1.12,
              opacity: line2,
              transform: `translateY(${interpolate(line2, [0, 1], [20, 0])}px)`,
            }}
          >
            SUR UN TERRAIN
          </div>

          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 58,
              fontWeight: 900,
              lineHeight: 1.18,
              opacity: line3,
              transform: `scale(${interpolate(line3, [0, 1], [0.92, 1])})`,
            }}
          >
            <HighlighterMark startFrame={38} duration={18} color="rgba(251, 191, 36, 0.32)" textColor="#FBBF24">
              QUE TU NE POSSÈDES PAS.
            </HighlighterMark>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DOC SCENE 8: DIRECTOR / DEVELOPER LOWER-THIRD INTRO (47.65s - 59.35s)
 * ============================================================================ */
export const DocScene8DirectorProfile: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(59.35 - 47.65);
  const opacity = useSceneFade(duration, 6, 8);

  const cardIn = spring({ frame, fps, config: { damping: 15, stiffness: 180 } });
  const barGrow = interpolate(frame, [4, 24], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chip1 = spring({ frame: Math.max(0, frame - sec(2.5)), fps, config: { damping: 14, stiffness: 210 } });
  const chip2 = spring({ frame: Math.max(0, frame - sec(3.45)), fps, config: { damping: 14, stiffness: 210 } });

  const offerAt = sec(5.8); // 53.45s global
  const showOffer = frame >= offerAt;
  const offerIn = spring({ frame: Math.max(0, frame - offerAt), fps, config: { damping: 15, stiffness: 185 } });
  const pulseDot = 0.6 + 0.4 * Math.sin(frame / 5);

  return (
    <AbsoluteFill style={{ opacity }}>
      <CinemaBackdrop
        photo="doc-03-server-blackout.jpg"
        broll="coding"
        brollOpacity={0.56}
        photoOpacity={0.38}
        kenBurnsStart={1.02}
        kenBurnsEnd={1.1}
        filter="hue-rotate(155deg) contrast(1.16) saturate(1.1) brightness(0.5)"
        tintColor="#041E2B"
        tintOpacity={0.42}
        durationInFrames={duration}
      />

      <AbsoluteFill
        style={{
          padding: "120px 56px 280px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 26,
        }}
      >
        {/* Documentary Live Studio Monitor + Lower-Third Profile */}
        <div
          style={{
            width: 900,
            borderRadius: 26,
            overflow: "hidden",
            backgroundColor: "rgba(10, 17, 32, 0.92)",
            border: "2px solid rgba(56, 189, 248, 0.36)",
            boxShadow: "0 28px 80px rgba(0, 0, 0, 0.62)",
            opacity: cardIn,
            transform: `translateY(${interpolate(cardIn, [0, 1], [34, 0])}px)`,
          }}
        >
          {/* Live B-roll Studio Code/Analytics Strip */}
          <div style={{ height: 220, position: "relative", overflow: "hidden" }}>
            {BROLL_AVAILABLE.coding ? (
              <Loop durationInFrames={BROLL_FRAMES.coding}>
                <OffthreadVideo
                  muted
                  src={staticFile("broll/coding.mp4")}
                  style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.72 }}
                />
              </Loop>
            ) : null}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, rgba(8,14,26,0.25) 0%, rgba(10,17,32,0.96) 100%)",
                padding: "18px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  fontWeight: 700,
                  padding: "6px 12px",
                  borderRadius: 6,
                  backgroundColor: "rgba(6, 26, 22, 0.92)",
                  border: "1px solid #34D399",
                  color: "#6EE7B7",
                }}
              >
                ● INTERVENANT EXPERT
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: "#94A3B8" }}>
                FULL STACK ENGINEERING
              </span>
            </div>
          </div>

          {/* Netflix / Bloomberg Lower-Third Bar */}
          <div style={{ padding: "24px 32px 30px", display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              {/* Vertical Animated Emerald Accent Line */}
              <div
                style={{
                  width: 8,
                  height: `${barGrow}%`,
                  minHeight: 92,
                  borderRadius: 99,
                  background: "linear-gradient(180deg, #10B981, #06B6D4)",
                  boxShadow: "0 0 20px rgba(16,185,129,0.5)",
                }}
              />

              {/* ES Monogram */}
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #10B981, #06B6D4)",
                  padding: 4,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    backgroundColor: "#0B1324",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT_DISPLAY,
                    fontSize: 36,
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  MS
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 48, fontWeight: 900, color: "#FFFFFF" }}>
                    STUDIO CRÉATEUR
                  </span>
                  <BadgeCheck size={34} color="#34D399" />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
                  <Code2 size={22} color="#38BDF8" />
                  <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: "#93C5FD" }}>
                    DÉVELOPPEUR FULL STACK
                  </span>
                </div>
              </div>
            </div>

            {/* 2 Specialization Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div
                style={{
                  opacity: chip1,
                  transform: `translateY(${interpolate(chip1, [0, 1], [16, 0])}px)`,
                  padding: "16px 20px",
                  borderRadius: 14,
                  backgroundColor: "rgba(16, 185, 129, 0.14)",
                  border: "1.5px solid rgba(52, 211, 153, 0.42)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <Globe size={26} color="#34D399" />
                <span style={{ fontFamily: FONT_UI, fontSize: 23, fontWeight: 800, color: "#FFFFFF" }}>
                  Sites Web Pro
                </span>
              </div>

              <div
                style={{
                  opacity: chip2,
                  transform: `translateY(${interpolate(chip2, [0, 1], [16, 0])}px)`,
                  padding: "16px 20px",
                  borderRadius: 14,
                  backgroundColor: "rgba(6, 182, 212, 0.14)",
                  border: "1.5px solid rgba(34, 211, 238, 0.42)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <Smartphone size={26} color="#22D3EE" />
                <span style={{ fontFamily: FONT_UI, fontSize: 23, fontWeight: 800, color: "#FFFFFF" }}>
                  Applications Mobiles
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Availability Dossier Card */}
        {showOffer ? (
          <div
            style={{
              width: 900,
              borderRadius: 24,
              padding: "28px 34px",
              background: "linear-gradient(135deg, rgba(16,185,129,0.22), rgba(6,182,212,0.18))",
              border: "2px solid rgba(52, 211, 153, 0.6)",
              boxShadow: "0 22px 60px rgba(16,185,129,0.24)",
              opacity: offerIn,
              transform: `translateY(${interpolate(offerIn, [0, 1], [32, 0])}px)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Calendar size={24} color={PALETTE.gold} />
                <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: PALETTE.gold, letterSpacing: "0.08em" }}>
                  CETTE SEMAINE
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "7px 16px",
                  borderRadius: 99,
                  backgroundColor: "rgba(16,185,129,0.24)",
                  border: "1px solid #34D399",
                }}
              >
                <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#34D399", opacity: pulseDot }} />
                <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#6EE7B7" }}>
                  PLACES OUVERTES
                </span>
              </div>
            </div>

            <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.15, marginBottom: 14 }}>
              Accompagnement & Transformation Digitale
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              {["Entrepreneurs", "Entreprises", "Solutions Sur-Mesure"].map((tag) => (
                <span
                  key={tag}
                  style={{
                    padding: "8px 18px",
                    borderRadius: 10,
                    backgroundColor: "rgba(255,255,255,0.09)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    fontFamily: FONT_UI,
                    fontSize: 20,
                    fontWeight: 700,
                    color: "#F1F5F9",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DOC SCENE 9: CALL TO ACTION — COMMENTE BESOIN (59.35s - 64.00s)
 * ============================================================================ */
export const DocScene9Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(64.0 - 59.35);
  const opacity = useSceneFade(duration, 5, 0);

  const heroIn = spring({ frame, fps, config: { damping: 12, stiffness: 205 } });
  const boxIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 15, stiffness: 185 } });

  const word = "BESOIN";
  const typedCount = Math.min(
    word.length,
    Math.max(0, Math.floor(interpolate(frame, [20, 44], [0, word.length + 0.99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))),
  );
  const typedText = word.slice(0, typedCount);

  const sent = frame >= 50;
  const replyIn = spring({ frame: Math.max(0, frame - 54), fps, config: { damping: 14, stiffness: 210 } });
  const sheenPos = interpolate(frame % 46, [0, 30], [-140, 140], { extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(frame / 7) * 0.022;

  return (
    <AbsoluteFill style={{ opacity }}>
      <CinemaBackdrop
        broll="smartphone"
        brollOpacity={0.44}
        kenBurnsStart={1.03}
        kenBurnsEnd={1.1}
        filter="contrast(1.18) saturate(0.75) brightness(0.42)"
        tintColor="#022C22"
        tintOpacity={0.5}
        durationInFrames={duration}
      />

      <AbsoluteFill
        style={{
          padding: "120px 60px 280px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 34,
        }}
      >
        <div style={{ textAlign: "center", opacity: heroIn }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 22px",
              borderRadius: 99,
              backgroundColor: "rgba(251, 191, 36, 0.18)",
              border: "1.5px solid rgba(251, 191, 36, 0.55)",
              marginBottom: 16,
            }}
          >
            <Sparkles size={20} color={PALETTE.gold} />
            <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, color: "#FDE68A", letterSpacing: "0.08em" }}>
              PASSE À L'ACTION MAINTENANT
            </span>
          </div>

          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 900, color: "#FFFFFF", margin: 0 }}>
            Commente le mot
          </h2>
        </div>

        {/* Hero Glowing Button */}
        <div
          style={{
            position: "relative",
            transform: `scale(${interpolate(heroIn, [0, 1], [0.76, 1]) * pulse})`,
            opacity: heroIn,
            padding: "32px 76px",
            borderRadius: 28,
            background: "linear-gradient(135deg, #10B981 0%, #059669 50%, #06B6D4 100%)",
            border: "3px solid #A7F3D0",
            boxShadow: "0 24px 80px rgba(16, 185, 129, 0.58)",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -40,
              bottom: -40,
              left: `${sheenPos}%`,
              width: 110,
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
              transform: "skewX(-24deg)",
            }}
          />
          <MessageSquare size={52} color="#022C22" strokeWidth={2.6} />
          <span style={{ fontFamily: FONT_DISPLAY, fontSize: 78, fontWeight: 900, color: "#022C22", letterSpacing: "0.08em" }}>
            BESOIN
          </span>
        </div>

        {/* Comment Input + Creator Reply */}
        <div style={{ width: 860, display: "flex", flexDirection: "column", gap: 18, opacity: boxIn }}>
          <div
            style={{
              backgroundColor: "rgba(12, 19, 34, 0.94)",
              border: "2px solid rgba(255, 255, 255, 0.18)",
              borderRadius: 20,
              padding: "18px 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: "50%",
                  backgroundColor: "rgba(255,255,255,0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT_MONO,
                  fontSize: 19,
                  fontWeight: 700,
                  color: "#E2E8F0",
                }}
              >
                TOI
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 32, fontWeight: 800, color: "#FFFFFF", letterSpacing: "0.08em" }}>
                {typedText}
                {!sent && frame % 12 < 6 ? <span style={{ color: "#34D399", marginLeft: 3 }}>|</span> : null}
              </div>
            </div>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                backgroundColor: sent ? "#10B981" : "#3B82F6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Send size={26} color="#FFFFFF" />
            </div>
          </div>

          {sent ? (
            <div
              style={{
                backgroundColor: "rgba(16, 185, 129, 0.18)",
                border: "2px solid rgba(52, 211, 153, 0.6)",
                borderRadius: 20,
                padding: "22px 26px",
                display: "flex",
                alignItems: "center",
                gap: 18,
                opacity: replyIn,
                transform: `translateY(${interpolate(replyIn, [0, 1], [18, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #10B981, #06B6D4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT_DISPLAY,
                  fontSize: 24,
                  fontWeight: 900,
                  color: "#022C22",
                  flexShrink: 0,
                }}
              >
                MS
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>
                    Studio Créateur
                  </span>
                  <BadgeCheck size={22} color="#34D399" />
                  <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: "#6EE7B7", fontWeight: 700 }}>
                    • À L'INSTANT
                  </span>
                </div>
                <div style={{ fontFamily: FONT_UI, fontSize: 22, fontWeight: 600, color: "#E2E8F0", marginTop: 4 }}>
                  Je prends contact avec toi pour discuter de ton projet !
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, letterSpacing: "0.12em", color: "#94A3B8" }}>
          STUDIO CRÉATEUR • DÉVELOPPEUR FULL STACK
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
