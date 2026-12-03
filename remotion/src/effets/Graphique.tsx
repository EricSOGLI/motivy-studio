import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { police } from "../fonts";
import type { Style } from "../types";
import { EASE_OUT, entreeSortie, OMBRE, PLACE, unite } from "./commun";

export const Graphique: React.FC<{
  readonly titre: string;
  readonly uniteLabel?: string;
  readonly mode?: "barres" | "courbe";
  readonly points: Array<{ readonly label: string; readonly valeur: number }>;
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ titre, uniteLabel = "", mode = "barres", points, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree);
  const p = PLACE[style.format];
  const top = (y ?? p.haut) * height;
  const maxVal = Math.max(1, ...points.map((pt) => pt.valeur));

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
          padding: `${20 * u}px ${24 * u}px`,
          boxShadow: OMBRE,
          fontFamily: police("Inter"),
        }}
      >
        <div style={{ fontSize: 26 * u, fontWeight: 700, color: "#fff", marginBottom: 16 * u }}>{titre}</div>

        {mode === "barres" ? (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 16 * u, height: 190 * u, paddingTop: 24 * u }}>
            {points.slice(0, 6).map((pt, i) => {
              const prog = interpolate(frame, [6 + i * 4, 24 + i * 4], [0, 1], {
                easing: EASE_OUT,
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const h = Math.max(10 * u, (pt.valeur / maxVal) * 140 * u * prog);
              const isLast = i === points.length - 1;
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 * u }}>
                  <span style={{ fontSize: 21 * u, fontWeight: 800, color: isLast ? style.couleur : "#e4e4e7" }}>
                    {Math.round(pt.valeur * prog)}
                    {uniteLabel}
                  </span>
                  <div
                    style={{
                      width: "100%",
                      height: h,
                      borderRadius: `${10 * u}px ${10 * u}px ${4 * u}px ${4 * u}px`,
                      background: isLast ? style.couleur : "rgba(255,255,255,0.28)",
                    }}
                  />
                  <span style={{ fontSize: 19 * u, color: "#a1a1aa", fontWeight: 600 }}>{pt.label}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <svg viewBox="0 0 600 180" style={{ width: "100%", height: 180 * u, display: "block" }}>
            {(() => {
              const pts = points.slice(0, 8);
              const step = 540 / Math.max(1, pts.length - 1);
              const coords = pts.map((pt, i) => [30 + i * step, 145 - (pt.valeur / maxVal) * 115]);
              const d = coords.map(([cx, cy], i) => `${i === 0 ? "M" : "L"} ${cx} ${cy}`).join(" ");
              const draw = interpolate(frame, [6, 36], [1000, 0], { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <>
                  <path d={d} fill="none" stroke={style.couleur} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1000" strokeDashoffset={draw} />
                  {coords.map(([cx, cy], i) => (
                    <g key={i}>
                      <circle cx={cx} cy={cy} r="7" fill={style.couleur} />
                      <text x={cx} y="172" textAnchor="middle" fill="#a1a1aa" fontSize="18" fontWeight="600">
                        {pts[i].label}
                      </text>
                    </g>
                  ))}
                </>
              );
            })()}
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
};
