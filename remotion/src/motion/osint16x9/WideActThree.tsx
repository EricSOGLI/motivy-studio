import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BadgeCheck, Calendar, Code2, Globe, MessageSquare, Send, Smartphone, Terminal } from "lucide-react";
import { CornerBrackets, HandDrawnAnnotation, OsintCanvas } from "../osint/OsintPrimitives";
import { PORTFOLIO_INFO } from "../portfolioManifest";
import { FONT_DISPLAY, FONT_MONO, FONT_SERIF, FONT_UI, sec60 } from "../timelineData";
import { SILKY_SPRING, useCinemaTransition } from "./motionCurve";

/* ============================================================================
 * WIDE SCENE 7: WIREFRAME QUOTE + RETICLE (44.35s - 47.65s) @ 60fps
 * ============================================================================ */
export const WideScene7WireframeQuote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec60(47.65 - 44.35);
  const { opacity, scale } = useCinemaTransition(dur, { fadeInSec: 0.2, fadeOutSec: 0.25 });

  const l1 = spring({ frame, fps, config: SILKY_SPRING });
  const l2 = spring({ frame: Math.max(0, frame - sec60(0.45)), fps, config: SILKY_SPRING });
  const l3 = spring({ frame: Math.max(0, frame - sec60(0.95)), fps, config: SILKY_SPRING });

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas accentColor="#F5A623" backdropOpacity={0} durationInFrames={dur} />

      <AbsoluteFill
        style={{
          padding: "80px 100px 90px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
          transform: `scale(${scale})`,
        }}
      >
        <CornerBrackets color="#F5A623" size={26} padding={18}>
          <div style={{ width: 680, height: 185, backgroundColor: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <svg width="100%" height="100%" viewBox="0 0 680 185">
              <path
                d="M 20 140 L 110 140 L 110 85 L 175 85 L 175 140 L 235 140 L 235 50 L 320 50 L 320 140 L 385 140 L 385 90 L 455 90 L 455 140 L 520 140 L 520 68 L 595 68 L 595 140 L 660 140"
                fill="none"
                stroke="rgba(248,250,252,0.78)"
                strokeWidth="2"
              />
              <path d="M 10 156 L 235 156 L 258 168 L 282 148 L 315 162 L 670 156" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="8 6" />
              <g transform="translate(278, 95)">
                <circle r="18" fill="none" stroke="#F5A623" strokeWidth="2" />
                <circle r="5" fill="#F5A623" />
                <line x1="-26" y1="0" x2="26" y2="0" stroke="#F5A623" strokeWidth="1.5" />
                <line x1="0" y1="-26" x2="0" y2="26" stroke="#F5A623" strokeWidth="1.5" />
              </g>
            </svg>
          </div>
        </CornerBrackets>

        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 68, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.08, opacity: l1, transform: `translateY(${interpolate(l1, [0, 1], [20, 0])}px)` }}>
            Ne construis pas ton business
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 52, fontWeight: 800, color: "#CBD5E1", opacity: l2 }}>
            SUR UN TERRAIN
          </div>
          <div style={{ opacity: l3, transform: `scale(${interpolate(l3, [0, 1], [0.94, 1])})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 64, fontWeight: 900, color: "#F5A623" }}>
              QUE TU NE POSSÈDES PAS.
            </span>
            <HandDrawnAnnotation
              width={740}
              height={20}
              d="M 8 11 Q 370 2 730 12"
              startPoint={[8, 11]}
              endPoint={[730, 12]}
              startFrame={sec60(1.2)}
              duration={34}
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
 * WIDE SCENE 8: 16:9 REAL PORTFOLIO + TERMINAL -> t_140.jpg 01/02/03 TREE
 * ============================================================================ */
export const WideScene8PortfolioAuthority: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec60(59.35 - 47.65);
  const { opacity, scale } = useCinemaTransition(dur, { fadeInSec: 0.25, fadeOutSec: 0.25 });

  const splitAt = sec60(5.75);
  const isBeatB = frame >= splitAt;
  const beatBIn = spring({ frame: Math.max(0, frame - splitAt), fps, config: SILKY_SPRING });

  const projectsAlpha = interpolate(frame, [sec60(2.4), sec60(3.1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camZoom = interpolate(frame, [0, splitAt], [1.0, 1.055], { extrapolateRight: "clamp" });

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
          padding: "84px 76px 120px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          transform: `scale(${scale})`,
        }}
      >
        {!isBeatB ? (
          <div style={{ width: 1660, display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 48 }}>
            {/* Left: Real Portfolio Frame */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#34D399", letterSpacing: "0.14em" }}>
                PROFIL VÉRIFIÉ // {PORTFOLIO_INFO.url.replace("https://", "")}
              </span>

              <CornerBrackets color="#10B981" size={26} padding={14}>
                <div style={{ width: 960, height: 600, position: "relative", overflow: "hidden", border: "1px solid rgba(255,255,255,0.16)", backgroundColor: "#0D0F12" }}>
                  <Img
                    src={staticFile("portfolio/portfolio-desktop-hero.png")}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${camZoom})` }}
                  />
                  {projectsAlpha > 0.01 ? (
                    <Img
                      src={staticFile("portfolio/portfolio-desktop-projects.png")}
                      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: projectsAlpha, transform: `scale(${1 + projectsAlpha * 0.04})` }}
                    />
                  ) : null}

                  <div style={{ position: "absolute", left: 60, bottom: 14 }}>
                    <HandDrawnAnnotation
                      width={340}
                      height={22}
                      d="M 4 12 Q 170 4 330 14"
                      startPoint={[4, 12]}
                      endPoint={[330, 14]}
                      startFrame={sec60(3.15)}
                      duration={32}
                      color="#FACC15"
                      strokeWidth={6}
                    />
                  </div>
                </div>
              </CornerBrackets>
            </div>

            {/* Right: OSINT Terminal */}
            <div
              style={{
                width: 610,
                backgroundColor: "#0D0F12",
                border: "1px solid rgba(255,255,255,0.14)",
                borderTop: "32px solid #181B20",
                padding: "32px 28px",
                position: "relative",
                boxShadow: "0 24px 70px rgba(0,0,0,0.8)",
              }}
            >
              <div style={{ position: "absolute", top: -24, left: 16, display: "flex", alignItems: "center", gap: 8, fontFamily: FONT_MONO, fontSize: 14, color: "#94A3B8" }}>
                <Terminal size={15} color="#34D399" />
                studio@motivy-demo:~
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {lines.map((line, i) => {
                  const startF = i * sec60(0.8);
                  if (frame < startF) return null;
                  const chars = Math.min(line.length, Math.floor((frame - startF) * 0.9));
                  return (
                    <div
                      key={i}
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 22,
                        fontWeight: 700,
                        lineHeight: 1.35,
                        color: i === 0 ? "#38BDF8" : i === 1 ? "#34D399" : i === 3 ? "#FACC15" : "#E2E8F0",
                      }}
                    >
                      {line.slice(0, chars)}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Beat B: Exact t_140.jpg Widescreen 01 / 02 / 03 Tactical Layout */
          <div style={{ width: 1520, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: beatBIn }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 22px", border: "1px solid #34D399", backgroundColor: "rgba(16,185,129,0.12)" }}>
              <Calendar size={20} color="#F5A623" />
              <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.08em" }}>
                CETTE SEMAINE • PLACES OUVERTES
              </span>
            </div>

            <CornerBrackets color="#F5A623" size={24} padding={12}>
              <div style={{ width: 720, height: 365, overflow: "hidden", position: "relative", border: "1px solid rgba(255,255,255,0.15)" }}>
                <Img src={staticFile("portfolio/portfolio-desktop-projects.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, transparent 42%, rgba(11,12,14,0.96) 90%)",
                    display: "flex",
                    alignItems: "flex-end",
                    padding: "16px 24px",
                  }}
                >
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                    TRANSFORMATION DIGITALE
                  </span>
                </div>
              </div>
            </CornerBrackets>

            <svg width="1440" height="52" viewBox="0 0 1440 52">
              <path d="M 720 0 L 720 24 M 235 24 L 1205 24 M 235 24 L 235 52 M 720 24 L 720 52 M 1205 24 L 1205 52" fill="none" stroke="rgba(245,166,35,0.65)" strokeWidth="2" />
            </svg>

            <div style={{ width: 1440, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 26 }}>
              {[
                { num: "01", title: "Sites Web", sub: "Vitrine, SaaS & E-commerce", icon: Globe, cue: 0 },
                { num: "02", title: "Apps Mobiles", sub: "iOS & Android natif", icon: Smartphone, cue: 24 },
                { num: "03", title: "Accompagnement", sub: "Entrepreneurs & Entreprises", icon: Code2, cue: 48 },
              ].map((card) => {
                const Icon = card.icon;
                const sp = spring({ frame: Math.max(0, frame - (splitAt + card.cue)), fps, config: SILKY_SPRING });
                return (
                  <div
                    key={card.num}
                    style={{
                      backgroundColor: "#0D0F12",
                      border: "1px solid rgba(255,255,255,0.14)",
                      borderTop: "3px solid #F5A623",
                      padding: "24px 24px",
                      opacity: sp,
                      transform: `translateY(${interpolate(sp, [0, 1], [16, 0])}px)`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#F5A623" }}>{card.num}</span>
                      <Icon size={24} color="#34D399" />
                    </div>
                    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color: "#FFFFFF" }}>{card.title}</div>
                    <div style={{ fontFamily: FONT_UI, fontSize: 18, color: "#94A3B8", marginTop: 6 }}>{card.sub}</div>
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
 * WIDE SCENE 9: CTA COMMENTE BESOIN (59.35s - 64.00s) @ 60fps
 * ============================================================================ */
export const WideScene9Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec60(64.0 - 59.35);
  const { opacity, scale } = useCinemaTransition(dur, { fadeInSec: 0.2, fadeOutSec: 0.0 });

  const heroIn = spring({ frame, fps, config: SILKY_SPRING });
  const word = "BESOIN";
  const typedCount = Math.min(
    word.length,
    Math.max(0, Math.floor(interpolate(frame, [sec60(0.6), sec60(1.4)], [0, word.length + 0.99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))),
  );
  const typedText = word.slice(0, typedCount);
  const sent = frame >= sec60(1.6);
  const replyIn = spring({ frame: Math.max(0, frame - sec60(1.75)), fps, config: SILKY_SPRING });
  const sheenPos = interpolate(frame % 88, [0, 56], [-140, 140], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas broll="smartphone" backdropOpacity={0.14} accentColor="#10B981" durationInFrames={dur} />

      <AbsoluteFill
        style={{
          padding: "84px 100px 125px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
          transform: `scale(${scale})`,
        }}
      >
        <div style={{ textAlign: "center", opacity: heroIn }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, color: "#F5A623", letterSpacing: "0.16em", marginBottom: 10 }}>
            PASSE À L&apos;ACTION MAINTENANT
          </div>
          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 900, color: "#FFFFFF", margin: 0 }}>
            Commente le mot
          </h2>
        </div>

        <CornerBrackets color="#10B981" size={28} padding={16}>
          <div
            style={{
              position: "relative",
              padding: "28px 86px",
              background: "linear-gradient(135deg, #10B981, #059669)",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              gap: 22,
              boxShadow: "0 20px 70px rgba(16,185,129,0.45)",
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
            <MessageSquare size={52} color="#052E16" strokeWidth={2.6} />
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 78, fontWeight: 900, color: "#052E16", letterSpacing: "0.08em" }}>
              BESOIN
            </span>
          </div>
        </CornerBrackets>

        <div style={{ width: 920, display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              backgroundColor: "#0D0F12",
              border: "1px solid rgba(255,255,255,0.18)",
              padding: "16px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.08em" }}>
              <span style={{ color: "#34D399", marginRight: 12 }}>&gt;</span>
              {typedText}
              {!sent && frame % 24 < 12 ? <span style={{ color: "#F5A623" }}>_</span> : null}
            </div>
            <div style={{ width: 50, height: 50, backgroundColor: sent ? "#10B981" : "#1E293B", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Send size={22} color="#FFFFFF" />
            </div>
          </div>

          {sent ? (
            <div
              style={{
                backgroundColor: "rgba(16,185,129,0.12)",
                border: "1px solid #34D399",
                borderLeft: "4px solid #34D399",
                padding: "20px 26px",
                display: "flex",
                alignItems: "center",
                gap: 18,
                opacity: replyIn,
                transform: `translateY(${interpolate(replyIn, [0, 1], [14, 0])}px)`,
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>Studio Créateur</span>
                  <BadgeCheck size={20} color="#34D399" />
                  <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: "#6EE7B7" }}>
                    {PORTFOLIO_INFO.url.replace("https://", "")}
                  </span>
                </div>
                <div style={{ fontFamily: FONT_UI, fontSize: 22, fontWeight: 600, color: "#E2E8F0", marginTop: 4 }}>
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
