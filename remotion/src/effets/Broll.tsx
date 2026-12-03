import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { police } from "../fonts";
import type { Style } from "../types";
import { entreeSortie, OMBRE, PLACE, unite } from "./commun";

export const Broll: React.FC<{
  readonly fichier: string;
  readonly legende?: string;
  readonly pleinEcran?: boolean;
  readonly decalageS?: number;
  readonly hauteur?: number;
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ fichier, legende, pleinEcran = false, decalageS = 0, hauteur, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree, 10);
  const trimBefore = Math.max(0, Math.round(decalageS * fps));

  if (pleinEcran) {
    return (
      <AbsoluteFill style={{ opacity: opacite, backgroundColor: "#000" }}>
        <OffthreadVideo
          src={staticFile(fichier)}
          muted
          trimBefore={trimBefore}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {legende ? (
          <div
            style={{
              position: "absolute",
              top: 72 * u,
              left: 48 * u,
              padding: `${10 * u}px ${18 * u}px`,
              borderRadius: 10 * u,
              background: "rgba(9,9,11,0.78)",
              borderLeft: `4px solid ${style.couleur}`,
              color: "#fff",
              fontFamily: police("Inter"),
              fontSize: 26 * u,
              fontWeight: 700,
            }}
          >
            {legende}
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  const p = PLACE[style.format];
  const top = (y ?? p.haut) * height;
  const maxH = (hauteur ?? p.hauteurImageMax) * height;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          width: width * p.largeurCarte,
          height: maxH,
          opacity: opacite,
          transform: `translateY(${montee * 26 * u}px)`,
          borderRadius: 18 * u,
          overflow: "hidden",
          border: `2px solid rgba(255,255,255,0.22)`,
          boxShadow: OMBRE,
          backgroundColor: "#09090b",
        }}
      >
        <OffthreadVideo
          src={staticFile(fichier)}
          muted
          trimBefore={trimBefore}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {legende ? (
          <div
            style={{
              position: "absolute",
              left: 16 * u,
              bottom: 14 * u,
              padding: `${6 * u}px ${14 * u}px`,
              borderRadius: 999,
              background: "rgba(9,9,11,0.8)",
              color: "#fff",
              fontFamily: police("Inter"),
              fontSize: 22 * u,
              fontWeight: 600,
            }}
          >
            {legende}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
