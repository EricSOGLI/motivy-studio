import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { police } from "../fonts";
import type { Style } from "../types";
import { EASE_OUT, entreeSortie, OMBRE, PLACE, unite } from "./commun";

export const Article: React.FC<{
  readonly source: string;
  readonly date?: string;
  readonly titre: string;
  readonly extrait?: string;
  readonly surligner?: string;
  readonly capture?: string;
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ source, date, titre, extrait, surligner, capture, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree);
  const p = PLACE[style.format];
  const top = (y ?? p.haut) * height;
  const rot = interpolate(frame, [0, 14], [-1.4, 0], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const hiProg = interpolate(frame, [14, 34], [0, 100], { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const renderExtrait = () => {
    if (!extrait) return null;
    if (!surligner || !extrait.toLowerCase().includes(surligner.toLowerCase())) {
      return <div style={{ marginTop: 10 * u, fontSize: 27 * u, lineHeight: 1.38, color: "#3f3f46" }}>{extrait}</div>;
    }
    const idx = extrait.toLowerCase().indexOf(surligner.toLowerCase());
    const avant = extrait.slice(0, idx);
    const cible = extrait.slice(idx, idx + surligner.length);
    const apres = extrait.slice(idx + surligner.length);
    return (
      <div style={{ marginTop: 10 * u, fontSize: 27 * u, lineHeight: 1.4, color: "#27272a" }}>
        {avant}
        <span
          style={{
            padding: `${2 * u}px ${6 * u}px`,
            borderRadius: 6 * u,
            fontWeight: 700,
            color: style.texteSurCouleur,
            backgroundImage: `linear-gradient(90deg, ${style.couleur} ${hiProg}%, transparent ${hiProg}%)`,
          }}
        >
          {cible}
        </span>
        {apres}
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          width: width * p.largeurCarte,
          opacity: opacite,
          transform: `translateY(${montee * 30 * u}px) rotate(${rot}deg)`,
          background: "#fafaf8",
          color: "#111113",
          border: `1.5px solid rgba(17,17,19,0.12)`,
          borderTop: `6px solid ${style.couleur}`,
          borderRadius: 18 * u,
          padding: `${20 * u}px ${24 * u}px`,
          boxShadow: OMBRE,
          fontFamily: police("Inter"),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 10 * u,
            marginBottom: 10 * u,
            borderBottom: "1px solid #e4e4e7",
          }}
        >
          <span style={{ fontSize: 22 * u, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: "#18181b" }}>
            {source}
          </span>
          {date ? <span style={{ fontSize: 20 * u, fontWeight: 600, color: "#71717a" }}>{date}</span> : null}
        </div>

        <div style={{ fontFamily: police(style.sousTitres.police), fontSize: 34 * u, fontWeight: 800, lineHeight: 1.18, color: "#09090b" }}>
          {titre}
        </div>

        {renderExtrait()}

        {capture ? (
          <div style={{ marginTop: 14 * u, borderRadius: 12 * u, overflow: "hidden", border: "1px solid #e4e4e7", maxHeight: height * 0.18 }}>
            <Img src={staticFile(capture)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
