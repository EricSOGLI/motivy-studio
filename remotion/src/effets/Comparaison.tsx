import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { police } from "../fonts";
import type { Style } from "../types";
import { EASE_OUT, entreeSortie, OMBRE, PLACE, unite } from "./commun";

export const Comparaison: React.FC<{
  readonly titre?: string;
  readonly gauche: { readonly label: string; readonly texte: string };
  readonly droite: { readonly label: string; readonly texte: string };
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ titre, gauche, droite, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree);
  const p = PLACE[style.format];
  const top = (y ?? p.haut) * height;
  const droiteIn = interpolate(frame, [10, 22], [0, 1], { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          width: width * p.largeurCarte,
          opacity: opacite,
          transform: `translateY(${montee * 24 * u}px)`,
          borderRadius: 18 * u,
          background: "rgba(14,14,18,0.92)",
          border: "1px solid rgba(255,255,255,0.14)",
          padding: `${18 * u}px ${20 * u}px`,
          boxShadow: OMBRE,
          fontFamily: police("Inter"),
        }}
      >
        {titre ? (
          <div style={{ fontSize: 22 * u, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: style.couleur, marginBottom: 12 * u }}>
            {titre}
          </div>
        ) : null}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 * u }}>
          <div style={{ padding: 16 * u, borderRadius: 12 * u, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.35)" }}>
            <div style={{ fontSize: 20 * u, fontWeight: 800, textTransform: "uppercase", color: "#f87171", marginBottom: 6 * u }}>{gauche.label}</div>
            <div style={{ fontSize: 27 * u, fontWeight: 600, color: "#f4f4f5", lineHeight: 1.28 }}>{gauche.texte}</div>
          </div>
          <div
            style={{
              padding: 16 * u,
              borderRadius: 12 * u,
              background: "rgba(34,197,94,0.14)",
              border: `1.5px solid ${style.couleur}`,
              opacity: droiteIn,
              transform: `translateY(${(1 - droiteIn) * 14 * u}px)`,
            }}
          >
            <div style={{ fontSize: 20 * u, fontWeight: 800, textTransform: "uppercase", color: style.couleur, marginBottom: 6 * u }}>{droite.label}</div>
            <div style={{ fontSize: 27 * u, fontWeight: 700, color: "#ffffff", lineHeight: 1.28 }}>{droite.texte}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
