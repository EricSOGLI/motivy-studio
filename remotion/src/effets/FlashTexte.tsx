import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { police } from "../fonts";
import type { Style } from "../types";
import { unite } from "./commun";

export type MotFlash = {
  readonly texte: string;
  /** Début en frames locales dans la séquence FlashTexte */
  readonly debutF: number;
  /** Fin en frames locales */
  readonly finF: number;
  /** Optionnel : "or" (fond or, texte noir) ou "noir" (fond noir, texte or lumineux) */
  readonly theme?: "or" | "noir";
};

const EASE_WHIP = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * Effet « Kinetic Flash » plein écran (style Mr. Konaté) :
 * Alterne fond jaune-or radial (texte noir ultra-bold) et fond noir profond (texte or lumineux),
 * 1 mot ou groupe court à la fois avec léger whip-slide & motion blur horizontal.
 */
export const FlashTexte: React.FC<{
  readonly items: ReadonlyArray<MotFlash>;
  readonly couleurOr?: string;
  readonly style: Style;
}> = ({ items, couleurOr, style }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const or = couleurOr ?? style.couleur ?? "#E2B93B";

  const idx = items.findIndex((it) => frame >= it.debutF && frame < it.finF);
  const activeIdx = idx >= 0 ? idx : items.length - 1;
  const item = items[activeIdx];
  if (!item) return null;

  const local = Math.max(0, frame - item.debutF);
  const dur = Math.max(6, item.finF - item.debutF);
  const theme = item.theme ?? (activeIdx % 2 === 0 ? "or" : "noir");

  // Entrée rapide style whip horizontal + légère détente
  const inP = interpolate(local, [0, 7], [0, 1], { easing: EASE_WHIP, extrapolateRight: "clamp" });
  const outP = interpolate(local, [Math.max(7, dur - 4), dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideX = interpolate(inP, [0, 1], [activeIdx % 2 === 0 ? -90 * u : 90 * u, 0]);
  const scale = interpolate(inP, [0, 1], [1.14, 1.0]) * interpolate(outP, [0, 1], [1, 0.96]);
  const blur = interpolate(inP, [0, 0.55, 1], [12, 3, 0]);

  const isGoldBg = theme === "or";
  const fontSize = item.texte.length > 14 ? 86 * u : item.texte.length > 9 ? 104 * u : 122 * u;

  return (
    <AbsoluteFill
      style={{
        background: isGoldBg
          ? `radial-gradient(circle at 50% 48%, ${or} 0%, #B88E1F 100%)`
          : "radial-gradient(circle at 50% 48%, #151518 0%, #070709 100%)",
        alignItems: "center",
        justifyContent: "center",
        padding: `0 ${56 * u}px`,
      }}
    >
      <div
        style={{
          fontFamily: police(style.sousTitres.police),
          fontSize,
          fontWeight: 900,
          textTransform: "uppercase",
          letterSpacing: "-0.03em",
          lineHeight: 1.02,
          textAlign: "center",
          color: isGoldBg ? "#0A0A0C" : or,
          textShadow: isGoldBg
            ? "0 4px 20px rgba(0,0,0,0.12)"
            : `0 0 36px ${or}66, 0 4px 20px rgba(0,0,0,0.9)`,
          transform: `translateX(${slideX}px) scale(${scale})`,
          filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
        }}
      >
        {item.texte}
      </div>
    </AbsoluteFill>
  );
};
