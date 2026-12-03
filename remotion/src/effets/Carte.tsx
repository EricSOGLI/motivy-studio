import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MapPin } from "lucide-react";
import { police } from "../fonts";
import type { Style } from "../types";
import { entreeSortie, OMBRE, PLACE, unite } from "./commun";
import { DrapeauSVG, resoudreCodePays } from "./Drapeaux";

export const Carte: React.FC<{
  readonly lieu: string;
  readonly sousTitre?: string;
  readonly coordonnees?: string;
  readonly code?: string;
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ lieu, sousTitre, coordonnees, code, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree);
  const p = PLACE[style.format];
  const top = (y ?? p.haut) * height;
  const pulse = interpolate(frame % 30, [0, 30], [0.7, 1.9]);
  const pulseOp = interpolate(frame % 30, [0, 30], [0.75, 0]);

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
          background: "linear-gradient(135deg, rgba(16,18,24,0.94), rgba(24,27,36,0.94))",
          border: `1.5px solid ${style.couleur}`,
          padding: `${20 * u}px ${24 * u}px`,
          boxShadow: OMBRE,
          display: "flex",
          alignItems: "center",
          gap: 20 * u,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 84 * u,
            height: 84 * u,
            borderRadius: 16 * u,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.14)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 38 * u,
              height: 38 * u,
              borderRadius: "50%",
              border: `2px solid ${style.couleur}`,
              transform: `scale(${pulse})`,
              opacity: pulseOp,
            }}
          />
          <MapPin size={38 * u} color={style.couleur} strokeWidth={2.2} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 * u }}>
            {resoudreCodePays(code) || resoudreCodePays(lieu) ? (
              <DrapeauSVG code={code} pays={lieu} width={Math.round(50 * u)} radius={Math.round(6 * u)} />
            ) : code ? (
              <span
                style={{
                  fontFamily: police("Inter"),
                  fontSize: 20 * u,
                  fontWeight: 800,
                  padding: `${3 * u}px ${10 * u}px`,
                  borderRadius: 8 * u,
                  background: style.couleur,
                  color: style.texteSurCouleur,
                }}
              >
                {code.toUpperCase()}
              </span>
            ) : null}
            <span
              style={{
                fontFamily: police(style.sousTitres.police),
                fontSize: 38 * u,
                fontWeight: 800,
                color: "#fff",
                lineHeight: 1.1,
              }}
            >
              {lieu}
            </span>
          </div>
          {sousTitre ? (
            <div style={{ marginTop: 6 * u, fontFamily: police("Inter"), fontSize: 24 * u, color: "#d4d4d8", fontWeight: 500 }}>
              {sousTitre}
            </div>
          ) : null}
          {coordonnees ? (
            <div style={{ marginTop: 6 * u, fontFamily: "ui-monospace, monospace", fontSize: 20 * u, color: style.couleur, opacity: 0.9 }}>
              {coordonnees}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
