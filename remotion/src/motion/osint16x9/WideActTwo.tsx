import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  Activity,
  Check,
  Code,
  Database,
  Globe,
  Lock,
  MessageCircle,
  MousePointer,
  Rocket,
  Server,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { FacebookLogo, InstagramLogo, WhatsAppLogo } from "../components/BrandIcons";
import { CornerBrackets, HandDrawnAnnotation, OsintCanvas, ScannerBeam } from "../osint/OsintPrimitives";
import { PORTFOLIO_INFO } from "../portfolioManifest";
import { FONT_DISPLAY, FONT_MONO, FONT_SERIF, FONT_UI, sec60 } from "../timelineData";
import { SILKY_SPRING, useCinemaTransition } from "./motionCurve";

/* ============================================================================
 * WIDE SCENE 4: 16:9 SIDE-BY-SIDE SCANNER COMPARE (t_090.jpg exact replica)
 * ============================================================================ */
export const WideScene4ScannerCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec60(32.0 - 21.75);
  const { opacity, scale } = useCinemaTransition(dur, { fadeInSec: 0.25, fadeOutSec: 0.25 });

  const panelIn = spring({ frame, fps, config: SILKY_SPRING });
  const verdictAt = sec60(6.75);
  const footerAt = sec60(8.2);

  const rentedTiles = [
    { label: "Page Facebook", cue: sec60(3.37), icon: "fb" },
    { label: "Groupe WhatsApp", cue: sec60(4.55), icon: "wa" },
    { label: "Compte Instagram", cue: sec60(5.65), icon: "ig" },
    { label: "Algorithme", cue: sec60(3.85), icon: "algo" },
    { label: "Audience louée", cue: sec60(4.95), icon: "aud" },
    { label: "Messagerie", cue: sec60(6.05), icon: "msg" },
  ];

  const ownedGhost = [
    { label: "0 % Contrôle", icon: Lock },
    { label: "0 % Base clients", icon: Users },
    { label: "0 % Code source", icon: Code },
    { label: "0 % Domaine", icon: Globe },
    { label: "0 % Données", icon: Database },
    { label: "0 % Indépendance", icon: Server },
  ];

  const renderTileIcon = (key: string, lit: boolean) => {
    if (key === "fb") return <FacebookLogo size={38} />;
    if (key === "wa") return <WhatsAppLogo size={38} />;
    if (key === "ig") return <InstagramLogo size={38} />;
    const color = lit ? "#F5A623" : "#64748B";
    if (key === "algo") return <Activity size={32} color={color} strokeWidth={1.8} />;
    if (key === "aud") return <Users size={32} color={color} strokeWidth={1.8} />;
    return <MessageCircle size={32} color={color} strokeWidth={1.8} />;
  };

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas
        broll="city-night"
        backdropOpacity={0.14}
        backdropFilter="grayscale(0.85) contrast(1.2) brightness(0.45)"
        accentColor="#F5A623"
        durationInFrames={dur}
      />

      <AbsoluteFill
        style={{
          padding: "86px 76px 125px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          transform: `scale(${scale})`,
        }}
      >
        {/* 3D Tilted Widescreen Panel: Left = Plateformes Louées | Right = Propriété Réelle */}
        <div
          style={{
            position: "relative",
            width: 1620,
            backgroundColor: "#0D0F12",
            border: "1px solid rgba(255,255,255,0.12)",
            borderLeft: "4px solid #F5A623",
            padding: "28px 34px",
            boxShadow: "0 30px 90px rgba(0,0,0,0.8)",
            transform: `perspective(1600px) rotateY(-3.5deg) rotateX(1.5deg) scale(${interpolate(panelIn, [0, 1], [0.95, 1])})`,
            opacity: panelIn,
            overflow: "hidden",
          }}
        >
          <ScannerBeam startFrame={sec60(3.2)} duration={200} color="#F5A623" direction="horizontal" />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              paddingBottom: 14,
              marginBottom: 22,
            }}
          >
            <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#F8FAFC" }}>@ton_business</span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: "#F5A623", letterSpacing: "0.08em" }}>
              AUDIT PLATEFORMES // LOUÉ VS PROPRIÉTÉ
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1px 1fr", gap: 34, alignItems: "stretch" }}>
            {/* Left Side: PLATEFORMES LOUÉES */}
            <div>
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#F5A623", letterSpacing: "0.18em" }}>
                  PLATEFORMES LOUÉES
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                {rentedTiles.map((tile) => {
                  const lit = frame >= tile.cue;
                  const sp = spring({ frame: Math.max(0, frame - tile.cue), fps, config: SILKY_SPRING });
                  return (
                    <div
                      key={tile.label}
                      style={{
                        position: "relative",
                        backgroundColor: lit ? "rgba(245,166,35,0.08)" : "rgba(255,255,255,0.02)",
                        border: `1px solid ${lit ? "#F5A623" : "rgba(255,255,255,0.12)"}`,
                        padding: "24px 12px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 10,
                        opacity: lit ? 1 : 0.45,
                        transform: `scale(${lit ? interpolate(sp, [0, 1], [0.95, 1]) : 1})`,
                      }}
                    >
                      {lit ? (
                        <div
                          style={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            padding: "2px 6px",
                            backgroundColor: "rgba(239,68,68,0.22)",
                            border: "1px solid #EF4444",
                            fontFamily: FONT_MONO,
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#FCA5A5",
                          }}
                        >
                          LOUÉ
                        </div>
                      ) : null}
                      {renderTileIcon(tile.icon, lit)}
                      <span style={{ fontFamily: FONT_UI, fontSize: 18, fontWeight: 700, color: lit ? "#FFFFFF" : "#94A3B8", textAlign: "center" }}>
                        {tile.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Vertical Dashed Divider */}
            <div style={{ borderLeft: "1px dashed rgba(255,255,255,0.22)" }} />

            {/* Right Side: PROPRIÉTÉ RÉELLE (0%) */}
            <div>
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#64748B", letterSpacing: "0.18em" }}>
                  CE QUI T&apos;APPARTIENT ICI
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, opacity: 0.36 }}>
                {ownedGhost.map((g) => {
                  const Icon = g.icon;
                  return (
                    <div
                      key={g.label}
                      style={{
                        border: "1px solid rgba(255,255,255,0.14)",
                        padding: "24px 12px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 10,
                      }}
                    >
                      <Icon size={30} color="#64748B" strokeWidth={1.6} />
                      <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: "#94A3B8", textAlign: "center" }}>
                        {g.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Verdict Under Panel */}
        {frame >= verdictAt ? (
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 42, fontWeight: 900, color: "#FFFFFF" }}>
              NE T&apos;APPARTIENNENT PAS.
            </div>
            <HandDrawnAnnotation
              width={500}
              height={16}
              d="M 6 9 Q 250 2 492 10"
              startPoint={[6, 9]}
              endPoint={[492, 10]}
              startFrame={verdictAt}
              duration={32}
              color="#EF4444"
              strokeWidth={6}
            />
            {frame >= footerAt ? (
              <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: "#FCA5A5", letterSpacing: "0.06em" }}>
                Tu utilises simplement leurs services.
              </div>
            ) : null}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * WIDE SCENE 5: LIVE 60FPS SCROLLING PORTFOLIO (32.00s - 37.80s)
 * ============================================================================ */
export const WideScene5PortfolioLive: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec60(37.8 - 32.0);
  const { opacity, scale } = useCinemaTransition(dur, { fadeInSec: 0.25, fadeOutSec: 0.25 });

  const headIn = spring({ frame, fps, config: SILKY_SPRING });
  const browserIn = spring({ frame: Math.max(0, frame - 14), fps, config: SILKY_SPRING });
  const phoneIn = spring({ frame: Math.max(0, frame - sec60(1.2)), fps, config: SILKY_SPRING });
  const sealIn = spring({ frame: Math.max(0, frame - sec60(3.15)), fps, config: SILKY_SPRING });

  const desktopScrollPx = interpolate(frame, [16, dur - 18], [0, -1550], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const mobileScrollPx = interpolate(frame, [sec60(1.2), dur - 16], [0, -720], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const cursorX = interpolate(frame, [30, 150, 270], [260, 680, 460], { extrapolateRight: "clamp" });
  const cursorY = interpolate(frame, [30, 150, 270], [210, 410, 310], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas
        broll="coding"
        backdropOpacity={0.14}
        backdropFilter="contrast(1.15) brightness(0.42)"
        accentColor="#10B981"
        durationInFrames={dur}
      />

      <AbsoluteFill
        style={{
          padding: "82px 72px 120px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 22,
          transform: `scale(${scale})`,
        }}
      >
        <div style={{ textAlign: "center", opacity: headIn }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#34D399", letterSpacing: "0.14em" }}>
            EN REVANCHE // SOLUTION PROPRIÉTAIRE
          </div>
          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 900, color: "#FFFFFF", margin: "4px 0 0" }}>
            Ton propre site web ou ta propre application
          </h2>
        </div>

        {/* Widescreen Desktop + Mobile Showcase */}
        <div style={{ position: "relative", width: 1520, height: 640, display: "flex", alignItems: "center", justifyContent: "center", gap: 48 }}>
          {/* 3D Tilted Desktop Browser */}
          <div
            style={{
              width: 1080,
              height: 630,
              backgroundColor: "#0D0F12",
              border: "1.5px solid rgba(52, 211, 153, 0.58)",
              boxShadow: "0 30px 90px rgba(0, 0, 0, 0.85), 0 0 50px rgba(16, 185, 129, 0.16)",
              overflow: "hidden",
              transform: `perspective(1600px) rotateY(4deg) rotateX(1.5deg) translateY(${interpolate(browserIn, [0, 1], [36, 0])}px)`,
              opacity: browserIn,
            }}
          >
            <div
              style={{
                height: 44,
                backgroundColor: "#111419",
                borderBottom: "1px solid rgba(255,255,255,0.1)",
                padding: "0 18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", gap: 7 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#EF4444" }} />
                <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#F59E0B" }} />
                <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#10B981" }} />
              </div>
              <div
                style={{
                  padding: "4px 18px",
                  backgroundColor: "rgba(16,185,129,0.12)",
                  border: "1px solid rgba(52,211,153,0.35)",
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#6EE7B7",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Lock size={13} color="#34D399" />
                {PORTFOLIO_INFO.url}
              </div>
              <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: "#64748B" }}>60 FPS LIVE</span>
            </div>

            <div style={{ position: "relative", width: "100%", height: 586, overflow: "hidden" }}>
              <Img
                src={staticFile("portfolio/portfolio-desktop-full.png")}
                style={{ width: "100%", height: "auto", display: "block", transform: `translateY(${desktopScrollPx}px)` }}
              />
              <div style={{ position: "absolute", left: cursorX, top: cursorY, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.85))" }}>
                <MousePointer size={28} color="#FFFFFF" fill="#10B981" />
              </div>
            </div>
          </div>

          {/* Mobile App Frame + Yellow Marker Arrow + Ownership Seal */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 305,
                height: 550,
                borderRadius: 34,
                backgroundColor: "#0D0F12",
                border: "3px solid #34D399",
                boxShadow: "0 28px 80px rgba(0,0,0,0.9), 0 0 40px rgba(16,185,129,0.28)",
                padding: 12,
                overflow: "hidden",
                transform: `translateY(${interpolate(phoneIn, [0, 1], [54, 0])}px)`,
                opacity: phoneIn,
              }}
            >
              <div style={{ width: 76, height: 7, borderRadius: 99, backgroundColor: "#1E293B", margin: "4px auto 8px" }} />
              <div style={{ width: "100%", height: 506, borderRadius: 22, overflow: "hidden", backgroundColor: "#090B0E" }}>
                <Img
                  src={staticFile("portfolio/portfolio-mobile-full.png")}
                  style={{ width: "100%", height: "auto", display: "block", transform: `translateY(${mobileScrollPx}px)` }}
                />
              </div>
            </div>

            {frame >= sec60(3.15) ? (
              <div style={{ opacity: sealIn, transform: `scale(${interpolate(sealIn, [0, 1], [0.92, 1])})` }}>
                <CornerBrackets color="#10B981" size={18} padding={10}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "2px 10px" }}>
                    <ShieldCheck size={22} color="#34D399" />
                    <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.06em" }}>
                      100% QUI T&apos;APPARTIENT
                    </span>
                  </div>
                </CornerBrackets>
              </div>
            ) : null}
          </div>

          {/* Hand-drawn Yellow Marker Arrow */}
          <div style={{ position: "absolute", left: 860, bottom: 26 }}>
            <HandDrawnAnnotation
              width={290}
              height={42}
              d="M 10 34 Q 145 4 270 18 M 252 8 L 274 19 L 258 32"
              startPoint={[10, 34]}
              endPoint={[274, 19]}
              startFrame={sec60(2.3)}
              duration={36}
              color="#FACC15"
              strokeWidth={6}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * WIDE SCENE 6: 5 HORIZONTAL SCANNER PILLARS (37.80s - 44.35s)
 * ============================================================================ */
export const WideScene6PillarsScanner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec60(44.35 - 37.8);
  const { opacity, scale } = useCinemaTransition(dur, { fadeInSec: 0.25, fadeOutSec: 0.25 });

  const panelIn = spring({ frame, fps, config: SILKY_SPRING });

  const pillars = [
    { num: "01", label: "Ton identité numérique", cue: sec60(0.18), icon: Globe, final: false },
    { num: "02", label: "Ta boutique en ligne", cue: sec60(1.68), icon: ShoppingBag, final: false },
    { num: "03", label: "Ta clientèle", cue: sec60(2.86), icon: Users, final: false },
    { num: "04", label: "Ton espace de vente", cue: sec60(3.94), icon: Store, final: false },
    { num: "05", label: "Ton indépendance", cue: sec60(5.26), icon: Rocket, final: true },
  ];

  return (
    <AbsoluteFill style={{ opacity }}>
      <OsintCanvas
        broll="coding"
        backdropOpacity={0.14}
        backdropFilter="contrast(1.18) brightness(0.42)"
        accentColor="#10B981"
        durationInFrames={dur}
      />

      <AbsoluteFill
        style={{
          padding: "86px 76px 125px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
          transform: `scale(${scale})`,
        }}
      >
        <div style={{ textAlign: "center", opacity: panelIn }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#34D399", letterSpacing: "0.14em" }}>
            ACTIFS PROPRIÉTAIRES // 5 PILIERS
          </div>
          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 900, color: "#FFFFFF", margin: "6px 0 0" }}>
            Ce que tu possèdes vraiment
          </h2>
        </div>

        {/* Wide 5-Column 3D Scanner Panel */}
        <div
          style={{
            position: "relative",
            width: 1640,
            backgroundColor: "#0D0F12",
            border: "1px solid rgba(255,255,255,0.12)",
            borderLeft: "4px solid #10B981",
            padding: "36px 28px",
            boxShadow: "0 30px 90px rgba(0,0,0,0.8)",
            transform: "perspective(1600px) rotateY(-3deg) rotateX(1.5deg)",
            opacity: panelIn,
            overflow: "hidden",
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: 18,
          }}
        >
          <ScannerBeam startFrame={8} duration={330} color="#10B981" direction="horizontal" />

          {pillars.map((p, idx) => {
            const Icon = p.icon;
            const lit = frame >= p.cue;
            const isCurrent = lit && (idx === pillars.length - 1 || frame < pillars[idx + 1].cue);
            const sp = spring({ frame: Math.max(0, frame - p.cue), fps, config: SILKY_SPRING });
            const borderCol = p.final && lit ? "#F5A623" : lit ? "#10B981" : "rgba(255,255,255,0.1)";

            return (
              <div
                key={p.num}
                style={{
                  position: "relative",
                  minHeight: 330,
                  backgroundColor: p.final && lit ? "rgba(245,166,35,0.12)" : isCurrent ? "rgba(16,185,129,0.12)" : "rgba(255,255,255,0.02)",
                  border: `1px solid ${borderCol}`,
                  padding: "26px 20px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  opacity: lit ? 1 : 0.24,
                  transform: `translateY(${lit ? interpolate(sp, [0, 1], [16, 0]) : 0}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: p.final && lit ? "#F5A623" : lit ? "#34D399" : "#475569" }}>
                    {p.num}
                  </span>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      backgroundColor: p.final && lit ? "#F5A623" : lit ? "#10B981" : "transparent",
                      border: `1.5px solid ${p.final && lit ? "#FDE68A" : lit ? "#34D399" : "#334155"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {lit ? <Check size={17} color="#090B0E" strokeWidth={3.2} /> : null}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <Icon size={46} color={p.final && lit ? "#F5A623" : lit ? "#34D399" : "#64748B"} strokeWidth={1.7} />
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 27, fontWeight: 800, color: lit ? "#FFFFFF" : "#64748B", lineHeight: 1.2 }}>
                    {p.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
