import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BadgeCheck, Calendar, Code2, Globe, MessageSquare, Send, Smartphone, Terminal } from "lucide-react";
import { PORTFOLIO_INFO } from "../portfolioManifest";
import { FONT_DISPLAY, FONT_MONO, FONT_SERIF, FONT_UI, sec } from "../timelineData";
import { CornerBrackets, HandDrawnAnnotation, OsintCanvas } from "./OsintPrimitives";

const useSceneOpacity = (dur: number, fi = 5, fo = 6) => {
  const frame = useCurrentFrame();
  const a = fi > 0 ? interpolate(frame, [0, fi], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const b = fo > 0 ? interpolate(frame, [dur - fo, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return a * b;
};

/* ============================================================================
 * OSINT SCENE 7: WIREFRAME QUOTE + RETICLE (44.35s - 47.65s)
 * Reference frame t_140.jpg inspiration (minimal wireframe + CornerBrackets)
 * ============================================================================ */
export const OsintScene7WireframeQuote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(47.65 - 44.35);
  const opacity = useSceneOpacity(dur, 4, 6);

  const l1 = spring({ frame, fps, config: { damping: 14, stiffness: 210 } });
  const l2 = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 210 } });
  const l3 = spring({ frame: Math.max(0, frame - 30), fps, config: { damping: 13, stiffness: 220 } });

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas accentColor="#F5A623" backdropOpacity={0} durationInFrames={dur} />

      <AbsoluteFill
        style={{
          padding: "120px 64px 180px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 34,
        }}
      >
        {/* Minimalist Wireframe Architectural Foundation Schematic inside CornerBrackets */}
        <CornerBrackets color="#F5A623" size={26} padding={18}>
          <div style={{ width: 520, height: 185, backgroundColor: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", position: "relative" }}>
            <svg width="100%" height="100%" viewBox="0 0 520 185">
              {/* Wireframe city / platform skyline + cracked base */}
              <path
                d="M 20 140 L 85 140 L 85 88 L 135 88 L 135 140 L 180 140 L 180 58 L 245 58 L 245 140 L 295 140 L 295 95 L 350 95 L 350 140 L 400 140 L 400 72 L 455 72 L 455 140 L 500 140"
                fill="none"
                stroke="rgba(248,250,252,0.75)"
                strokeWidth="2"
              />
              {/* Cracked rented ground line */}
              <path d="M 10 154 L 180 154 L 195 166 L 215 148 L 240 162 L 510 154" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="8 6" />
              {/* Targeting Reticles */}
              <g transform="translate(212, 95)">
                <circle r="18" fill="none" stroke="#F5A623" strokeWidth="2" />
                <circle r="5" fill="#F5A623" />
                <line x1="-26" y1="0" x2="26" y2="0" stroke="#F5A623" strokeWidth="1.5" />
                <line x1="0" y1="-26" x2="0" y2="26" stroke="#F5A623" strokeWidth="1.5" />
              </g>
            </svg>
          </div>
        </CornerBrackets>

        {/* Monumental Typo (Captions hidden here!) */}
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.08, opacity: l1, transform: `translateY(${interpolate(l1, [0, 1], [22, 0])}px)` }}>
            Ne construis pas ton business
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 48, fontWeight: 800, color: "#CBD5E1", opacity: l2 }}>
            SUR UN TERRAIN
          </div>
          <div style={{ opacity: l3, transform: `scale(${interpolate(l3, [0, 1], [0.92, 1])})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 56, fontWeight: 900, color: "#F5A623" }}>
              QUE TU NE POSSÈDES PAS.
            </span>
            <HandDrawnAnnotation
              width={660}
              height={20}
              d="M 8 11 Q 330 2 650 12"
              startPoint={[8, 11]}
              endPoint={[650, 12]}
              startFrame={36}
              duration={18}
              color="#FACC15"
              strokeWidth={7}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * OSINT SCENE 8: REAL PORTFOLIO SHOWCASE + TERMINAL + 01/02/03 TREE (47.65s - 59.35s)
 * ============================================================================ */
export const OsintScene8PortfolioAuthority: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(59.35 - 47.65);
  const opacity = useSceneOpacity(dur, 4, 6);

  // Beat A (0 - 5.75s local = 47.65 - 53.40s): Creator Authority + Portfolio Hero & Projects + OSINT Terminal
  // Beat B (5.75 - 11.70s local = 53.40 - 59.35s): t_140.jpg 01/02/03 Tree + Places Ouvertes
  const splitAt = sec(5.75);
  const isBeatB = frame >= splitAt;
  const beatBIn = spring({ frame: Math.max(0, frame - splitAt), fps, config: { damping: 15, stiffness: 185 } });

  // Beat A crossfades from Hero -> Projects Showcase
  const projectsAlpha = interpolate(frame, [sec(2.4), sec(3.1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camZoom = interpolate(frame, [0, splitAt], [1.0, 1.06], { extrapolateRight: "clamp" });

  // Terminal typewriter lines
  const lines = [
    "$ whoami",
    "[+] Studio Créateur — Développeur Full Stack",
    "[+] Spécialité : Sites Web & Apps Mobiles",
    `[+] Live : ${PORTFOLIO_INFO.url}`,
  ];

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas accentColor="#10B981" backdropOpacity={0.08} durationInFrames={dur} />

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
        {!isBeatB ? (
          <>
            <div style={{ textAlign: "center" }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#34D399", letterSpacing: "0.14em" }}>
                PROFIL VÉRIFIÉ // {PORTFOLIO_INFO.url.replace("https://", "")}
              </span>
            </div>

            {/* Real Portfolio Framed inside Tactical CornerBrackets */}
            <CornerBrackets color="#10B981" size={26} padding={14}>
              <div
                style={{
                  width: 860,
                  height: 538,
                  position: "relative",
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.16)",
                  backgroundColor: "#0D0F12",
                }}
              >
                <Img
                  src={staticFile("portfolio/portfolio-desktop-hero.png")}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${camZoom})`,
                  }}
                />
                {projectsAlpha > 0.01 ? (
                  <Img
                    src={staticFile("portfolio/portfolio-desktop-projects.png")}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      opacity: projectsAlpha,
                      transform: `scale(${1 + projectsAlpha * 0.04})`,
                    }}
                  />
                ) : null}

                {/* Marker Annotation Highlighting Real Projects */}
                <div style={{ position: "absolute", left: 60, bottom: 12 }}>
                  <HandDrawnAnnotation
                    width={310}
                    height={22}
                    d="M 4 12 Q 155 4 300 14"
                    startPoint={[4, 12]}
                    endPoint={[300, 14]}
                    startFrame={sec(3.15)}
                    duration={18}
                    color="#FACC15"
                    strokeWidth={6}
                  />
                </div>
              </div>
            </CornerBrackets>

            {/* OSINT Terminal Box (t_027.jpg style) */}
            <div
              style={{
                width: 880,
                backgroundColor: "#0D0F12",
                border: "1px solid rgba(255,255,255,0.14)",
                borderTop: "28px solid #181B20",
                padding: "18px 24px",
                position: "relative",
                boxShadow: "0 22px 60px rgba(0,0,0,0.75)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -22,
                  left: 16,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  color: "#94A3B8",
                }}
              >
                <Terminal size={14} color="#34D399" />
                studio@motivy-demo:~
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {lines.map((line, i) => {
                  const startF = i * 24;
                  if (frame < startF) return null;
                  const chars = Math.min(line.length, Math.floor((frame - startF) * 1.8));
                  const shown = line.slice(0, chars);
                  return (
                    <div
                      key={i}
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 21,
                        fontWeight: 700,
                        color: i === 0 ? "#38BDF8" : i === 1 ? "#34D399" : i === 3 ? "#FACC15" : "#E2E8F0",
                      }}
                    >
                      {shown}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          /* Beat B: t_140.jpg 01 / 02 / 03 Tactical Layout + Places Ouvertes */
          <div
            style={{
              width: 900,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              opacity: beatBIn,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 20px", border: "1px solid #34D399", backgroundColor: "rgba(16,185,129,0.12)" }}>
              <Calendar size={20} color="#F5A623" />
              <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.08em" }}>
                CETTE SEMAINE • PLACES OUVERTES
              </span>
            </div>

            {/* Top Portfolio Showcase Box inside CornerBrackets */}
            <CornerBrackets color="#F5A623" size={24} padding={12}>
              <div style={{ width: 640, height: 390, overflow: "hidden", position: "relative", border: "1px solid rgba(255,255,255,0.15)" }}>
                <Img
                  src={staticFile("portfolio/portfolio-desktop-projects.png")}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, transparent 42%, rgba(11,12,14,0.96) 90%)",
                    display: "flex",
                    alignItems: "flex-end",
                    padding: "16px 20px",
                  }}
                >
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>
                    TRANSFORMATION DIGITALE
                  </span>
                </div>
              </div>
            </CornerBrackets>

            {/* Orthogonal Branching Connector Lines */}
            <svg width="860" height="54" viewBox="0 0 860 54">
              <path d="M 430 0 L 430 26 M 140 26 L 720 26 M 140 26 L 140 54 M 430 26 L 430 54 M 720 26 L 720 54" fill="none" stroke="rgba(245,166,35,0.65)" strokeWidth="2" />
            </svg>

            {/* 3 Sharp Charcoal Cards: 01 / 02 / 03 */}
            <div style={{ width: 880, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              {[
                { num: "01", title: "Sites Web", sub: "Vitrine & E-commerce", icon: Globe, cue: 0 },
                { num: "02", title: "Apps Mobiles", sub: "iOS & Android", icon: Smartphone, cue: 14 },
                { num: "03", title: "Accompagnement", sub: "Entrepreneurs & Entreprises", icon: Code2, cue: 28 },
              ].map((card) => {
                const Icon = card.icon;
                const sp = spring({ frame: Math.max(0, frame - (splitAt + card.cue)), fps, config: { damping: 14, stiffness: 200 } });
                return (
                  <div
                    key={card.num}
                    style={{
                      backgroundColor: "#0D0F12",
                      border: "1px solid rgba(255,255,255,0.14)",
                      borderTop: "2.5px solid #F5A623",
                      padding: "20px 18px",
                      opacity: sp,
                      transform: `translateY(${interpolate(sp, [0, 1], [18, 0])}px)`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: "#F5A623" }}>
                        {card.num}
                      </span>
                      <Icon size={22} color="#34D399" />
                    </div>
                    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 23, fontWeight: 800, color: "#FFFFFF" }}>
                      {card.title}
                    </div>
                    <div style={{ fontFamily: FONT_UI, fontSize: 16, color: "#94A3B8", marginTop: 6, lineHeight: 1.3 }}>
                      {card.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * OSINT SCENE 9: CTA COMMENTE BESOIN (59.35s - 64.00s)
 * ============================================================================ */
export const OsintScene9Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(64.0 - 59.35);
  const opacity = useSceneOpacity(dur, 4, 0);

  const heroIn = spring({ frame, fps, config: { damping: 13, stiffness: 200 } });
  const word = "BESOIN";
  const typedCount = Math.min(
    word.length,
    Math.max(0, Math.floor(interpolate(frame, [18, 42], [0, word.length + 0.99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))),
  );
  const typedText = word.slice(0, typedCount);
  const sent = frame >= 48;
  const replyIn = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 14, stiffness: 210 } });
  const sheenPos = interpolate(frame % 44, [0, 28], [-140, 140], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas broll="smartphone" backdropOpacity={0.14} accentColor="#10B981" durationInFrames={dur} />

      <AbsoluteFill
        style={{
          padding: "120px 60px 230px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
        }}
      >
        <div style={{ textAlign: "center", opacity: heroIn }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#F5A623", letterSpacing: "0.14em", marginBottom: 10 }}>
            PASSE À L&apos;ACTION MAINTENANT
          </div>
          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 900, color: "#FFFFFF", margin: 0 }}>
            Commente le mot
          </h2>
        </div>

        {/* Hero Sharp Tactical CTA inside CornerBrackets */}
        <CornerBrackets color="#10B981" size={28} padding={16}>
          <div
            style={{
              position: "relative",
              padding: "28px 72px",
              background: "linear-gradient(135deg, #10B981, #059669)",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              gap: 20,
              boxShadow: "0 20px 70px rgba(16,185,129,0.45)",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -40,
                bottom: -40,
                left: `${sheenPos}%`,
                width: 100,
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                transform: "skewX(-24deg)",
              }}
            />
            <MessageSquare size={48} color="#052E16" strokeWidth={2.6} />
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 74, fontWeight: 900, color: "#052E16", letterSpacing: "0.08em" }}>
              BESOIN
            </span>
          </div>
        </CornerBrackets>

        {/* Monospace Command Input + Verified Reply */}
        <div style={{ width: 840, display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              backgroundColor: "#0D0F12",
              border: "1px solid rgba(255,255,255,0.18)",
              padding: "16px 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.08em" }}>
              <span style={{ color: "#34D399", marginRight: 12 }}>&gt;</span>
              {typedText}
              {!sent && frame % 12 < 6 ? <span style={{ color: "#F5A623" }}>_</span> : null}
            </div>
            <div
              style={{
                width: 50,
                height: 50,
                backgroundColor: sent ? "#10B981" : "#1E293B",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Send size={22} color="#FFFFFF" />
            </div>
          </div>

          {sent ? (
            <div
              style={{
                backgroundColor: "rgba(16,185,129,0.12)",
                border: "1px solid #34D399",
                borderLeft: "4px solid #34D399",
                padding: "20px 24px",
                display: "flex",
                alignItems: "center",
                gap: 18,
                opacity: replyIn,
                transform: `translateY(${interpolate(replyIn, [0, 1], [16, 0])}px)`,
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 23, fontWeight: 800, color: "#FFFFFF" }}>
                    Studio Créateur
                  </span>
                  <BadgeCheck size={20} color="#34D399" />
                  <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: "#6EE7B7" }}>
                    {PORTFOLIO_INFO.url.replace("https://", "")}
                  </span>
                </div>
                <div style={{ fontFamily: FONT_UI, fontSize: 21, fontWeight: 600, color: "#E2E8F0", marginTop: 4 }}>
                  Je prends contact avec toi pour discuter de ton projet !
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
