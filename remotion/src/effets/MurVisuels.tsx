import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { police } from "../fonts";
import type { Style } from "../types";
import { entreeSortie, unite } from "./commun";

export type CarteMur = {
  readonly fichier?: string;
  readonly titre?: string;
  readonly badge?: string;
  readonly couleur?: string;
};

/**
 * Mur 3D incliné de miniatures/visuels qui défile en continu (style Mr. Konaté)
 * avec gros titre d'accroche en haut et flou de profondeur haut/bas.
 */
export const MurVisuels: React.FC<{
  readonly titre?: string;
  readonly cartes: ReadonlyArray<CarteMur>;
  readonly duree: number;
  readonly style: Style;
}> = ({ titre, cartes, duree, style }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite } = entreeSortie(frame, duree, 10);

  // Remplit 12 tuiles en répétant proprement les cartes fournies
  const base = cartes.length > 0 ? cartes : [{ titre: "Contenu", badge: "HD" }];
  const tiles = Array.from({ length: 12 }, (_, i) => base[i % base.length]);

  const scrollY = interpolate(frame, [0, duree], [40 * u, -260 * u]);
  const zoom = interpolate(frame, [0, duree], [1.02, 1.09]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#070709", opacity: opacite, overflow: "hidden" }}>
      {/* Grille 3D inclinée */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          perspective: "1100px",
        }}
      >
        <div
          style={{
            width: width * 1.18,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 22 * u,
            transform: `translateY(${scrollY}px) scale(${zoom}) rotateX(16deg) rotateZ(-6deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {tiles.map((c, idx) => (
            <div
              key={idx}
              style={{
                position: "relative",
                aspectRatio: "16 / 9",
                borderRadius: 16 * u,
                overflow: "hidden",
                background: c.couleur ?? (idx % 2 === 0 ? "#16181F" : "#1C1A15"),
                border: "1.5px solid rgba(255,255,255,0.14)",
                boxShadow: "0 18px 40px rgba(0,0,0,0.65)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: c.fichier ? 0 : 20 * u,
              }}
            >
              {c.fichier ? (
                <Img src={staticFile(c.fichier)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <>
                  {c.badge ? (
                    <span
                      style={{
                        alignSelf: "flex-start",
                        padding: `${4 * u}px ${10 * u}px`,
                        borderRadius: 6 * u,
                        background: style.couleur,
                        color: style.texteSurCouleur,
                        fontFamily: police("Inter"),
                        fontSize: 18 * u,
                        fontWeight: 800,
                        marginBottom: 8 * u,
                      }}
                    >
                      {c.badge}
                    </span>
                  ) : null}
                  <div
                    style={{
                      fontFamily: police(style.sousTitres.police),
                      fontSize: 30 * u,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      lineHeight: 1.1,
                    }}
                  >
                    {c.titre ?? ""}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* Dégradés de profondeur haut & bas */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(7,7,9,0.92) 0%, rgba(7,7,9,0.15) 26%, rgba(7,7,9,0.12) 72%, rgba(7,7,9,0.95) 100%)",
        }}
      />

      {/* Gros titre d'accroche en haut */}
      {titre ? (
        <div
          style={{
            position: "absolute",
            top: 120 * u,
            left: 56 * u,
            right: 56 * u,
            textAlign: "center",
            fontFamily: police(style.sousTitres.police),
            fontSize: 76 * u,
            fontWeight: 900,
            textTransform: "uppercase",
            letterSpacing: "-0.02em",
            color: style.couleur,
            textShadow: `0 0 36px ${style.couleur}55, 0 8px 28px rgba(0,0,0,0.95)`,
          }}
        >
          {titre}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
