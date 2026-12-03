import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Check, Sparkles, TrendingUp, Zap } from "lucide-react";
import { DrapeauSVG } from "../../effets/Drapeaux";
import { EASE_LIQUID, FONT_DISPLAY, FONT_MONO, FONT_SANS, FONT_SERIF, GlassCursor, LCOLOR, LiquidGlassPanel, pLin, SunlitStudioBg } from "../liquid30/LiquidPrimitives";

export type StudioDesignId = "liquid-glass" | "cinema-doc-60" | "editorial-papier" | "osint-enquete";

export type StudioScene = {
  readonly kind: "hook" | "liquid_list" | "stat_curve" | "broll_stat" | "country_flag" | "steps_3d" | "compare" | "pill_finale";
  readonly startS: number;
  readonly endS: number;
  readonly eyebrow?: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly stat?: string;
  readonly statLabel?: string;
  readonly countryCode?: string;
  readonly countryName?: string;
  readonly broll?: string;
  readonly items?: string[];
  readonly leftLabel?: string;
  readonly leftText?: string;
  readonly rightLabel?: string;
  readonly rightText?: string;
  readonly pills?: string[];
  readonly sfx?: string;
};

export type StudioWord = { readonly t: string; readonly start: number; readonly end: number };

export type StudioPlan = {
  readonly title: string;
  readonly design: StudioDesignId;
  readonly format: "vertical" | "horizontal";
  readonly fps: number;
  readonly durationS: number;
  readonly voiceover?: string | null;
  readonly music?: string | null;
  readonly words?: StudioWord[];
  readonly scenes: StudioScene[];
};

const DESIGN_THEME: Record<
  StudioDesignId,
  { dark: boolean; bg: string; cardBg: string; text: string; muted: string; accent: string; accent2: string; serif: boolean }
> = {
  "liquid-glass": {
    dark: false,
    bg: "#F4F1EC",
    cardBg: "rgba(255,255,255,0.82)",
    text: "#16161A",
    muted: "#5C5B66",
    accent: "#2B5BFF",
    accent2: "#9333EA",
    serif: false,
  },
  "cinema-doc-60": {
    dark: true,
    bg: "#05080F",
    cardBg: "rgba(15,20,32,0.72)",
    text: "#FFFFFF",
    muted: "rgba(255,255,255,0.72)",
    accent: "#00E5FF",
    accent2: "#F59E0B",
    serif: true,
  },
  "editorial-papier": {
    dark: false,
    bg: "#F4F1EA",
    cardBg: "#FFFFFF",
    text: "#121316",
    muted: "#57554E",
    accent: "#C84B24",
    accent2: "#C99A3B",
    serif: true,
  },
  "osint-enquete": {
    dark: true,
    bg: "#090D16",
    cardBg: "rgba(18,24,38,0.86)",
    text: "#F8FAFC",
    muted: "#94A3B8",
    accent: "#F59E0B",
    accent2: "#10B981",
    serif: false,
  },
};

const SceneCanvas: React.FC<{
  readonly scene: StudioScene;
  readonly design: StudioDesignId;
  readonly durationFrames: number;
  readonly index: number;
}> = ({ scene, design, durationFrames, index }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isHoriz = width > height;
  const theme = DESIGN_THEME[design] ?? DESIGN_THEME["liquid-glass"];
  const inP = pLin(frame, 0, Math.round(fps * 0.42), EASE_LIQUID);
  const outP = pLin(frame, Math.max(10, durationFrames - Math.round(fps * 0.28)), Math.round(fps * 0.28), Easing.bezier(0.76, 0, 0.24, 1));
  const titleFont = theme.serif ? FONT_SERIF : FONT_DISPLAY;

  const hasBroll = Boolean(scene.broll) && (scene.kind === "broll_stat" || (theme.dark && scene.kind !== "pill_finale"));
  const brollScale = interpolate(frame, [0, durationFrames], [1.04, 1.15]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        opacity: inP * (1 - outP),
        transform: `scale(${0.97 + inP * 0.03})`,
        overflow: "hidden",
      }}
    >
      {/* Background: Sunlit Agency Studio OR Full-Bleed Graded B-Roll OR Dark Grid */}
      {hasBroll && scene.broll ? (
        <AbsoluteFill style={{ transform: `scale(${brollScale})` }}>
          <OffthreadVideo
            src={staticFile(scene.broll)}
            muted
            trimBefore={Math.round((index % 3) * 30)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: theme.dark ? "contrast(1.18) brightness(0.52) saturate(1.05)" : "blur(10px) brightness(0.58)",
            }}
          />
          <AbsoluteFill
            style={{
              background: "linear-gradient(180deg, rgba(6,10,18,0.72) 0%, rgba(6,10,18,0.34) 48%, rgba(6,10,18,0.88) 100%)",
            }}
          />
        </AbsoluteFill>
      ) : !theme.dark ? (
        <SunlitStudioBg blinds={scene.kind === "steps_3d"} />
      ) : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 35%, ${theme.accent}1F 0%, ${theme.bg} 78%)`,
            backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "84px 84px",
          }}
        />
      )}

      {/* Scene Content */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: isHoriz ? "70px 140px" : "150px 72px 240px",
          perspective: "1300px",
        }}
      >
        {/* 1. HOOK / TITLE */}
        {scene.kind === "hook" ? (
          <div style={{ textAlign: "center", maxWidth: isHoriz ? 1320 : 900 }}>
            {scene.eyebrow ? (
              <div style={{ fontFamily: FONT_MONO, fontSize: isHoriz ? 22 : 24, fontWeight: 700, letterSpacing: "0.22em", color: theme.accent, marginBottom: 22 }}>
                {scene.eyebrow.toUpperCase()}
              </div>
            ) : null}
            <div
              style={{
                fontFamily: titleFont,
                fontSize: isHoriz ? 92 : 84,
                fontWeight: 900,
                lineHeight: 1.08,
                letterSpacing: "-0.03em",
                color: hasBroll ? "#FFFFFF" : theme.text,
                transform: `translateY(${(1 - inP) * 44}px)`,
                textShadow: hasBroll ? "0 12px 40px rgba(0,0,0,0.8)" : "none",
              }}
            >
              {scene.title}
            </div>
            {scene.subtitle ? (
              <div style={{ marginTop: 28, fontFamily: FONT_SANS, fontSize: isHoriz ? 32 : 34, fontWeight: 600, color: hasBroll ? "rgba(255,255,255,0.82)" : theme.muted }}>
                {scene.subtitle}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* 2. LIQUID GLASS 3D LIST */}
        {scene.kind === "liquid_list" ? (
          <div style={{ width: "100%", maxWidth: isHoriz ? 1100 : 860, transform: `rotateY(${interpolate(inP, [0, 1], [-10, -4])}deg) rotateX(4deg)` }}>
            <LiquidGlassPanel light={!theme.dark && !hasBroll} style={{ borderRadius: 34, padding: isHoriz ? "38px 46px" : "42px 40px" }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: "0.18em", color: theme.accent, marginBottom: 12 }}>
                {(scene.eyebrow ?? "POINTS CLÉS").toUpperCase()}
              </div>
              <div style={{ fontFamily: titleFont, fontSize: isHoriz ? 46 : 48, fontWeight: 800, color: hasBroll ? "#FFFFFF" : theme.text, marginBottom: 28, lineHeight: 1.12 }}>
                {scene.title}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {(scene.items ?? []).slice(0, 4).map((item, idx) => {
                  const sp = spring({ frame: Math.max(0, frame - Math.round(fps * (0.25 + idx * 0.35))), fps, config: { damping: 16, stiffness: 150 } });
                  const isFocused = idx === Math.min((scene.items?.length ?? 1) - 1, Math.floor((frame / durationFrames) * (scene.items?.length ?? 1)));
                  return (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 18,
                        padding: "20px 24px",
                        borderRadius: 18,
                        background: isFocused ? `${theme.accent}1A` : theme.dark || hasBroll ? "rgba(255,255,255,0.08)" : "rgba(22,22,26,0.04)",
                        border: isFocused ? `1.5px solid ${theme.accent}` : "1px solid rgba(128,128,128,0.2)",
                        opacity: sp,
                        transform: `translateY(${(1 - sp) * 24}px)`,
                      }}
                    >
                      <div style={{ width: 42, height: 42, borderRadius: 12, background: theme.accent, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Check size={24} strokeWidth={3} />
                      </div>
                      <span style={{ fontFamily: FONT_SANS, fontSize: isHoriz ? 28 : 30, fontWeight: 700, color: hasBroll ? "#FFFFFF" : theme.text }}>
                        {item}
                      </span>
                    </div>
                  );
                })}
              </div>
            </LiquidGlassPanel>
          </div>
        ) : null}

        {/* 3. B-ROLL + GIANT KINETIC STAT */}
        {scene.kind === "broll_stat" ? (
          <div style={{ textAlign: "center", maxWidth: isHoriz ? 1240 : 900 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 23, fontWeight: 700, letterSpacing: "0.24em", color: theme.accent, marginBottom: 14 }}>
              {(scene.eyebrow ?? scene.statLabel ?? "CHIFFRE CLÉ").toUpperCase()}
            </div>
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: isHoriz ? 190 : 185,
                fontWeight: 900,
                lineHeight: 0.96,
                letterSpacing: "-0.05em",
                color: hasBroll ? "#FFFFFF" : theme.text,
                textShadow: hasBroll ? `0 16px 60px ${theme.accent}66, 0 8px 28px rgba(0,0,0,0.85)` : "none",
              }}
            >
              {scene.stat ?? "100%"}
            </div>
            <div style={{ marginTop: 22, fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: isHoriz ? 48 : 50, fontWeight: 700, color: hasBroll ? "rgba(255,255,255,0.92)" : theme.text }}>
              {scene.title}
            </div>
          </div>
        ) : null}

        {/* 4. KPI CURVE CARD */}
        {scene.kind === "stat_curve" ? (
          <div style={{ width: "100%", maxWidth: isHoriz ? 1120 : 880 }}>
            <LiquidGlassPanel light={!theme.dark && !hasBroll} style={{ borderRadius: 30, padding: "40px 44px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: theme.muted, letterSpacing: "0.14em" }}>
                    {(scene.eyebrow ?? "ÉVOLUTION").toUpperCase()}
                  </div>
                  <div style={{ fontFamily: FONT_DISPLAY, fontSize: 82, fontWeight: 900, color: hasBroll ? "#FFFFFF" : theme.text, marginTop: 6 }}>
                    {scene.stat ?? "+340%"}
                  </div>
                </div>
                <div style={{ padding: "10px 20px", borderRadius: 99, background: `${theme.accent}1A`, color: theme.accent, fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <TrendingUp size={22} /> {scene.statLabel ?? "Croissance"}
                </div>
              </div>
              <svg width="820" height="260" viewBox="0 0 820 260" style={{ width: "100%", height: "auto", marginTop: 24 }}>
                <defs>
                  <linearGradient id={`g-${index}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={theme.accent} />
                    <stop offset="100%" stopColor={theme.accent2} />
                  </linearGradient>
                </defs>
                <path
                  d="M 20 230 C 160 225, 290 190, 420 145 C 560 95, 680 60, 800 28"
                  fill="none"
                  stroke={`url(#g-${index})`}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="960"
                  strokeDashoffset={960 * (1 - pLin(frame, Math.round(fps * 0.2), Math.round(fps * 1.4)))}
                />
              </svg>
              <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700, color: hasBroll ? "#FFFFFF" : theme.text }}>
                {scene.title}
              </div>
            </LiquidGlassPanel>
          </div>
        ) : null}

        {/* 5. COUNTRY FLAG SPOTLIGHT */}
        {scene.kind === "country_flag" ? (
          <div style={{ width: "100%", maxWidth: isHoriz ? 1040 : 860, textAlign: "center" }}>
            <LiquidGlassPanel light={!theme.dark && !hasBroll} style={{ borderRadius: 32, padding: "48px 44px", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
              <DrapeauSVG code={scene.countryCode} pays={scene.countryName ?? scene.title} width={156} radius={16} />
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, letterSpacing: "0.2em", color: theme.accent }}>
                {(scene.countryName ?? scene.eyebrow ?? "FOCUS PAYS").toUpperCase()}
              </div>
              <div style={{ fontFamily: titleFont, fontSize: isHoriz ? 56 : 58, fontWeight: 900, color: hasBroll ? "#FFFFFF" : theme.text, lineHeight: 1.12 }}>
                {scene.title}
              </div>
              {scene.subtitle ? (
                <div style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 600, color: hasBroll ? "rgba(255,255,255,0.8)" : theme.muted }}>
                  {scene.subtitle}
                </div>
              ) : null}
            </LiquidGlassPanel>
          </div>
        ) : null}

        {/* 6. 3D TILTED 3-STEP CARD (LOWUP STYLE) */}
        {scene.kind === "steps_3d" ? (
          <div style={{ width: "100%", maxWidth: isHoriz ? 1100 : 860, transform: `rotateY(-10deg) rotateX(4deg)` }}>
            <LiquidGlassPanel light={!theme.dark && !hasBroll} style={{ borderRadius: 34, padding: "46px 48px" }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: theme.accent, marginBottom: 14 }}>
                {(scene.eyebrow ?? "EN 3 ÉTAPES").toUpperCase()}
              </div>
              <div style={{ fontFamily: titleFont, fontSize: 56, fontWeight: 900, color: hasBroll ? "#FFFFFF" : theme.text, lineHeight: 1.1, marginBottom: 40 }}>
                {scene.title}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24, marginBottom: 42 }}>
                {(scene.items ?? ["Capter", "Expliquer", "Convertir"]).slice(0, 3).map((step, i) => {
                  const sp = spring({ frame: Math.max(0, frame - Math.round(fps * (0.25 + i * 0.45))), fps, config: { damping: 14, stiffness: 160 } });
                  const grads = [
                    `linear-gradient(135deg, ${theme.accent}, #60A5FA)`,
                    "linear-gradient(135deg, #F97352, #FBBF24)",
                    `linear-gradient(135deg, ${theme.accent2}, #E14DF0)`,
                  ];
                  return (
                    <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: sp, transform: `scale(${0.7 + sp * 0.3})` }}>
                      <div style={{ width: 112, height: 112, borderRadius: "50%", background: grads[i % 3], display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 32px rgba(0,0,0,0.22)" }}>
                        {i === 0 ? <Sparkles size={46} color="#FFF" /> : i === 1 ? <TrendingUp size={46} color="#FFF" /> : <Zap size={46} color="#FFF" />}
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 800, color: hasBroll ? "#FFFFFF" : theme.text, textAlign: "center" }}>
                        {step}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ height: 16, borderRadius: 99, background: "rgba(128,128,128,0.18)", overflow: "hidden" }}>
                <div style={{ width: `${Math.max(10, pLin(frame, 10, Math.max(30, durationFrames - 30)) * 100)}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent2})` }} />
              </div>
            </LiquidGlassPanel>
          </div>
        ) : null}

        {/* 7. COMPARISON */}
        {scene.kind === "compare" ? (
          <div style={{ width: "100%", maxWidth: isHoriz ? 1160 : 880 }}>
            <div style={{ fontFamily: titleFont, fontSize: 56, fontWeight: 900, color: hasBroll ? "#FFFFFF" : theme.text, textAlign: "center", marginBottom: 34 }}>
              {scene.title}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <LiquidGlassPanel light={!theme.dark && !hasBroll} style={{ borderRadius: 26, padding: 34, borderColor: "rgba(239,68,68,0.4)" }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 800, color: "#EF4444", marginBottom: 12 }}>
                  {(scene.leftLabel ?? "AVANT").toUpperCase()}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 700, color: hasBroll ? "#FFFFFF" : theme.text, lineHeight: 1.25 }}>
                  {scene.leftText ?? ""}
                </div>
              </LiquidGlassPanel>
              <LiquidGlassPanel light={!theme.dark && !hasBroll} style={{ borderRadius: 26, padding: 34, borderColor: theme.accent }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 800, color: theme.accent, marginBottom: 12 }}>
                  {(scene.rightLabel ?? "APRÈS").toUpperCase()}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 800, color: hasBroll ? "#FFFFFF" : theme.text, lineHeight: 1.25 }}>
                  {scene.rightText ?? ""}
                </div>
              </LiquidGlassPanel>
            </div>
          </div>
        ) : null}

        {/* 8. FIGMA MORPHING PILL FINALE */}
        {scene.kind === "pill_finale" ? (
          <div style={{ textAlign: "center", maxWidth: isHoriz ? 1300 : 900 }}>
            <div style={{ fontFamily: titleFont, fontSize: isHoriz ? 68 : 64, fontWeight: 900, color: theme.text, lineHeight: 1.18, letterSpacing: "-0.03em" }}>
              {scene.title}
            </div>
            {scene.pills && scene.pills.length > 0 ? (
              <div style={{ marginTop: 34, display: "inline-block" }}>
                {(() => {
                  const idxP = Math.min(scene.pills.length - 1, Math.floor((frame / Math.max(1, durationFrames * 0.72)) * scene.pills.length));
                  const bgs = [
                    `linear-gradient(135deg, ${theme.accent}, #3B82F6)`,
                    "linear-gradient(135deg, #F97352, #FB923C)",
                    `linear-gradient(135deg, ${theme.accent2}, #E14DF0)`,
                  ];
                  return (
                    <div
                      style={{
                        padding: "16px 42px",
                        borderRadius: 999,
                        background: bgs[idxP % bgs.length],
                        color: "#FFFFFF",
                        fontFamily: FONT_SANS,
                        fontSize: 56,
                        fontWeight: 900,
                        boxShadow: "0 18px 44px rgba(43,91,255,0.28)",
                      }}
                    >
                      {scene.pills[idxP]}
                    </div>
                  );
                })()}
              </div>
            ) : null}
          </div>
        ) : null}
      </AbsoluteFill>

      {/* Glass Cursor for Liquid Glass & Steps 3D scenes */}
      {design === "liquid-glass" && (scene.kind === "liquid_list" || scene.kind === "steps_3d") ? (
        <GlassCursor
          x={interpolate(frame, [10, durationFrames * 0.7], [width * 0.76, width * 0.34], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          y={interpolate(frame, [10, durationFrames * 0.7], [height * 0.7, height * 0.48], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          clickProgress={pLin(frame, Math.round(durationFrames * 0.55), 22)}
          darkBg={hasBroll}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const MotionStudioVideo: React.FC<StudioPlan> = (plan) => {
  const frame = useCurrentFrame();
  const fps = plan.fps || 30;
  const totalFrames = Math.max(60, Math.round((plan.durationS || 15) * fps));
  const theme = DESIGN_THEME[plan.design] ?? DESIGN_THEME["liquid-glass"];
  const sec = frame / fps;

  // Box-free adaptive captions (shown on documentary/editorial designs, optional on pure UI designs)
  const words = plan.words ?? [];
  const showCaptions = words.length > 0 && plan.design !== "liquid-glass";
  let captionText: StudioWord[] = [];
  if (showCaptions) {
    const curIdx = words.findIndex((w) => sec >= w.start - 0.05 && sec <= w.end + 0.16);
    if (curIdx >= 0) {
      const grpStart = Math.floor(curIdx / 4) * 4;
      captionText = words.slice(grpStart, grpStart + 4);
    }
  }

  const musicVol =
    0.14 *
    interpolate(frame, [0, fps, Math.max(fps + 1, totalFrames - fps * 1.5), totalFrames], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      {plan.voiceover ? <Audio src={staticFile(plan.voiceover)} volume={1.0} /> : null}
      {plan.music ? <Audio src={staticFile(plan.music)} loop volume={musicVol} /> : null}

      {(plan.scenes ?? []).map((sc, i) => {
        const from = Math.max(0, Math.round(sc.startS * fps));
        const end = Math.min(totalFrames, Math.max(from + 15, Math.round(sc.endS * fps)));
        const dur = end - from;
        const sfxFile = sc.sfx ?? (plan.design === "liquid-glass" ? "sons/click.wav" : "sfx/whoosh-film.wav");
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`Scene-${i + 1}-${sc.kind}`}>
            <SceneCanvas scene={sc} design={plan.design} durationFrames={dur} index={i} />
            <Sequence from={0} durationInFrames={Math.min(dur, fps * 2)}>
              <Audio src={staticFile(sfxFile)} volume={0.26} />
            </Sequence>
          </Sequence>
        );
      })}

      {/* Subtle captions for cinema/editorial styles */}
      {showCaptions && captionText.length > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 64,
            right: 64,
            bottom: 108,
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "0 12px",
            pointerEvents: "none",
          }}
        >
          {captionText.map((w, k) => {
            const isNow = sec >= w.start - 0.03 && sec <= w.end + 0.06;
            return (
              <span
                key={k}
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 38,
                  fontWeight: isNow ? 800 : 600,
                  color: isNow ? theme.accent : theme.dark ? "#FFFFFF" : theme.text,
                  textShadow: theme.dark ? "0 3px 16px rgba(0,0,0,0.9)" : "0 2px 10px rgba(255,255,255,0.9)",
                }}
              >
                {w.t}
              </span>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
