import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AlertOctagon,
  Check,
  Globe,
  Link2,
  Lock,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Users,
} from "lucide-react";
import { FacebookLogo, InstagramLogo, WhatsAppLogo } from "../components/BrandIcons";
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
 * SCENE 4: RENTED LAND / PLATFORM DEPENDENCY (21.75s - 32.00s)
 * "C'est le risque de dépendre entièrement des plateformes des autres.
 *  Ta page Facebook, ton groupe WhatsApp ou ton compte Instagram
 *  ne t'appartiennent pas réellement. Tu utilises simplement leurs services."
 * ============================================================================ */
export const Scene4Rented: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(32.0 - 21.75);
  const opacity = useSceneOpacity(duration, 8, 10);

  const headerIn = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });

  // Cues relative to 21.75s
  const cards = [
    { title: "Ta page Facebook", sub: "Algorithme & règles imposées", cue: sec(3.4), Logo: FacebookLogo },
    { title: "Ton groupe WhatsApp", sub: "Compte bannissable à tout moment", cue: sec(4.55), Logo: WhatsAppLogo },
    { title: "Ton compte Instagram", sub: "Audience louée, jamais possédée", cue: sec(5.65), Logo: InstagramLogo },
  ];

  const stampAt = sec(6.75); // ~28.5s ("ne t'appartiennent pas réellement")
  const stampIn = spring({ frame: Math.max(0, frame - stampAt), fps, config: { damping: 13, stiffness: 250 } });
  const footerAt = sec(8.2); // ~29.95s ("Tu utilises simplement leurs services")
  const footerIn = spring({ frame: Math.max(0, frame - footerAt), fps, config: { damping: 15, stiffness: 190 } });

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
      {/* Top Warning Header */}
      <div
        style={{
          textAlign: "center",
          transform: `translateY(${interpolate(headerIn, [0, 1], [-24, 0])}px)`,
          opacity: headerIn,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 24px",
            borderRadius: 99,
            backgroundColor: "rgba(239, 68, 68, 0.16)",
            border: "1.5px solid rgba(239, 68, 68, 0.45)",
            marginBottom: 16,
          }}
        >
          <AlertOctagon size={24} color="#F87171" />
          <span
            style={{
              fontFamily: FONT_UI,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.1em",
              color: "#FCA5A5",
            }}
          >
            DÉPENDANCE TOTALE
          </span>
        </div>

        <h2
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 52,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.12,
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          LES PLATEFORMES{" "}
          <span style={{ color: PALETTE.alert }}>DES AUTRES</span>
        </h2>
      </div>

      {/* 3 Rented Platform Cards */}
      <div style={{ width: 890, display: "flex", flexDirection: "column", gap: 22 }}>
        {cards.map((c) => {
          const visible = frame >= c.cue;
          const sp = spring({
            frame: Math.max(0, frame - c.cue),
            fps,
            config: { damping: 15, stiffness: 200 },
          });
          const Logo = c.Logo;

          return (
            <div
              key={c.title}
              style={{
                opacity: visible ? sp : 0.08,
                transform: `translateX(${visible ? interpolate(sp, [0, 1], [65, 0]) : 65}px)`,
                backgroundColor: "rgba(18, 22, 34, 0.9)",
                border: `2px solid ${frame >= stampAt ? "rgba(239, 68, 68, 0.48)" : "rgba(255, 255, 255, 0.12)"}`,
                borderRadius: 26,
                padding: "24px 30px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 16px 40px rgba(0, 0, 0, 0.35)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                <Logo size={64} />
                <div>
                  <div
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontSize: 31,
                      fontWeight: 800,
                      color: "#FFFFFF",
                    }}
                  >
                    {c.title}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_UI,
                      fontSize: 21,
                      fontWeight: 500,
                      color: PALETTE.muted,
                      marginTop: 4,
                    }}
                  >
                    {c.sub}
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: "10px 18px",
                  borderRadius: 12,
                  backgroundColor: "rgba(239, 68, 68, 0.18)",
                  border: "1.5px solid rgba(239, 68, 68, 0.5)",
                  fontFamily: FONT_UI,
                  fontSize: 19,
                  fontWeight: 800,
                  color: "#FCA5A5",
                  letterSpacing: "0.08em",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Link2 size={18} color="#F87171" />
                LOCATAIRE
              </div>
            </div>
          );
        })}
      </div>

      {/* Verdict Banner */}
      {frame >= stampAt ? (
        <div
          style={{
            width: 890,
            borderRadius: 24,
            padding: "24px 32px",
            background: "linear-gradient(135deg, rgba(220, 38, 38, 0.24), rgba(153, 27, 27, 0.32))",
            border: "2px solid #EF4444",
            textAlign: "center",
            transform: `scale(${interpolate(stampIn, [0, 1], [1.12, 1])})`,
            opacity: stampIn,
            boxShadow: "0 20px 50px rgba(239, 68, 68, 0.28)",
          }}
        >
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 38,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "0.03em",
            }}
          >
            NE T'APPARTIENNENT PAS.
          </div>
          {frame >= footerAt ? (
            <div
              style={{
                fontFamily: FONT_UI,
                fontSize: 26,
                fontWeight: 600,
                color: "#FECACA",
                marginTop: 10,
                opacity: footerIn,
                transform: `translateY(${interpolate(footerIn, [0, 1], [12, 0])}px)`,
              }}
            >
              Tu utilises simplement <strong style={{ color: "#FFFFFF" }}>leurs services</strong>.
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 5: THE SHIFT — YOUR OWN SITE & APP (32.00s - 37.80s)
 * "En revanche, avec ton propre site web ou ta propre application,
 *  tu construis quelque chose qui t'appartient :"
 * ============================================================================ */
export const Scene5Shift: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(37.8 - 32.0);
  const opacity = useSceneOpacity(duration, 6, 8);

  const pillIn = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
  const webIn = spring({ frame: Math.max(0, frame - sec(0.9)), fps, config: { damping: 15, stiffness: 165 } });
  const appIn = spring({ frame: Math.max(0, frame - sec(1.75)), fps, config: { damping: 14, stiffness: 175 } });
  const sealIn = spring({ frame: Math.max(0, frame - sec(3.65)), fps, config: { damping: 13, stiffness: 220 } });

  const floatY = Math.sin(frame / 14) * 6;

  return (
    <AbsoluteFill
      style={{
        opacity,
        padding: "130px 60px 310px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
      }}
    >
      {/* Top Emerald Pill + Headline */}
      <div
        style={{
          textAlign: "center",
          transform: `translateY(${interpolate(pillIn, [0, 1], [-24, 0])}px)`,
          opacity: pillIn,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 26px",
            borderRadius: 99,
            backgroundColor: "rgba(16, 185, 129, 0.16)",
            border: "1.5px solid rgba(52, 211, 153, 0.5)",
            marginBottom: 18,
          }}
        >
          <ShieldCheck size={24} color="#34D399" />
          <span
            style={{
              fontFamily: FONT_UI,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.12em",
              color: "#6EE7B7",
            }}
          >
            EN REVANCHE
          </span>
        </div>

        <h2
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 54,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.1,
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          TON PROPRE{" "}
          <span
            style={{
              background: "linear-gradient(90deg, #34D399, #22D3EE)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            ÉCOSYSTÈME
          </span>
        </h2>
      </div>

      {/* Desktop Website + Mobile App Floating Mockup Stage */}
      <div
        style={{
          position: "relative",
          width: 920,
          height: 540,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
        }}
      >
        {/* Desktop Browser Mockup */}
        <div
          style={{
            width: 720,
            height: 470,
            borderRadius: 30,
            backgroundColor: "rgba(12, 20, 34, 0.94)",
            border: "2px solid rgba(52, 211, 153, 0.42)",
            boxShadow: "0 30px 90px rgba(16, 185, 129, 0.22)",
            overflow: "hidden",
            transform: `translateY(${interpolate(webIn, [0, 1], [60, 0]) + floatY}px) scale(${interpolate(webIn, [0, 1], [0.88, 1])})`,
            opacity: webIn,
          }}
        >
          {/* Browser Chrome */}
          <div
            style={{
              height: 58,
              backgroundColor: "rgba(255, 255, 255, 0.04)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              padding: "0 22px",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#EF4444" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#F59E0B" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#10B981" }} />
            </div>
            <div
              style={{
                flex: 1,
                height: 34,
                borderRadius: 10,
                backgroundColor: "rgba(16, 185, 129, 0.12)",
                border: "1px solid rgba(52, 211, 153, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                fontFamily: FONT_UI,
                fontSize: 19,
                fontWeight: 700,
                color: "#6EE7B7",
              }}
            >
              <Lock size={15} color="#34D399" />
              https://tonbusiness.com
            </div>
          </div>

          {/* Website Body */}
          <div style={{ padding: "26px 104px 26px 26px" }}>
            <div
              style={{
                borderRadius: 20,
                padding: "24px 24px",
                background: "linear-gradient(135deg, rgba(16, 185, 129, 0.22), rgba(6, 182, 212, 0.14))",
                border: "1px solid rgba(52, 211, 153, 0.28)",
                marginBottom: 20,
              }}
            >
              <div style={{ fontFamily: FONT_UI, fontSize: 16, fontWeight: 800, color: "#6EE7B7", letterSpacing: "0.1em" }}>
                SITE WEB OFFICIEL
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 32, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>
                Ta Marque • 24h/24
              </div>
              <div
                style={{
                  display: "inline-block",
                  marginTop: 16,
                  padding: "10px 22px",
                  borderRadius: 12,
                  backgroundColor: "#10B981",
                  color: "#052E16",
                  fontFamily: FONT_UI,
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                Commander en ligne →
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {["Paiement Sécurisé", "Clients 100% Privés"].map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "16px 16px",
                    borderRadius: 16,
                    backgroundColor: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    fontFamily: FONT_UI,
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#E2E8F0",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    whiteSpace: "nowrap",
                  }}
                >
                  <Check size={20} color="#34D399" strokeWidth={3} style={{ flexShrink: 0 }} />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Overlapping Mobile App Mockup */}
        <div
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            width: 270,
            height: 460,
            borderRadius: 42,
            backgroundColor: "#0B1221",
            border: "4px solid #38BDF8",
            boxShadow: "0 30px 80px rgba(6, 182, 212, 0.35)",
            padding: 18,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            transform: `translateY(${interpolate(appIn, [0, 1], [80, 0]) - floatY * 1.1}px) scale(${interpolate(appIn, [0, 1], [0.85, 1])})`,
            opacity: appIn,
          }}
        >
          {/* Phone Notch */}
          <div style={{ width: 84, height: 10, borderRadius: 99, backgroundColor: "#1E293B", margin: "4px auto 12px" }} />

          <div
            style={{
              flex: 1,
              borderRadius: 24,
              background: "linear-gradient(180deg, rgba(6, 182, 212, 0.2), rgba(16, 185, 129, 0.12))",
              border: "1px solid rgba(56, 189, 248, 0.3)",
              padding: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 22,
                background: "linear-gradient(135deg, #10B981, #06B6D4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 12px 30px rgba(16, 185, 129, 0.45)",
              }}
            >
              <Smartphone size={38} color="#FFFFFF" strokeWidth={2.4} />
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
              TON APP MOBILE
            </div>
            <div style={{ fontFamily: FONT_UI, fontSize: 17, fontWeight: 600, color: "#BAE6FD", lineHeight: 1.35 }}>
              iOS & Android dans la poche de tes clients
            </div>
            <div
              style={{
                width: "100%",
                padding: "10px 0",
                borderRadius: 12,
                backgroundColor: "rgba(16, 185, 129, 0.22)",
                border: "1px solid #34D399",
                fontFamily: FONT_UI,
                fontSize: 16,
                fontWeight: 800,
                color: "#6EE7B7",
              }}
            >
              Notifications Push ✓
            </div>
          </div>

          <div style={{ width: 92, height: 5, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.28)", margin: "12px auto 0" }} />
        </div>
      </div>

      {/* Ownership Seal */}
      {frame >= sec(3.6) ? (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            padding: "20px 36px",
            borderRadius: 22,
            background: "linear-gradient(135deg, rgba(16, 185, 129, 0.25), rgba(6, 182, 212, 0.22))",
            border: "2px solid #34D399",
            boxShadow: "0 16px 50px rgba(16, 185, 129, 0.32)",
            transform: `scale(${interpolate(sealIn, [0, 1], [0.85, 1])})`,
            opacity: sealIn,
          }}
        >
          <ShieldCheck size={36} color="#34D399" strokeWidth={2.5} />
          <span
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 32,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "0.04em",
            }}
          >
            QUELQUE CHOSE QUI T'APPARTIENT
          </span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 6: THE 5 PILLARS OF OWNERSHIP (37.80s - 44.35s)
 * - Ton identité numérique (38.00s -> +0.20s)
 * - Ta boutique en ligne (39.49s -> +1.69s)
 * - Ta clientèle (40.68s -> +2.88s)
 * - Ton espace de vente (41.75s -> +3.95s)
 * - Ton indépendance (43.09s -> +5.29s)
 * ============================================================================ */
export const Scene6Pillars: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(44.35 - 37.8);
  const opacity = useSceneOpacity(duration, 6, 8);

  const headerIn = spring({ frame, fps, config: { damping: 16, stiffness: 200 } });

  const pillars = [
    { label: "Ton identité numérique", cue: sec(0.18), icon: Globe, highlight: false },
    { label: "Ta boutique en ligne", cue: sec(1.68), icon: ShoppingBag, highlight: false },
    { label: "Ta clientèle", cue: sec(2.86), icon: Users, highlight: false },
    { label: "Ton espace de vente", cue: sec(3.94), icon: Store, highlight: false },
    { label: "Ton indépendance", cue: sec(5.26), icon: Rocket, highlight: true },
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
        gap: 28,
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", opacity: headerIn, marginBottom: 8 }}>
        <div
          style={{
            fontFamily: FONT_UI,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: "#34D399",
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          100% SOUS TON CONTRÔLE
        </div>
        <h2
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 50,
            fontWeight: 900,
            color: "#FFFFFF",
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          CE QUE TU POSSÈDES
        </h2>
      </div>

      {/* 5 Animated Checklist Cards */}
      <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 20 }}>
        {pillars.map((item, idx) => {
          const Icon = item.icon;
          const active = frame >= item.cue;
          const isLatest =
            active && (idx === pillars.length - 1 || frame < pillars[idx + 1].cue);
          const sp = spring({
            frame: Math.max(0, frame - item.cue),
            fps,
            config: { damping: 14, stiffness: 220 },
          });

          return (
            <div
              key={item.label}
              style={{
                opacity: active ? sp : 0.14,
                transform: `translateX(${active ? interpolate(sp, [0, 1], [-48, 0]) : -24}px) scale(${isLatest ? 1.03 : 1})`,
                background:
                  item.highlight && active
                    ? "linear-gradient(135deg, rgba(16, 185, 129, 0.34), rgba(6, 182, 212, 0.28))"
                    : isLatest
                      ? "rgba(16, 185, 129, 0.18)"
                      : "rgba(14, 22, 36, 0.88)",
                border: `2px solid ${
                  item.highlight && active
                    ? "#34D399"
                    : isLatest
                      ? "rgba(52, 211, 153, 0.7)"
                      : active
                        ? "rgba(52, 211, 153, 0.32)"
                        : "rgba(255, 255, 255, 0.08)"
                }`,
                borderRadius: 26,
                padding: "24px 32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow:
                  isLatest || (item.highlight && active)
                    ? "0 18px 46px rgba(16, 185, 129, 0.28)"
                    : "0 10px 26px rgba(0, 0, 0, 0.3)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 18,
                    backgroundColor: active ? "rgba(16, 185, 129, 0.22)" : "rgba(255, 255, 255, 0.05)",
                    border: `1.5px solid ${active ? "#34D399" : "rgba(255,255,255,0.1)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon size={32} color={active ? "#34D399" : "#64748B"} strokeWidth={2.4} />
                </div>

                <span
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: item.highlight ? 38 : 35,
                    fontWeight: item.highlight ? 900 : 800,
                    color: active ? "#FFFFFF" : "#64748B",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {item.label}
                </span>
              </div>

              {/* Animated Check Circle */}
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: active ? "#10B981" : "transparent",
                  border: `2.5px solid ${active ? "#34D399" : "rgba(255,255,255,0.16)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${active ? interpolate(sp, [0, 1], [0.4, 1]) : 1})`,
                  boxShadow: active ? "0 0 22px rgba(16, 185, 129, 0.55)" : "none",
                }}
              >
                {active ? <Check size={28} color="#052E16" strokeWidth={3.4} /> : null}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
