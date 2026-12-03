import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { police } from "../fonts";
import type { Style } from "../types";
import { entreeSortie, unite } from "./commun";

export type CarteDuo = {
  readonly badge: string;
  readonly fichier?: string;
  readonly titre?: string;
};

/**
 * Écran Duo de 2 visuels/cartes empilés (haut + bas) avec badges (style Mr. Konaté)
 */
export const DuoCartes: React.FC<{
  readonly titre?: string;
  readonly haut: CarteDuo;
  readonly bas: CarteDuo;
  readonly duree: number;
  readonly style: Style;
}> = ({ titre, haut, bas, duree, style }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite } = entreeSortie(frame, duree, 10);

  const p1 = interpolate(frame, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: "clamp" });
  const p2 = interpolate(frame, [10, 24], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const renderCard = (c: CarteDuo, p: number) => (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "16 / 9",
        borderRadius: 20 * u,
        overflow: "hidden",
        background: "#14151B",
        border: "2px solid rgba(255,255,255,0.16)",
        boxShadow: "0 24px 60px rgba(0,0,0,0.72)",
        opacity: p,
        transform: `translateY(${(1 - p) * 34 * u}px) scale(${0.95 + p * 0.05})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {c.fichier ? (
        <Img src={staticFile(c.fichier)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <div
          style={{
            padding: 32 * u,
            textAlign: "center",
            fontFamily: police(style.sousTitres.police),
            fontSize: 42 * u,
            fontWeight: 900,
            color: "#FFFFFF",
          }}
        >
          {c.titre ?? c.badge}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 18 * u,
          bottom: 16 * u,
          padding: `${7 * u}px ${16 * u}px`,
          borderRadius: 8 * u,
          background: style.couleur,
          color: style.texteSurCouleur,
          fontFamily: police("Inter"),
          fontSize: 20 * u,
          fontWeight: 900,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
        }}
      >
        {c.badge}
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 50%, #16161B 0%, #070709 100%)",
        opacity: opacite,
        alignItems: "center",
        justifyContent: "center",
        padding: `0 ${54 * u}px`,
        gap: 28 * u,
      }}
    >
      {renderCard(haut, p1)}
      {titre ? (
        <div
          style={{
            padding: `${8 * u}px ${22 * u}px`,
            borderRadius: 10 * u,
            background: style.couleur,
            color: style.texteSurCouleur,
            fontFamily: police(style.sousTitres.police),
            fontSize: 30 * u,
            fontWeight: 900,
            textTransform: "uppercase",
          }}
        >
          {titre}
        </div>
      ) : null}
      {renderCard(bas, p2)}
    </AbsoluteFill>
  );
};

/**
 * Balayage de lumière dorée horizontale + flash léger sur le face-cam (transition fluide)
 */
export const BalayageOr: React.FC<{
  readonly duree: number;
  readonly style: Style;
}> = ({ duree, style }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const p = interpolate(frame, [0, duree], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateRight: "clamp" });
  const y = interpolate(p, [0, 1], [height * 0.92, height * 0.1]);
  const op = interpolate(p, [0, 0.25, 0.75, 1], [0, 0.95, 0.95, 0]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: y,
          height: 8,
          opacity: op,
          background: `linear-gradient(90deg, transparent 0%, ${style.couleur} 25%, #FFFFFF 50%, ${style.couleur} 75%, transparent 100%)`,
          boxShadow: `0 0 42px 14px ${style.couleur}AA`,
        }}
      />
    </AbsoluteFill>
  );
};
