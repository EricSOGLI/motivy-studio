import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AlertTriangle,
  Heart,
  Lock,
  Package,
  Radio,
  Users,
  WifiOff,
} from "lucide-react";
import {
  FacebookLogo,
  GabonFlagBadge,
  InstagramLogo,
  TikTokLogo,
  YouTubeLogo,
} from "../components/BrandIcons";
import { FONT_DISPLAY, FONT_UI, PALETTE, sec } from "../timelineData";

// Helper for smooth scene fade-in / fade-out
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
 * SCENE 1: HOOK (0.00s - 4.55s)
 * "Ton business est sur Facebook ? Alors il pourrait disparaître du jour au lendemain."
 * ============================================================================ */
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(4.55);
  const opacity = useSceneOpacity(duration, 4, 8);

  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
  const titleIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 190 } });

  // Danger beat starts at 1.72s (frame 52)
  const dangerStart = sec(1.72);
  const isDanger = frame >= dangerStart;
  const dangerFrame = Math.max(0, frame - dangerStart);

  const stampSpring = spring({
    frame: Math.max(0, frame - sec(1.85)),
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.7 },
  });

  // Glitch jitter between 1.72s and 3.4s
  const glitchIntensity = interpolate(
    frame,
    [dangerStart, dangerStart + 6, sec(3.1), sec(4.2)],
    [0, 1, 1, 0.3],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const jitterX = isDanger ? Math.sin(frame * 3.9) * 9 * glitchIntensity : 0;
  const jitterY = isDanger ? Math.cos(frame * 5.2) * 4 * glitchIntensity : 0;

  // Card vanishes / dissolves from 2.75s to 4.25s
  const cardDissolve = interpolate(frame, [sec(2.65), sec(4.2)], [1, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const cardBlur = interpolate(frame, [sec(2.7), sec(4.2)], [0, 12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const punchIn = spring({
    frame: Math.max(0, frame - sec(1.95)),
    fps,
    config: { damping: 15, stiffness: 200 },
  });

  return (
    <AbsoluteFill
      style={{
        opacity,
        padding: "130px 64px 310px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 44,
      }}
    >
      {/* Top Kinetic Headline */}
      <div
        style={{
          textAlign: "center",
          transform: `translateY(${interpolate(titleIn, [0, 1], [-30, 0])}px)`,
          opacity: titleIn,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 22px",
            borderRadius: 99,
            backgroundColor: isDanger ? "rgba(239, 68, 68, 0.16)" : "rgba(24, 119, 242, 0.18)",
            border: `1.5px solid ${isDanger ? "rgba(239, 68, 68, 0.5)" : "rgba(24, 119, 242, 0.45)"}`,
            marginBottom: 22,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: isDanger ? PALETTE.alert : PALETTE.fbBlue,
              boxShadow: `0 0 12px ${isDanger ? PALETTE.alert : PALETTE.fbBlue}`,
            }}
          />
          <span
            style={{
              fontFamily: FONT_UI,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: isDanger ? "#FCA5A5" : "#93C5FD",
            }}
          >
            {isDanger ? "ALERTE BUSINESS" : "QUESTION CRITIQUE"}
          </span>
        </div>

        <h1
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 66,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          Ton business est sur{" "}
          <span
            style={{
              color: isDanger ? PALETTE.alert : "#3B82F6",
              textShadow: isDanger
                ? "0 0 32px rgba(239,68,68,0.55)"
                : "0 0 32px rgba(59,130,246,0.55)",
            }}
          >
            Facebook ?
          </span>
        </h1>
      </div>

      {/* Center Glossy 3D-style Facebook Business Page Card */}
      <div
        style={{
          position: "relative",
          width: 820,
          transform: `translate(${jitterX}px, ${jitterY}px) scale(${interpolate(cardIn, [0, 1], [0.84, 1])})`,
        }}
      >
        {/* Chromatic aberration ghost layers during glitch */}
        {isDanger && glitchIntensity > 0.2 ? (
          <>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 34,
                border: "2px solid rgba(239, 68, 68, 0.55)",
                transform: `translate(${-10 * glitchIntensity}px, 3px)`,
                opacity: cardDissolve * 0.6,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 34,
                border: "2px solid rgba(56, 189, 248, 0.45)",
                transform: `translate(${10 * glitchIntensity}px, -3px)`,
                opacity: cardDissolve * 0.5,
              }}
            />
          </>
        ) : null}

        <div
          style={{
            backgroundColor: "rgba(15, 22, 38, 0.92)",
            border: `2px solid ${isDanger ? "rgba(239, 68, 68, 0.5)" : "rgba(59, 130, 246, 0.35)"}`,
            borderRadius: 34,
            padding: 36,
            boxShadow: isDanger
              ? "0 30px 80px rgba(239, 68, 68, 0.25)"
              : "0 30px 80px rgba(24, 119, 242, 0.25)",
            opacity: cardDissolve,
            filter: cardBlur > 0.2 ? `blur(${cardBlur.toFixed(1)}px) grayscale(${Math.min(1, dangerFrame / 35)})` : undefined,
          }}
        >
          {/* Page Header */}
          <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 28 }}>
            <FacebookLogo size={76} />
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#FFFFFF",
                }}
              >
                Ma Boutique Pro
              </div>
              <div
                style={{
                  fontFamily: FONT_UI,
                  fontSize: 23,
                  color: PALETTE.muted,
                  marginTop: 4,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <span>Page Business</span>
                <span>•</span>
                <span style={{ color: "#93C5FD", fontWeight: 700 }}>14,8K abonnés</span>
              </div>
            </div>
            <div
              style={{
                padding: "10px 18px",
                borderRadius: 12,
                backgroundColor: isDanger ? "rgba(239,68,68,0.2)" : "rgba(16,185,129,0.18)",
                color: isDanger ? "#FCA5A5" : "#6EE7B7",
                fontFamily: FONT_UI,
                fontSize: 20,
                fontWeight: 800,
              }}
            >
              {isDanger ? "● ERREUR" : "● EN LIGNE"}
            </div>
          </div>

          {/* Product Skeleton Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
            {["Catalogue", "Commandes", "Messages"].map((label, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: 20,
                  padding: "22px 18px",
                }}
              >
                <div
                  style={{
                    height: 84,
                    borderRadius: 14,
                    background:
                      i === 0
                        ? "linear-gradient(135deg, rgba(59,130,246,0.28), rgba(99,102,241,0.12))"
                        : i === 1
                          ? "linear-gradient(135deg, rgba(16,185,129,0.24), rgba(6,182,212,0.12))"
                          : "linear-gradient(135deg, rgba(245,158,11,0.24), rgba(239,68,68,0.12))",
                    marginBottom: 14,
                  }}
                />
                <div
                  style={{
                    fontFamily: FONT_UI,
                    fontSize: 21,
                    fontWeight: 700,
                    color: "#E2E8F0",
                  }}
                >
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Red Stamp Overlay */}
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
                transform: `rotate(-8deg) scale(${interpolate(stampSpring, [0, 1], [1.9, 1])})`,
                opacity: stampSpring,
                backgroundColor: "rgba(185, 28, 28, 0.94)",
                border: "4px solid #FCA5A5",
                borderRadius: 22,
                padding: "22px 44px",
                boxShadow: "0 20px 60px rgba(220, 38, 38, 0.65)",
                display: "flex",
                alignItems: "center",
                gap: 18,
              }}
            >
              <AlertTriangle size={46} color="#FFFFFF" strokeWidth={2.6} />
              <span
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 40,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: "0.06em",
                }}
              >
                DISPARU
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {/* Bottom Punchline */}
      {frame >= sec(1.9) ? (
        <div
          style={{
            textAlign: "center",
            transform: `translateY(${interpolate(punchIn, [0, 1], [32, 0])}px) scale(${interpolate(punchIn, [0, 1], [0.92, 1])})`,
            opacity: punchIn,
          }}
        >
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 46,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-0.01em",
              lineHeight: 1.18,
            }}
          >
            IL POURRAIT{" "}
            <span
              style={{
                backgroundColor: PALETTE.alert,
                color: "#FFFFFF",
                padding: "4px 18px",
                borderRadius: 12,
                boxShadow: "0 8px 30px rgba(239, 68, 68, 0.45)",
              }}
            >
              DISPARAÎTRE
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT_UI,
              fontSize: 34,
              fontWeight: 700,
              color: "#FCA5A5",
              marginTop: 14,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            du jour au lendemain.
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 2: GABON FEB 2026 SHUTDOWN (4.55s - 12.50s)
 * "En février 2026, le Gabon a connu une coupure des réseaux sociaux.
 *  Facebook, TikTok, Instagram et YouTube ont été concernés."
 * ============================================================================ */
export const Scene2Gabon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(12.5 - 4.55);
  const opacity = useSceneOpacity(duration, 8, 8);

  const badgeIn = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const radarIn = spring({ frame: Math.max(0, frame - sec(1.4)), fps, config: { damping: 15, stiffness: 170 } });
  const cutTime = sec(2.35); // ~6.9s global ("coupure")
  const isCut = frame >= cutTime;
  const cutSpring = spring({ frame: Math.max(0, frame - cutTime), fps, config: { damping: 12, stiffness: 260 } });

  const platforms = [
    { name: "Facebook", cue: sec(4.15), Logo: FacebookLogo, color: "#1877F2" },
    { name: "TikTok", cue: sec(4.8), Logo: TikTokLogo, color: "#25F4EE" },
    { name: "Instagram", cue: sec(5.45), Logo: InstagramLogo, color: "#E1306C" },
    { name: "YouTube", cue: sec(6.25), Logo: YouTubeLogo, color: "#FF0000" },
  ];

  // Radar wave pulse
  const pulse1 = (frame % 36) / 36;
  const pulse2 = ((frame + 18) % 36) / 36;

  return (
    <AbsoluteFill
      style={{
        opacity,
        padding: "130px 64px 310px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
      }}
    >
      {/* Dateline Pill */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "16px 32px",
          borderRadius: 99,
          backgroundColor: "rgba(15, 23, 42, 0.9)",
          border: "1.5px solid rgba(255, 255, 255, 0.16)",
          boxShadow: "0 14px 40px rgba(0, 0, 0, 0.45)",
          transform: `translateY(${interpolate(badgeIn, [0, 1], [-28, 0])}px)`,
          opacity: badgeIn,
        }}
      >
        <GabonFlagBadge />
        <span
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 30,
            fontWeight: 800,
            color: "#FFFFFF",
            letterSpacing: "0.06em",
          }}
        >
          GABON • FÉVRIER 2026
        </span>
      </div>

      {/* Signal Cut Hero Card */}
      <div
        style={{
          width: 880,
          borderRadius: 34,
          padding: "36px 40px",
          backgroundColor: isCut ? "rgba(38, 12, 16, 0.85)" : "rgba(15, 23, 42, 0.85)",
          border: `2px solid ${isCut ? "rgba(239, 68, 68, 0.55)" : "rgba(255, 255, 255, 0.12)"}`,
          boxShadow: isCut ? "0 24px 70px rgba(239, 68, 68, 0.28)" : "0 20px 50px rgba(0, 0, 0, 0.4)",
          display: "flex",
          alignItems: "center",
          gap: 32,
          transform: `scale(${interpolate(radarIn, [0, 1], [0.9, 1])})`,
          opacity: radarIn,
        }}
      >
        {/* Animated Signal Icon */}
        <div
          style={{
            position: "relative",
            width: 126,
            height: 126,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {!isCut ? (
            <>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  border: "3px solid #38BDF8",
                  transform: `scale(${0.6 + pulse1 * 0.7})`,
                  opacity: 1 - pulse1,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  border: "3px solid #38BDF8",
                  transform: `scale(${0.6 + pulse2 * 0.7})`,
                  opacity: 1 - pulse2,
                }}
              />
            </>
          ) : null}
          <div
            style={{
              width: 102,
              height: 102,
              borderRadius: "50%",
              backgroundColor: isCut ? "rgba(239, 68, 68, 0.22)" : "rgba(56, 189, 248, 0.18)",
              border: `2.5px solid ${isCut ? PALETTE.alert : "#38BDF8"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: isCut ? `scale(${interpolate(cutSpring, [0, 1], [1.25, 1])})` : undefined,
            }}
          >
            {isCut ? (
              <WifiOff size={50} color="#F87171" strokeWidth={2.5} />
            ) : (
              <Radio size={50} color="#38BDF8" strokeWidth={2.3} />
            )}
          </div>
        </div>

        <div>
          <div
            style={{
              fontFamily: FONT_UI,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: isCut ? "#F87171" : "#38BDF8",
              marginBottom: 8,
            }}
          >
            {isCut ? "● SIGNAL INTERROMPU" : "● RÉSEAUX SOCIAUX"}
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 44,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.12,
              textTransform: "uppercase",
            }}
          >
            Coupure des réseaux sociaux
          </div>
        </div>
      </div>

      {/* 2x2 Affected Platforms Grid */}
      <div
        style={{
          width: 880,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
        }}
      >
        {platforms.map(({ name, cue, Logo }) => {
          const pFrame = Math.max(0, frame - cue);
          const visible = frame >= cue;
          const pSpring = spring({ frame: pFrame, fps, config: { damping: 14, stiffness: 210 } });
          const offlineSpring = spring({
            frame: Math.max(0, pFrame - 10),
            fps,
            config: { damping: 14, stiffness: 260 },
          });
          const isOffline = pFrame >= 10;

          return (
            <div
              key={name}
              style={{
                opacity: visible ? pSpring : 0,
                transform: `translateY(${interpolate(pSpring, [0, 1], [28, 0])}px) scale(${interpolate(pSpring, [0, 1], [0.92, 1])})`,
                backgroundColor: isOffline ? "rgba(30, 14, 19, 0.88)" : "rgba(15, 23, 42, 0.88)",
                border: `2px solid ${isOffline ? "rgba(239, 68, 68, 0.5)" : "rgba(255,255,255,0.12)"}`,
                borderRadius: 26,
                padding: "22px 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                boxShadow: "0 16px 36px rgba(0, 0, 0, 0.35)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                <div style={{ flexShrink: 0, filter: isOffline ? "grayscale(0.75) brightness(0.85)" : undefined }}>
                  <Logo size={54} />
                </div>
                <span
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: 27,
                    fontWeight: 800,
                    color: isOffline ? "#CBD5E1" : "#FFFFFF",
                    whiteSpace: "nowrap",
                  }}
                >
                  {name}
                </span>
              </div>

              <div
                style={{
                  transform: `scale(${isOffline ? interpolate(offlineSpring, [0, 1], [1.4, 1]) : 0})`,
                  opacity: isOffline ? offlineSpring : 0,
                  padding: "7px 12px",
                  borderRadius: 10,
                  backgroundColor: "rgba(239, 68, 68, 0.22)",
                  border: "1.5px solid #EF4444",
                  fontFamily: FONT_UI,
                  fontSize: 16,
                  fontWeight: 800,
                  color: "#FCA5A5",
                  letterSpacing: "0.06em",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                COUPÉ
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 3: IMAGINE... YEARS OF WORK GONE (12.50s - 21.75s)
 * "Imagine : tu as passé des années à construire ta communauté,
 *  à publier tes produits, à fidéliser tes clients...
 *  et du jour au lendemain, tu ne peux plus les joindre."
 * ============================================================================ */
export const Scene3Imagine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(21.75 - 12.5);
  const opacity = useSceneOpacity(duration, 8, 8);

  // Beat 1: "Imagine :" (0 - 1.1s local)
  const imagineOnly = frame < sec(1.1);
  const imagineSpring = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });

  // Beat 2: Growth Dashboard (1.1s - 6.65s local)
  const dashFrame = Math.max(0, frame - sec(1.05));
  const dashIn = spring({ frame: dashFrame, fps, config: { damping: 16, stiffness: 160 } });

  // Beat 3: Sudden Crash at 6.65s local (19.15s global)
  const crashAt = sec(6.65);
  const crashed = frame >= crashAt;
  const crashFrame = Math.max(0, frame - crashAt);
  const crashSpring = spring({ frame: crashFrame, fps, config: { damping: 13, stiffness: 240 } });

  // Animated Counters
  const communityVal = crashed
    ? 0
    : Math.round(
        interpolate(frame, [sec(1.2), sec(3.4)], [0, 15400], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        }),
      );
  const productsVal = crashed
    ? 0
    : Math.round(
        interpolate(frame, [sec(3.7), sec(4.9)], [0, 320], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        }),
      );
  const clientsVal = crashed
    ? 0
    : Math.round(
        interpolate(frame, [sec(4.8), sec(6.2)], [0, 4850], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        }),
      );

  // Growth chart path progress
  const curveDraw = interpolate(frame, [sec(1.1), sec(6.2)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  if (imagineOnly) {
    return (
      <AbsoluteFill
        style={{
          opacity,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 160,
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(imagineSpring, [0, 1], [0.75, 1.06])})`,
            opacity: imagineSpring,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 112,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              textShadow: "0 0 60px rgba(56, 189, 248, 0.45)",
            }}
          >
            IMAGINE...
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  const metrics = [
    {
      label: "Communauté",
      value: communityVal.toLocaleString("fr-FR"),
      activeAt: sec(1.15),
      icon: Users,
      color: "#38BDF8",
    },
    {
      label: "Produits publiés",
      value: productsVal.toLocaleString("fr-FR"),
      activeAt: sec(3.65),
      icon: Package,
      color: "#A78BFA",
    },
    {
      label: "Clients fidèles",
      value: clientsVal.toLocaleString("fr-FR"),
      activeAt: sec(4.75),
      icon: Heart,
      color: "#34D399",
    },
  ];

  return (
    <AbsoluteFill
      style={{
        opacity,
        padding: "130px 64px 310px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 34,
      }}
    >
      {/* Section Header */}
      <div style={{ textAlign: "center", opacity: dashIn }}>
        <div
          style={{
            fontFamily: FONT_UI,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: crashed ? "#F87171" : "#38BDF8",
            marginBottom: 10,
          }}
        >
          {crashed ? "ACCÈS BLOQUÉ" : "DES ANNÉES D'EFFORTS"}
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 52,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.1,
          }}
        >
          {crashed ? "TOUT S'ARRÊTE NET." : "TA CROISSANCE EN LIGNE"}
        </div>
      </div>

      {/* Dashboard Card */}
      <div
        style={{
          position: "relative",
          width: 900,
          borderRadius: 36,
          padding: 36,
          backgroundColor: crashed ? "rgba(32, 11, 16, 0.9)" : "rgba(13, 20, 36, 0.9)",
          border: `2px solid ${crashed ? "rgba(239, 68, 68, 0.55)" : "rgba(56, 189, 248, 0.28)"}`,
          boxShadow: crashed
            ? "0 30px 80px rgba(239, 68, 68, 0.28)"
            : "0 30px 80px rgba(0, 0, 0, 0.5)",
          transform: `translateY(${interpolate(dashIn, [0, 1], [40, 0])}px)`,
          opacity: dashIn,
          overflow: "hidden",
        }}
      >
        {/* 3 Live Metric Tiles */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18, marginBottom: 32 }}>
          {metrics.map((m) => {
            const Icon = m.icon;
            const visible = frame >= m.activeAt;
            const pop = spring({
              frame: Math.max(0, frame - m.activeAt),
              fps,
              config: { damping: 14, stiffness: 200 },
            });
            return (
              <div
                key={m.label}
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.04)",
                  border: `1.5px solid ${crashed ? "rgba(239,68,68,0.3)" : "rgba(255,255,255,0.09)"}`,
                  borderRadius: 22,
                  padding: "22px 18px",
                  opacity: visible ? pop : 0.2,
                  transform: `scale(${visible ? interpolate(pop, [0, 1], [0.88, 1]) : 0.94})`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <Icon size={26} color={crashed ? "#F87171" : m.color} strokeWidth={2.4} />
                  <span style={{ fontFamily: FONT_UI, fontSize: 19, fontWeight: 700, color: PALETTE.muted }}>
                    {m.label}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: 44,
                    fontWeight: 900,
                    color: crashed ? "#EF4444" : "#FFFFFF",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {m.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* SVG Growth Curve -> Red Crash */}
        <div
          style={{
            height: 290,
            borderRadius: 24,
            backgroundColor: "rgba(6, 10, 18, 0.72)",
            border: "1px solid rgba(255, 255, 255, 0.07)",
            padding: 20,
            position: "relative",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 780 240" preserveAspectRatio="none">
            <defs>
              <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={crashed ? "#EF4444" : "#10B981"} stopOpacity="0.38" />
                <stop offset="100%" stopColor={crashed ? "#EF4444" : "#10B981"} stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Horizontal guidelines */}
            {[50, 110, 170].map((y) => (
              <line key={y} x1="0" y1={y} x2="780" y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
            ))}
            {!crashed ? (
              <>
                <path
                  d="M 10 220 C 120 205, 190 165, 310 135 C 430 105, 530 62, 660 28 L 760 18"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="900"
                  strokeDashoffset={900 * (1 - curveDraw)}
                />
              </>
            ) : (
              <>
                <path
                  d="M 10 220 C 120 205, 190 165, 310 135 C 430 105, 510 62, 570 32 L 605 224 L 770 224"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="605" cy="224" r="10" fill="#EF4444" />
              </>
            )}
          </svg>
        </div>

        {/* Frosted Red Lock Overlay on Crash */}
        {crashed ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(18, 6, 10, 0.72)",
              backdropFilter: "blur(6px)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
              opacity: crashSpring,
            }}
          >
            <div
              style={{
                width: 108,
                height: 108,
                borderRadius: "50%",
                backgroundColor: "rgba(239, 68, 68, 0.2)",
                border: "3px solid #EF4444",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${interpolate(crashSpring, [0, 1], [1.5, 1])})`,
                boxShadow: "0 0 50px rgba(239, 68, 68, 0.55)",
              }}
            >
              <Lock size={52} color="#FCA5A5" strokeWidth={2.5} />
            </div>
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 40,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: "0.04em",
                textAlign: "center",
              }}
            >
              0 CLIENT JOIGNABLE
            </div>
            <div
              style={{
                fontFamily: FONT_UI,
                fontSize: 25,
                fontWeight: 700,
                color: "#FCA5A5",
                padding: "10px 24px",
                borderRadius: 99,
                backgroundColor: "rgba(239, 68, 68, 0.22)",
                border: "1px solid rgba(239, 68, 68, 0.5)",
              }}
            >
              Audience coupée du jour au lendemain
            </div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
