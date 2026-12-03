import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { police } from "../fonts";
import type { Style } from "../types";
import { entreeSortie, unite } from "./commun";

export type PiluleItem = {
  readonly label: string;
  /** Frame locale à partir de laquelle cette pilule s'allume en or */
  readonly allumeF: number;
};

/**
 * Carte visuel/miniature centrée sur fond noir + rangée de pilules en dessous
 * qui s'allument une par une en or au rythme de la voix (style Mr. Konaté).
 */
export const CartePilules: React.FC<{
  readonly titre?: string;
  readonly fichier?: string;
  readonly legendeCarte?: string;
  readonly pilules: ReadonlyArray<PiluleItem>;
  readonly duree: number;
  readonly style: Style;
}> = ({ titre, fichier, legendeCarte, pilules, duree, style }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree, 10);

  // Dernière pilule déjà allumée = pilule active courante
  let activeIdx = -1;
  for (let i = 0; i < pilules.length; i++) {
    if (frame >= pilules[i].allumeF) activeIdx = i;
  }

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #16161A 0%, #070709 100%)",
        opacity: opacite,
        alignItems: "center",
        justifyContent: "center",
        padding: `0 ${54 * u}px`,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `translateY(${montee * 28 * u}px)`,
        }}
      >
        {/* Titre impact au-dessus de la carte */}
        {titre ? (
          <div
            style={{
              fontFamily: police(style.sousTitres.police),
              fontSize: 66 * u,
              fontWeight: 900,
              textTransform: "uppercase",
              color: style.couleur,
              textAlign: "center",
              letterSpacing: "-0.02em",
              textShadow: `0 0 32px ${style.couleur}44`,
              marginBottom: 28 * u,
            }}
          >
            {titre}
          </div>
        ) : null}

        {/* Carte visuelle / miniature encadrée */}
        <div
          style={{
            width: "100%",
            aspectRatio: "16 / 9",
            borderRadius: 22 * u,
            overflow: "hidden",
            background: "#121318",
            border: "2px solid rgba(255,255,255,0.16)",
            boxShadow: `0 26px 70px rgba(0,0,0,0.75), 0 0 60px ${style.couleur}1F`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {fichier ? (
            <Img src={staticFile(fichier)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div
              style={{
                padding: 40 * u,
                textAlign: "center",
                fontFamily: police(style.sousTitres.police),
                fontSize: 48 * u,
                fontWeight: 900,
                color: "#FFFFFF",
                lineHeight: 1.15,
              }}
            >
              {legendeCarte ?? titre ?? ""}
            </div>
          )}
        </div>

        {/* Rangée de pilules synchronisées à la voix */}
        <div
          style={{
            marginTop: 34 * u,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 14 * u,
            maxWidth: width * 0.88,
          }}
        >
          {pilules.map((p, idx) => {
            const isCurrent = idx === activeIdx;
            const isPast = idx < activeIdx;
            const pop =
              idx === activeIdx
                ? interpolate(frame - p.allumeF, [0, 8], [0.92, 1.05], {
                    easing: Easing.out(Easing.cubic),
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                : 1;

            return (
              <div
                key={idx}
                style={{
                  padding: `${12 * u}px ${24 * u}px`,
                  borderRadius: 999,
                  background: isCurrent ? style.couleur : "rgba(255,255,255,0.06)",
                  border: isCurrent
                    ? `2px solid ${style.couleur}`
                    : isPast
                      ? `1.5px solid ${style.couleur}66`
                      : "1.5px solid rgba(255,255,255,0.16)",
                  color: isCurrent ? style.texteSurCouleur : isPast ? "#F4F4F5" : "rgba(255,255,255,0.52)",
                  fontFamily: police("Inter"),
                  fontSize: 23 * u,
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  transform: `scale(${pop})`,
                  boxShadow: isCurrent ? `0 8px 28px ${style.couleur}55` : "none",
                }}
              >
                {p.label}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
