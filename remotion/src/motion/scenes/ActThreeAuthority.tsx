import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BadgeCheck,
  Calendar,
  Code2,
  Globe,
  MessageSquare,
  Send,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { FONT_DISPLAY, FONT_UI, PALETTE, sec } from "../timelineData";

const useSceneOpacity = (durationInFrames: number, fadeIn = 8, fadeOut = 8) => {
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
 * SCENE 7: POWER MANIFESTO QUOTE (44.35s - 47.65s)
 * "Ne construis pas ton business sur un terrain que tu ne possèdes pas."
 * ============================================================================ */
export const Scene7Quote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(47.65 - 44.35);
  const opacity = useSceneOpacity(duration, 6, 8);

  const zoom = interpolate(frame, [0, duration], [0.97, 1.05]);
  const line1 = spring({ frame, fps, config: { damping: 14, stiffness: 210 } });
  const line2 = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 14, stiffness: 210 } });
  const line3 = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 14, stiffness: 210 } });
  const line4 = spring({ frame: Math.max(0, frame - 40), fps, config: { damping: 13, stiffness: 220 } });
  const underlineW = interpolate(frame, [46, 68], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        opacity,
        padding: "130px 72px 300px",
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
          gap: 14,
        }}
      >
        {/* Oversized Gold Quote Mark */}
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 136,
            lineHeight: 0.65,
            fontWeight: 900,
            color: PALETTE.gold,
            opacity: 0.45,
            marginBottom: 12,
          }}
        >
          “
        </div>

        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 64,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.08,
            opacity: line1,
            transform: `translateY(${interpolate(line1, [0, 1], [28, 0])}px)`,
          }}
        >
          NE CONSTRUIS PAS
        </div>

        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 72,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.08,
            opacity: line2,
            transform: `translateY(${interpolate(line2, [0, 1], [28, 0])}px)`,
          }}
        >
          TON BUSINESS
        </div>

        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 56,
            fontWeight: 800,
            color: "#CBD5E1",
            lineHeight: 1.15,
            opacity: line3,
            transform: `translateY(${interpolate(line3, [0, 1], [24, 0])}px)`,
          }}
        >
          SUR UN TERRAIN
        </div>

        <div
          style={{
            position: "relative",
            display: "inline-block",
            marginTop: 8,
            opacity: line4,
            transform: `scale(${interpolate(line4, [0, 1], [0.9, 1])})`,
          }}
        >
          <span
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 62,
              fontWeight: 900,
              color: PALETTE.gold,
              textShadow: "0 0 40px rgba(251, 191, 36, 0.45)",
            }}
          >
            QUE TU NE POSSÈDES PAS.
          </span>
          <div
            style={{
              height: 8,
              width: `${underlineW}%`,
              margin: "12px auto 0",
              borderRadius: 99,
              background: "linear-gradient(90deg, #F59E0B, #FBBF24, #FDE68A)",
              boxShadow: "0 0 24px rgba(251, 191, 36, 0.65)",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 8: AUTHORITY INTRO — STUDIO CRÉATEUR (47.65s - 59.35s)
 * "Je suis développeur Full Stack spécialisé dans la création
 *  de sites web et d'applications mobiles.
 *  Cette semaine, j'ouvre quelques places pour accompagner des entrepreneurs
 *  et des entreprises dans leur transformation digitale."
 * ============================================================================ */
export const Scene8Authority: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(59.35 - 47.65);
  const opacity = useSceneOpacity(duration, 8, 8);

  const cardIn = spring({ frame, fps, config: { damping: 15, stiffness: 175 } });
  const chip1 = spring({ frame: Math.max(0, frame - sec(2.5)), fps, config: { damping: 14, stiffness: 210 } });
  const chip2 = spring({ frame: Math.max(0, frame - sec(3.45)), fps, config: { damping: 14, stiffness: 210 } });

  // Availability section reveals at 5.8s local (53.45s global: "Cette semaine...")
  const offerAt = sec(5.8);
  const showOffer = frame >= offerAt;
  const offerIn = spring({
    frame: Math.max(0, frame - offerAt),
    fps,
    config: { damping: 15, stiffness: 185 },
  });

  const ringRotate = (frame * 2.2) % 360;
  const pulseDot = 0.6 + 0.4 * Math.sin(frame / 5);

  return (
    <AbsoluteFill
      style={{
        opacity,
        padding: "130px 64px 310px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
      }}
    >
      {/* Premium Developer Profile Card */}
      <div
        style={{
          width: 900,
          borderRadius: 36,
          padding: "40px 42px",
          backgroundColor: "rgba(13, 21, 38, 0.92)",
          border: "2px solid rgba(56, 189, 248, 0.34)",
          boxShadow: "0 28px 80px rgba(6, 182, 212, 0.2)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          transform: `translateY(${interpolate(cardIn, [0, 1], [44, 0])}px) scale(${interpolate(cardIn, [0, 1], [0.92, 1])})`,
          opacity: cardIn,
        }}
      >
        {/* Monogram Avatar with Rotating Conic Gradient Ring */}
        <div
          style={{
            position: "relative",
            width: 148,
            height: 148,
            marginBottom: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: "conic-gradient(from 0deg, #10B981, #06B6D4, #6366F1, #10B981)",
              transform: `rotate(${ringRotate}deg)`,
              boxShadow: "0 0 36px rgba(6, 182, 212, 0.45)",
            }}
          />
          <div
            style={{
              position: "relative",
              width: 134,
              height: 134,
              borderRadius: "50%",
              backgroundColor: "#0B1324",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT_DISPLAY,
              fontSize: 52,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "0.04em",
            }}
          >
            MS
          </div>
          <div
            style={{
              position: "absolute",
              right: 2,
              bottom: 2,
              width: 42,
              height: 42,
              borderRadius: "50%",
              backgroundColor: "#0B1324",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BadgeCheck size={34} color="#34D399" fill="#064E3B" />
          </div>
        </div>

        {/* Name */}
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 58,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "0.02em",
          }}
        >
          STUDIO CRÉATEUR
        </div>

        {/* Role Pill */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            marginTop: 14,
            padding: "12px 26px",
            borderRadius: 99,
            backgroundColor: "rgba(99, 102, 241, 0.2)",
            border: "1.5px solid rgba(129, 140, 248, 0.5)",
          }}
        >
          <Code2 size={26} color="#A5B4FC" />
          <span
            style={{
              fontFamily: FONT_UI,
              fontSize: 26,
              fontWeight: 800,
              color: "#E0E7FF",
            }}
          >
            Développeur Full Stack
          </span>
        </div>

        {/* 2 Specialization Chips */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
            width: "100%",
            marginTop: 28,
          }}
        >
          <div
            style={{
              opacity: chip1,
              transform: `translateY(${interpolate(chip1, [0, 1], [18, 0])}px)`,
              padding: "20px 22px",
              borderRadius: 20,
              backgroundColor: "rgba(16, 185, 129, 0.14)",
              border: "1.5px solid rgba(52, 211, 153, 0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
            }}
          >
            <Globe size={28} color="#34D399" />
            <span style={{ fontFamily: FONT_UI, fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>
              Sites Web
            </span>
          </div>

          <div
            style={{
              opacity: chip2,
              transform: `translateY(${interpolate(chip2, [0, 1], [18, 0])}px)`,
              padding: "20px 22px",
              borderRadius: 20,
              backgroundColor: "rgba(6, 182, 212, 0.14)",
              border: "1.5px solid rgba(34, 211, 238, 0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
            }}
          >
            <Smartphone size={28} color="#22D3EE" />
            <span style={{ fontFamily: FONT_UI, fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>
              Apps Mobiles
            </span>
          </div>
        </div>
      </div>

      {/* Availability / Transformation Digitale Card */}
      {showOffer ? (
        <div
          style={{
            width: 900,
            borderRadius: 32,
            padding: "32px 38px",
            background: "linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(99, 102, 241, 0.2))",
            border: "2px solid rgba(52, 211, 153, 0.55)",
            boxShadow: "0 24px 60px rgba(16, 185, 129, 0.22)",
            opacity: offerIn,
            transform: `translateY(${interpolate(offerIn, [0, 1], [36, 0])}px) scale(${interpolate(offerIn, [0, 1], [0.94, 1])})`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Calendar size={26} color={PALETTE.gold} />
              <span
                style={{
                  fontFamily: FONT_UI,
                  fontSize: 23,
                  fontWeight: 800,
                  color: PALETTE.gold,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                CETTE SEMAINE
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 18px",
                borderRadius: 99,
                backgroundColor: "rgba(16, 185, 129, 0.22)",
                border: "1px solid #34D399",
              }}
            >
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  backgroundColor: "#34D399",
                  opacity: pulseDot,
                  boxShadow: "0 0 14px #34D399",
                }}
              />
              <span style={{ fontFamily: FONT_UI, fontSize: 20, fontWeight: 800, color: "#6EE7B7" }}>
                PLACES OUVERTES
              </span>
            </div>
          </div>

          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 38,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.18,
              marginBottom: 18,
            }}
          >
            Accompagnement & Transformation Digitale
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {["Entrepreneurs", "Entreprises", "Projets Sur-Mesure"].map((tag) => (
              <span
                key={tag}
                style={{
                  padding: "10px 20px",
                  borderRadius: 12,
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                  fontFamily: FONT_UI,
                  fontSize: 21,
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
  );
};

/* ============================================================================
 * SCENE 9: CALL TO ACTION — COMMENTE BESOIN (59.35s - 64.00s)
 * "Commente BESOIN et je prendrai contact avec toi pour discuter de ton projet."
 * ============================================================================ */
export const Scene9Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(64.0 - 59.35);
  const opacity = useSceneOpacity(duration, 6, 0);

  const heroIn = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });
  const boxIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 180 } });

  // Typing "BESOIN" from frame 24 to frame 48
  const fullWord = "BESOIN";
  const typedCount = Math.min(
    fullWord.length,
    Math.max(0, Math.floor(interpolate(frame, [22, 46], [0, fullWord.length + 0.99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))),
  );
  const typedText = fullWord.slice(0, typedCount);

  // Reply toast pops at frame 56 (~61.2s)
  const sent = frame >= 52;
  const replyIn = spring({ frame: Math.max(0, frame - 56), fps, config: { damping: 14, stiffness: 210 } });

  // Continuous sheen + gentle heartbeat pulse on CTA button
  const sheenPos = interpolate(frame % 48, [0, 32], [-140, 140], { extrapolateRight: "clamp" });
  const btnPulse = 1 + Math.sin(frame / 7) * 0.024;

  return (
    <AbsoluteFill
      style={{
        opacity,
        padding: "130px 64px 310px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 38,
      }}
    >
      {/* Top Prompt */}
      <div
        style={{
          textAlign: "center",
          opacity: heroIn,
          transform: `translateY(${interpolate(heroIn, [0, 1], [-24, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 24px",
            borderRadius: 99,
            backgroundColor: "rgba(251, 191, 36, 0.16)",
            border: "1.5px solid rgba(251, 191, 36, 0.5)",
            marginBottom: 20,
          }}
        >
          <Sparkles size={22} color={PALETTE.gold} />
          <span
            style={{
              fontFamily: FONT_UI,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.1em",
              color: "#FDE68A",
            }}
          >
            PASSE À L'ACTION MAINTENANT
          </span>
        </div>

        <h2
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 58,
            fontWeight: 900,
            color: "#FFFFFF",
            margin: 0,
            lineHeight: 1.1,
          }}
        >
          COMMENTE LE MOT
        </h2>
      </div>

      {/* Hero Glowing Pulsing CTA Pill */}
      <div
        style={{
          position: "relative",
          transform: `scale(${interpolate(heroIn, [0, 1], [0.75, 1]) * btnPulse})`,
          opacity: heroIn,
          padding: "36px 82px",
          borderRadius: 34,
          background: "linear-gradient(135deg, #10B981 0%, #059669 50%, #06B6D4 100%)",
          border: "3px solid #A7F3D0",
          boxShadow: "0 24px 80px rgba(16, 185, 129, 0.58), 0 0 120px rgba(6, 182, 212, 0.3)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Sheen Sweep */}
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
        <MessageSquare size={56} color="#022C22" strokeWidth={2.6} />
        <span
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 82,
            fontWeight: 900,
            color: "#022C22",
            letterSpacing: "0.08em",
          }}
        >
          BESOIN
        </span>
      </div>

      {/* Interactive Comment Box + Creator Reply Toast */}
      <div
        style={{
          width: 860,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          opacity: boxIn,
          transform: `translateY(${interpolate(boxIn, [0, 1], [32, 0])}px)`,
        }}
      >
        {/* Comment Input Bar */}
        <div
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            border: "2px solid rgba(255, 255, 255, 0.16)",
            borderRadius: 24,
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                backgroundColor: "rgba(255,255,255,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_UI,
                fontSize: 22,
                fontWeight: 800,
                color: "#CBD5E1",
              }}
            >
              TOI
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 34, fontWeight: 800, color: "#FFFFFF", letterSpacing: "0.08em" }}>
              {typedText}
              {!sent && frame % 12 < 6 ? (
                <span style={{ color: "#34D399", marginLeft: 3 }}>|</span>
              ) : null}
            </div>
          </div>

          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 18,
              backgroundColor: sent ? "#10B981" : "#3B82F6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: sent && frame < 60 ? "scale(0.9)" : "scale(1)",
              boxShadow: sent ? "0 0 24px rgba(16,185,129,0.55)" : "none",
            }}
          >
            <Send size={28} color="#FFFFFF" />
          </div>
        </div>

        {/* Reply Notification Card */}
        {sent ? (
          <div
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.16)",
              border: "2px solid rgba(52, 211, 153, 0.55)",
              borderRadius: 24,
              padding: "24px 28px",
              display: "flex",
              alignItems: "center",
              gap: 20,
              opacity: replyIn,
              transform: `translateY(${interpolate(replyIn, [0, 1], [20, 0])}px)`,
              boxShadow: "0 18px 46px rgba(16, 185, 129, 0.25)",
            }}
          >
            <div
              style={{
                width: 62,
                height: 62,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #10B981, #06B6D4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_DISPLAY,
                fontSize: 26,
                fontWeight: 900,
                color: "#022C22",
                flexShrink: 0,
              }}
            >
              MS
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontFamily: FONT_DISPLAY, fontSize: 25, fontWeight: 800, color: "#FFFFFF" }}>
                  Studio Créateur
                </span>
                <BadgeCheck size={22} color="#34D399" />
                <span style={{ fontFamily: FONT_UI, fontSize: 18, color: "#6EE7B7", fontWeight: 700 }}>
                  • À l'instant
                </span>
              </div>
              <div style={{ fontFamily: FONT_UI, fontSize: 23, fontWeight: 600, color: "#E2E8F0", marginTop: 4 }}>
                Je prends contact avec toi pour discuter de ton projet !
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Footer Signature */}
      <div
        style={{
          fontFamily: FONT_UI,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: "rgba(148, 163, 184, 0.85)",
          textTransform: "uppercase",
          marginTop: 8,
        }}
      >
        STUDIO CRÉATEUR • DÉVELOPPEUR FULL STACK
      </div>
    </AbsoluteFill>
  );
};
