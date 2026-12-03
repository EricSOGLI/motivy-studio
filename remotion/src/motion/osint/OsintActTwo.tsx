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
  Globe,
  Lock,
  MessageCircle,
  MousePointer,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { FacebookLogo, InstagramLogo, WhatsAppLogo } from "../components/BrandIcons";
import { PORTFOLIO_INFO } from "../portfolioManifest";
import { FONT_DISPLAY, FONT_MONO, FONT_SERIF, FONT_UI, sec } from "../timelineData";
import { CornerBrackets, HandDrawnAnnotation, OsintCanvas, ScannerBeam } from "./OsintPrimitives";

const useSceneOpacity = (dur: number, fi = 5, fo = 6) => {
  const frame = useCurrentFrame();
  const a = fi > 0 ? interpolate(frame, [0, fi], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const b = fo > 0 ? interpolate(frame, [dur - fo, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return a * b;
};

/* ============================================================================
 * OSINT SCENE 4: 3D TILTED SCANNER COMPARE PANEL (21.75s - 32.00s)
 * Homage to reference frame t_090.jpg ("PUBLIC / PRIVÉ" 3D board + scanner beam)
 * ============================================================================ */
export const OsintScene4ScannerCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(32.0 - 21.75);
  const opacity = useSceneOpacity(dur, 4, 6);

  const panelIn = spring({ frame, fps, config: { damping: 16, stiffness: 175 } });
  const verdictAt = sec(6.75); // ~28.50s global
  const footerAt = sec(8.2); // ~29.95s global

  const rentedTiles = [
    { label: "Page Facebook", cue: sec(3.37), icon: "fb" },
    { label: "Groupe WhatsApp", cue: sec(4.55), icon: "wa" },
    { label: "Compte Instagram", cue: sec(5.65), icon: "ig" },
    { label: "Algorithme", cue: sec(3.85), icon: "algo" },
    { label: "Audience louée", cue: sec(4.95), icon: "aud" },
    { label: "Messagerie", cue: sec(6.05), icon: "msg" },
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
          padding: "118px 52px 230px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        {/* 3D Tilted Charcoal Panel with 3px Amber Left Stripe */}
        <div
          style={{
            position: "relative",
            width: 900,
            backgroundColor: "#0D0F12",
            border: "1px solid rgba(255,255,255,0.12)",
            borderLeft: "4px solid #F5A623",
            padding: "28px 30px",
            boxShadow: "0 30px 90px rgba(0,0,0,0.8)",
            transform: `perspective(1400px) rotateY(-4deg) rotateX(2deg) scale(${interpolate(panelIn, [0, 1], [0.94, 1])})`,
            opacity: panelIn,
            overflow: "hidden",
          }}
        >
          {/* Glowing Horizontal Scanner Beam sweeping across the tiles */}
          <ScannerBeam startFrame={sec(3.2)} duration={105} color="#F5A623" direction="horizontal" />

          {/* Header Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              paddingBottom: 14,
              marginBottom: 20,
            }}
          >
            <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#F8FAFC" }}>
              @ton_business
            </span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: "#F5A623", letterSpacing: "0.08em" }}>
              DÉPENDANCE TIERS // AUDIT
            </span>
          </div>

          {/* Section 1: PLATEFORMES LOUÉES */}
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#F5A623", letterSpacing: "0.18em" }}>
              PLATEFORMES LOUÉES
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            {rentedTiles.map((tile) => {
              const lit = frame >= tile.cue;
              const sp = spring({
                frame: Math.max(0, frame - tile.cue),
                fps,
                config: { damping: 14, stiffness: 210 },
              });
              return (
                <div
                  key={tile.label}
                  style={{
                    position: "relative",
                    backgroundColor: lit ? "rgba(245,166,35,0.08)" : "rgba(255,255,255,0.02)",
                    border: `1px solid ${lit ? "#F5A623" : "rgba(255,255,255,0.12)"}`,
                    padding: "20px 14px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    opacity: lit ? 1 : 0.45,
                    transform: `scale(${lit ? interpolate(sp, [0, 1], [0.95, 1]) : 1})`,
                  }}
                >
                  {/* Tiny Lock/Check Corner Badge */}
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

          {/* Dashed Divider */}
          <div style={{ borderTop: "1px dashed rgba(255,255,255,0.18)", margin: "24px 0 18px" }} />

          {/* Section 2: PROPRIÉTÉ RÉELLE (0%) */}
          <div style={{ textAlign: "center", marginBottom: 14 }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#64748B", letterSpacing: "0.18em" }}>
              CE QUI T&apos;APPARTIENT ICI
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, opacity: 0.35 }}>
            {["0 % Contrôle", "0 % Base clients", "0 % Code source"].map((txt) => (
              <div
                key={txt}
                style={{
                  border: "1px solid rgba(255,255,255,0.14)",
                  padding: "16px 12px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Lock size={22} color="#64748B" />
                <span style={{ fontFamily: FONT_MONO, fontSize: 14, color: "#94A3B8" }}>{txt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hand-drawn Verdict Under Panel */}
        {frame >= verdictAt ? (
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 40, fontWeight: 900, color: "#FFFFFF" }}>
              NE T&apos;APPARTIENNENT PAS.
            </div>
            <HandDrawnAnnotation
              width={460}
              height={16}
              d="M 6 9 Q 230 2 452 10"
              startPoint={[6, 9]}
              endPoint={[452, 10]}
              startFrame={verdictAt}
              duration={16}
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
 * OSINT SCENE 5: LIVE SCROLLING PORTFOLIO IN 3D (32.00s - 37.80s)
 * ============================================================================ */
export const OsintScene5PortfolioLive: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(37.8 - 32.0);
  const opacity = useSceneOpacity(dur, 4, 6);

  const headIn = spring({ frame, fps, config: { damping: 15, stiffness: 190 } });
  const browserIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 165 } });
  const phoneIn = spring({ frame: Math.max(0, frame - sec(1.3)), fps, config: { damping: 14, stiffness: 175 } });
  const sealIn = spring({ frame: Math.max(0, frame - sec(3.15)), fps, config: { damping: 13, stiffness: 220 } });

  // Continuous smooth portfolio scroll (Hero -> À propos -> Compétences -> Projets)
  const desktopScrollPx = interpolate(frame, [10, dur - 10], [0, -1420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const mobileScrollPx = interpolate(frame, [sec(1.2), dur - 8], [0, -680], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  // Animated pointer moving over the live site
  const cursorX = interpolate(frame, [15, 75, 135], [220, 480, 340], { extrapolateRight: "clamp" });
  const cursorY = interpolate(frame, [15, 75, 135], [210, 320, 260], { extrapolateRight: "clamp" });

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
          padding: "118px 50px 230px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
        }}
      >
        <div style={{ textAlign: "center", opacity: headIn }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#34D399", letterSpacing: "0.14em" }}>
            EN REVANCHE // SOLUTION PROPRIÉTAIRE
          </div>
          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 900, color: "#FFFFFF", margin: "6px 0 0" }}>
            Ton propre site web ou app
          </h2>
        </div>

        {/* Real Portfolio Desktop + Mobile Live Scroll Showcase */}
        <div style={{ position: "relative", width: 920, height: 550 }}>
          {/* Desktop 3D Browser */}
          <div
            style={{
              width: 750,
              height: 500,
              backgroundColor: "#0D0F12",
              border: "1.5px solid rgba(52, 211, 153, 0.58)",
              boxShadow: "0 30px 90px rgba(0, 0, 0, 0.85), 0 0 50px rgba(16, 185, 129, 0.16)",
              overflow: "hidden",
              transform: `perspective(1400px) rotateY(4deg) rotateX(2deg) translateY(${interpolate(browserIn, [0, 1], [44, 0])}px)`,
              opacity: browserIn,
            }}
          >
            {/* Browser Top Chrome */}
            <div
              style={{
                height: 44,
                backgroundColor: "#111419",
                borderBottom: "1px solid rgba(255,255,255,0.1)",
                padding: "0 16px",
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
                  padding: "4px 16px",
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
              <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: "#64748B" }}>LIVE</span>
            </div>

            {/* Real Portfolio Scrolling Viewport */}
            <div style={{ position: "relative", width: "100%", height: 456, overflow: "hidden" }}>
              <Img
                src={staticFile("portfolio/portfolio-desktop-full.png")}
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  transform: `translateY(${desktopScrollPx}px)`,
                }}
              />

              {/* Animated Mouse Pointer */}
              <div
                style={{
                  position: "absolute",
                  left: cursorX,
                  top: cursorY,
                  filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.85))",
                }}
              >
                <MousePointer size={28} color="#FFFFFF" fill="#10B981" />
              </div>
            </div>
          </div>

          {/* Mobile Phone Frame Showing Real Mobile Portfolio Scrolling */}
          <div
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: 248,
              height: 492,
              borderRadius: 32,
              backgroundColor: "#0D0F12",
              border: "3px solid #34D399",
              boxShadow: "0 28px 80px rgba(0,0,0,0.9), 0 0 40px rgba(16,185,129,0.28)",
              padding: 10,
              overflow: "hidden",
              transform: `translateY(${interpolate(phoneIn, [0, 1], [65, 0])}px)`,
              opacity: phoneIn,
            }}
          >
            <div style={{ width: 68, height: 7, borderRadius: 99, backgroundColor: "#1E293B", margin: "4px auto 8px" }} />
            <div style={{ width: "100%", height: 450, borderRadius: 20, overflow: "hidden", backgroundColor: "#090B0E" }}>
              <Img
                src={staticFile("portfolio/portfolio-mobile-full.png")}
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  transform: `translateY(${mobileScrollPx}px)`,
                }}
              />
            </div>
          </div>

          {/* Hand-drawn Yellow Marker Arrow pointing to Mobile + Desktop */}
          <div style={{ position: "absolute", left: 320, bottom: -6 }}>
            <HandDrawnAnnotation
              width={260}
              height={42}
              d="M 10 34 Q 130 4 240 20 M 224 10 L 244 21 L 228 34"
              startPoint={[10, 34]}
              endPoint={[244, 21]}
              startFrame={sec(2.3)}
              duration={20}
              color="#FACC15"
              strokeWidth={6}
            />
          </div>
        </div>

        {/* Minimalist Ownership Seal */}
        {frame >= sec(3.15) ? (
          <div style={{ opacity: sealIn, transform: `scale(${interpolate(sealIn, [0, 1], [0.9, 1])})` }}>
            <CornerBrackets color="#10B981" size={20} padding={14}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "4px 16px" }}>
                <ShieldCheck size={28} color="#34D399" />
                <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.08em" }}>
                  100% QUELQUE CHOSE QUI T&apos;APPARTIENT
                </span>
              </div>
            </CornerBrackets>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * OSINT SCENE 6: 3D TACTICAL SCANNER 5 PILLARS (37.80s - 44.35s)
 * ============================================================================ */
export const OsintScene6PillarsScanner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(44.35 - 37.8);
  const opacity = useSceneOpacity(dur, 4, 6);

  const panelIn = spring({ frame, fps, config: { damping: 16, stiffness: 185 } });

  const pillars = [
    { num: "01", label: "Ton identité numérique", cue: sec(0.18), icon: Globe, final: false },
    { num: "02", label: "Ta boutique en ligne", cue: sec(1.68), icon: ShoppingBag, final: false },
    { num: "03", label: "Ta clientèle", cue: sec(2.86), icon: Users, final: false },
    { num: "04", label: "Ton espace de vente", cue: sec(3.94), icon: Store, final: false },
    { num: "05", label: "Ton indépendance", cue: sec(5.26), icon: Rocket, final: true },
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
          padding: "118px 54px 230px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <div style={{ textAlign: "center", opacity: panelIn }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: "#34D399", letterSpacing: "0.14em" }}>
            ACTIFS PROPRIÉTAIRES
          </div>
          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 900, color: "#FFFFFF", margin: "6px 0 0" }}>
            Ce qui t&apos;appartient
          </h2>
        </div>

        {/* 3D Tilted Scanner Panel */}
        <div
          style={{
            position: "relative",
            width: 900,
            backgroundColor: "#0D0F12",
            border: "1px solid rgba(255,255,255,0.12)",
            borderLeft: "4px solid #10B981",
            padding: "26px 28px",
            boxShadow: "0 30px 90px rgba(0,0,0,0.8)",
            transform: `perspective(1400px) rotateY(-4deg) rotateX(2deg)`,
            opacity: panelIn,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <ScannerBeam startFrame={4} duration={168} color="#10B981" direction="vertical" />

          {pillars.map((p, idx) => {
            const Icon = p.icon;
            const lit = frame >= p.cue;
            const isCurrent = lit && (idx === pillars.length - 1 || frame < pillars[idx + 1].cue);
            const sp = spring({ frame: Math.max(0, frame - p.cue), fps, config: { damping: 14, stiffness: 220 } });
            const borderCol = p.final && lit ? "#F5A623" : lit ? "#10B981" : "rgba(255,255,255,0.1)";

            return (
              <div
                key={p.num}
                style={{
                  position: "relative",
                  backgroundColor: p.final && lit ? "rgba(245,166,35,0.12)" : isCurrent ? "rgba(16,185,129,0.12)" : "rgba(255,255,255,0.02)",
                  border: `1px solid ${borderCol}`,
                  padding: "20px 24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: lit ? 1 : 0.25,
                  transform: `translateX(${lit ? interpolate(sp, [0, 1], [-18, 0]) : 0}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: p.final && lit ? "#F5A623" : lit ? "#34D399" : "#475569" }}>
                    {p.num}
                  </span>
                  <Icon size={28} color={p.final && lit ? "#F5A623" : lit ? "#34D399" : "#64748B"} strokeWidth={1.8} />
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: p.final ? 34 : 31, fontWeight: 800, color: lit ? "#FFFFFF" : "#64748B" }}>
                    {p.label}
                  </span>
                </div>

                {/* Small Corner Check Circle (t_090.jpg detail) */}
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
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
