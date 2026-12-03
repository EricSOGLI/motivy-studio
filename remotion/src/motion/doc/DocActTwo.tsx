import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Check, Globe, Lock, Rocket, ShieldCheck, ShoppingBag, Smartphone, Store, Users } from "lucide-react";
import { FacebookLogo, InstagramLogo, WhatsAppLogo } from "../components/BrandIcons";
import { CinemaBackdrop, HighlighterMark, TornPaperBanner } from "../components/CinemaOverlays";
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
 * DOC SCENE 4: EVIDENCE INVESTIGATION BOARD — RENTED LAND (21.75s - 32.00s)
 * ============================================================================ */
export const DocScene4EvidenceBoard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(32.0 - 21.75);
  const opacity = useSceneFade(duration, 6, 8);

  const headerIn = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });

  const evidences = [
    { label: "Ta page Facebook", sub: "Algorithme & règles imposées", cue: sec(3.37), Logo: FacebookLogo, tilt: -1.4, xTarget: 190 },
    { label: "Ton groupe WhatsApp", sub: "Compte bannissable à tout moment", cue: sec(4.55), Logo: WhatsAppLogo, tilt: 1.1, xTarget: 450 },
    { label: "Ton compte Instagram", sub: "Audience louée, jamais possédée", cue: sec(5.65), Logo: InstagramLogo, tilt: -0.9, xTarget: 710 },
  ];

  const stampAt = sec(6.75); // ~28.50s global
  const verdictAt = sec(8.2); // ~29.95s global

  return (
    <AbsoluteFill style={{ opacity }}>
      <CinemaBackdrop
        photo="doc-01-entrepreneur.jpg"
        broll="city-night"
        brollOpacity={0.28}
        photoOpacity={0.72}
        kenBurnsStart={1.06}
        kenBurnsEnd={1.15}
        filter="contrast(1.22) saturate(0.45) brightness(0.46)"
        tintColor="#2E0A0A"
        tintOpacity={0.44}
        durationInFrames={duration}
      />

      {/* Corkboard Evidence Grid Lines */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          opacity: 0.45,
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          padding: "118px 56px 280px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
        }}
      >
        {/* Top Evidence Title */}
        <div style={{ textAlign: "center", opacity: headerIn }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#FCA5A5", letterSpacing: "0.14em" }}>
            PREUVE N°1 // DÉPENDANCE PLATEFORMES
          </div>
          <h2
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 50,
              fontWeight: 900,
              color: "#FFFFFF",
              margin: "6px 0 0",
              lineHeight: 1.1,
            }}
          >
            Les plateformes <span style={{ color: "#EF4444", fontStyle: "italic" }}>des autres</span>
          </h2>
        </div>

        {/* Central Pinned Node + SVG Red Investigation Strings */}
        <div style={{ position: "relative", width: 900, height: 145, display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
          <div
            style={{
              position: "relative",
              zIndex: 2,
              backgroundColor: PALETTE.paper,
              color: PALETTE.ink,
              padding: "14px 30px",
              borderRadius: 8,
              boxShadow: "0 14px 36px rgba(0,0,0,0.65)",
              borderTop: "6px solid #DC2626",
              textAlign: "center",
              opacity: headerIn,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 700, color: "#B91C1C" }}>
              ● POINT DE DÉFAILLANCE
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 900 }}>
              TON BUSINESS
            </div>
          </div>

          {/* Animated Red Investigation Strings */}
          <svg
            width="900"
            height="145"
            viewBox="0 0 900 145"
            style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}
          >
            {evidences.map((ev, i) => {
              const p = interpolate(frame, [ev.cue - 6, ev.cue + 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const pathLen = 360;
              return (
                <g key={i} opacity={p > 0 ? 1 : 0}>
                  <path
                    d={`M 450 72 Q ${(450 + ev.xTarget) / 2} 105 ${ev.xTarget} 145`}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="3.5"
                    strokeDasharray={pathLen}
                    strokeDashoffset={pathLen * (1 - p)}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* 3 Evidence Cards with Crimson "TERRAIN LOUÉ" Ink Stamps */}
        <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 18 }}>
          {evidences.map((ev) => {
            const visible = frame >= ev.cue;
            const sp = spring({
              frame: Math.max(0, frame - ev.cue),
              fps,
              config: { damping: 14, stiffness: 210 },
            });
            const stampSp = spring({
              frame: Math.max(0, frame - (ev.cue + 8)),
              fps,
              config: { damping: 12, stiffness: 250 },
            });
            const Logo = ev.Logo;

            return (
              <div
                key={ev.label}
                style={{
                  opacity: visible ? sp : 0.1,
                  transform: `rotate(${ev.tilt}deg) translateY(${visible ? interpolate(sp, [0, 1], [34, 0]) : 34}px)`,
                  backgroundColor: "rgba(18, 22, 34, 0.94)",
                  border: `2px solid ${frame >= stampAt ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.14)"}`,
                  borderRadius: 18,
                  padding: "20px 26px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  boxShadow: "0 18px 44px rgba(0, 0, 0, 0.55)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <Logo size={60} />
                  <div>
                    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 800, color: "#FFFFFF" }}>
                      {ev.label}
                    </div>
                    <div style={{ fontFamily: FONT_UI, fontSize: 20, color: "#94A3B8", marginTop: 3 }}>
                      {ev.sub}
                    </div>
                  </div>
                </div>

                {/* Red Ink Stamp */}
                <div
                  style={{
                    transform: `rotate(-5deg) scale(${frame >= ev.cue + 8 ? interpolate(stampSp, [0, 1], [1.6, 1]) : 0})`,
                    opacity: frame >= ev.cue + 8 ? stampSp : 0,
                    padding: "8px 14px",
                    borderRadius: 8,
                    border: "2.5px solid #EF4444",
                    backgroundColor: "rgba(185, 28, 28, 0.24)",
                    fontFamily: FONT_MONO,
                    fontSize: 17,
                    fontWeight: 700,
                    color: "#FCA5A5",
                    letterSpacing: "0.06em",
                    whiteSpace: "nowrap",
                  }}
                >
                  TERRAIN LOUÉ
                </div>
              </div>
            );
          })}
        </div>

        {/* Verdict Banner */}
        <div style={{ marginTop: 12 }}>
          <TornPaperBanner
            enterFrame={stampAt}
            title="NE T'APPARTIENNENT PAS."
            subtitle={frame >= verdictAt ? "TU UTILISES SIMPLEMENT LEURS SERVICES" : undefined}
            bg="#B91C1C"
            tilt={1.0}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DOC SCENE 5: THE SHIFT — YOUR OWN ECOSYSTEM (32.00s - 37.80s)
 * ============================================================================ */
export const DocScene5Ecosystem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(37.8 - 32.0);
  const opacity = useSceneFade(duration, 5, 8);

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 195 } });
  const webIn = spring({ frame: Math.max(0, frame - sec(0.9)), fps, config: { damping: 15, stiffness: 170 } });
  const appIn = spring({ frame: Math.max(0, frame - sec(1.75)), fps, config: { damping: 14, stiffness: 180 } });
  const sealIn = spring({ frame: Math.max(0, frame - sec(3.6)), fps, config: { damping: 13, stiffness: 220 } });
  const floatY = Math.sin(frame / 14) * 5;

  return (
    <AbsoluteFill style={{ opacity }}>
      <CinemaBackdrop
        photo="doc-02-libreville-dusk.jpg"
        broll="coding"
        brollOpacity={0.55}
        photoOpacity={0.34}
        kenBurnsStart={1.02}
        kenBurnsEnd={1.1}
        filter="contrast(1.16) saturate(1.1) brightness(0.55)"
        tintColor="#022C22"
        tintOpacity={0.44}
        durationInFrames={duration}
      />

      <AbsoluteFill
        style={{
          padding: "120px 56px 280px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
        }}
      >
        <div style={{ textAlign: "center", opacity: headerIn }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 22px",
              borderRadius: 6,
              backgroundColor: "rgba(16, 185, 129, 0.2)",
              border: "1.5px solid #34D399",
              marginBottom: 14,
            }}
          >
            <ShieldCheck size={22} color="#34D399" />
            <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#6EE7B7", letterSpacing: "0.1em" }}>
              LA BASCULE // EN REVANCHE
            </span>
          </div>

          <h2
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 54,
              fontWeight: 900,
              color: "#FFFFFF",
              margin: 0,
              lineHeight: 1.08,
            }}
          >
            Ton propre{" "}
            <HighlighterMark startFrame={6} duration={16} color="rgba(16, 185, 129, 0.48)" textColor="#FFFFFF">
              écosystème
            </HighlighterMark>
          </h2>
        </div>

        {/* Website + Mobile App Floating Stage */}
        <div style={{ position: "relative", width: 920, height: 530, display: "flex", alignItems: "center" }}>
          {/* Browser Card */}
          <div
            style={{
              width: 720,
              height: 465,
              borderRadius: 28,
              backgroundColor: "rgba(10, 18, 32, 0.94)",
              border: "2px solid rgba(52, 211, 153, 0.48)",
              boxShadow: "0 30px 90px rgba(16, 185, 129, 0.26)",
              overflow: "hidden",
              transform: `translateY(${interpolate(webIn, [0, 1], [54, 0]) + floatY}px) scale(${interpolate(webIn, [0, 1], [0.9, 1])})`,
              opacity: webIn,
            }}
          >
            <div
              style={{
                height: 54,
                backgroundColor: "rgba(255,255,255,0.04)",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                padding: "0 20px",
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#EF4444" }} />
                <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#F59E0B" }} />
                <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#10B981" }} />
              </div>
              <div
                style={{
                  flex: 1,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: "rgba(16,185,129,0.14)",
                  border: "1px solid rgba(52,211,153,0.35)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  fontFamily: FONT_MONO,
                  fontSize: 17,
                  fontWeight: 700,
                  color: "#6EE7B7",
                }}
              >
                <Lock size={14} color="#34D399" />
                https://tonbusiness.com
              </div>
            </div>

            <div style={{ padding: "24px 104px 24px 26px" }}>
              <div
                style={{
                  borderRadius: 18,
                  padding: 22,
                  background: "linear-gradient(135deg, rgba(16,185,129,0.24), rgba(6,182,212,0.14))",
                  border: "1px solid rgba(52,211,153,0.3)",
                  marginBottom: 18,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: "#6EE7B7" }}>
                  SITE WEB OFFICIEL
                </div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 31, fontWeight: 900, color: "#FFFFFF", marginTop: 4 }}>
                  Ta Marque • 24h/24
                </div>
                <div
                  style={{
                    display: "inline-block",
                    marginTop: 14,
                    padding: "9px 20px",
                    borderRadius: 10,
                    backgroundColor: "#10B981",
                    color: "#022C22",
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
                      padding: "16px 14px",
                      borderRadius: 14,
                      backgroundColor: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.1)",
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
                    <Check size={19} color="#34D399" strokeWidth={3} style={{ flexShrink: 0 }} />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile App Frame */}
          <div
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: 268,
              height: 455,
              borderRadius: 40,
              backgroundColor: "#0B1221",
              border: "4px solid #38BDF8",
              boxShadow: "0 30px 80px rgba(6, 182, 212, 0.38)",
              padding: 16,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transform: `translateY(${interpolate(appIn, [0, 1], [75, 0]) - floatY}px) scale(${interpolate(appIn, [0, 1], [0.85, 1])})`,
              opacity: appIn,
            }}
          >
            <div style={{ width: 80, height: 9, borderRadius: 99, backgroundColor: "#1E293B", margin: "4px auto 10px" }} />
            <div
              style={{
                flex: 1,
                borderRadius: 22,
                background: "linear-gradient(180deg, rgba(6,182,212,0.22), rgba(16,185,129,0.12))",
                border: "1px solid rgba(56,189,248,0.32)",
                padding: 16,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  background: "linear-gradient(135deg, #10B981, #06B6D4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Smartphone size={36} color="#FFFFFF" strokeWidth={2.4} />
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>
                TON APP MOBILE
              </div>
              <div style={{ fontFamily: FONT_UI, fontSize: 17, fontWeight: 600, color: "#BAE6FD", lineHeight: 1.35 }}>
                iOS & Android dans la poche de tes clients
              </div>
              <div
                style={{
                  width: "100%",
                  padding: "9px 0",
                  borderRadius: 10,
                  backgroundColor: "rgba(16,185,129,0.24)",
                  border: "1px solid #34D399",
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#6EE7B7",
                }}
              >
                PUSH DIRECT ✓
              </div>
            </div>
            <div style={{ width: 88, height: 5, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.28)", margin: "10px auto 0" }} />
          </div>
        </div>

        {/* Ownership Seal */}
        {frame >= sec(3.6) ? (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "18px 34px",
              borderRadius: 16,
              background: "linear-gradient(135deg, rgba(16,185,129,0.28), rgba(6,182,212,0.24))",
              border: "2px solid #34D399",
              boxShadow: "0 18px 50px rgba(16,185,129,0.34)",
              transform: `scale(${interpolate(sealIn, [0, 1], [0.85, 1])})`,
              opacity: sealIn,
            }}
          >
            <ShieldCheck size={34} color="#34D399" />
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 900, color: "#FFFFFF", letterSpacing: "0.04em" }}>
              100% PROPRIÉTÉ TOTALE
            </span>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DOC SCENE 6: THE 5 PILLARS DOSSIER CHECKLIST (37.80s - 44.35s)
 * ============================================================================ */
export const DocScene6Pillars: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = sec(44.35 - 37.8);
  const opacity = useSceneFade(duration, 6, 8);

  const headerIn = spring({ frame, fps, config: { damping: 16, stiffness: 200 } });

  const pillars = [
    { num: "01", label: "Ton identité numérique", cue: sec(0.18), icon: Globe, highlight: false },
    { num: "02", label: "Ta boutique en ligne", cue: sec(1.68), icon: ShoppingBag, highlight: false },
    { num: "03", label: "Ta clientèle", cue: sec(2.86), icon: Users, highlight: false },
    { num: "04", label: "Ton espace de vente", cue: sec(3.94), icon: Store, highlight: false },
    { num: "05", label: "Ton indépendance", cue: sec(5.26), icon: Rocket, highlight: true },
  ];

  return (
    <AbsoluteFill style={{ opacity }}>
      <CinemaBackdrop
        broll="coding"
        brollOpacity={0.42}
        kenBurnsStart={1.04}
        kenBurnsEnd={1.12}
        filter="contrast(1.15) saturate(0.85) brightness(0.42)"
        tintColor="#022C22"
        tintOpacity={0.4}
        durationInFrames={duration}
      />

      <AbsoluteFill
        style={{
          padding: "120px 58px 280px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <div style={{ textAlign: "center", opacity: headerIn }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#34D399", letterSpacing: "0.14em" }}>
            ACTIFS NUMÉRIQUES // CONTRÔLE TOTAL
          </div>
          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 900, color: "#FFFFFF", margin: "6px 0 0" }}>
            Ce que tu construis
          </h2>
        </div>

        <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 18 }}>
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            const active = frame >= item.cue;
            const isLatest = active && (idx === pillars.length - 1 || frame < pillars[idx + 1].cue);
            const sp = spring({
              frame: Math.max(0, frame - item.cue),
              fps,
              config: { damping: 14, stiffness: 220 },
            });

            return (
              <div
                key={item.num}
                style={{
                  opacity: active ? sp : 0.16,
                  transform: `translateX(${active ? interpolate(sp, [0, 1], [-42, 0]) : -20}px) scale(${isLatest ? 1.025 : 1})`,
                  background:
                    item.highlight && active
                      ? "linear-gradient(135deg, rgba(16,185,129,0.38), rgba(245,158,11,0.24))"
                      : isLatest
                        ? "rgba(16, 185, 129, 0.2)"
                        : "rgba(11, 18, 32, 0.9)",
                  border: `2px solid ${
                    item.highlight && active
                      ? "#FBBF24"
                      : isLatest
                        ? "#34D399"
                        : active
                          ? "rgba(52,211,153,0.35)"
                          : "rgba(255,255,255,0.08)"
                  }`,
                  borderRadius: 20,
                  padding: "22px 28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  boxShadow: isLatest || (item.highlight && active) ? "0 18px 46px rgba(16,185,129,0.28)" : "0 10px 28px rgba(0,0,0,0.35)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 22,
                      fontWeight: 700,
                      color: item.highlight && active ? "#FBBF24" : active ? "#34D399" : "#475569",
                    }}
                  >
                    {item.num}
                  </span>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 14,
                      backgroundColor: active ? "rgba(16,185,129,0.22)" : "rgba(255,255,255,0.05)",
                      border: `1.5px solid ${active ? "#34D399" : "rgba(255,255,255,0.1)"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={28} color={active ? "#34D399" : "#64748B"} />
                  </div>
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: item.highlight ? 36 : 33, fontWeight: 900, color: active ? "#FFFFFF" : "#64748B" }}>
                    {item.label}
                  </span>
                </div>

                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    backgroundColor: item.highlight && active ? "#FBBF24" : active ? "#10B981" : "transparent",
                    border: `2.5px solid ${item.highlight && active ? "#FDE68A" : active ? "#34D399" : "rgba(255,255,255,0.16)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {active ? <Check size={26} color="#022C22" strokeWidth={3.2} /> : null}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
