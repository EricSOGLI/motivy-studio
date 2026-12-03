import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { police } from "../fonts";
import type { Style } from "../types";
import { entreeSortie, OMBRE, PLACE, unite } from "./commun";

const ALIAS_PAYS: Record<string, string> = {
  benin: "BJ",
  "bénin": "BJ",
  gabon: "GA",
  "cote d'ivoire": "CI",
  "côte d'ivoire": "CI",
  "cote divoire": "CI",
  senegal: "SN",
  "sénégal": "SN",
  cameroun: "CM",
  cameroon: "CM",
  nigeria: "NG",
  "nigéria": "NG",
  maroc: "MA",
  morocco: "MA",
  togo: "TG",
  "burkina faso": "BF",
  burkina: "BF",
  mali: "ML",
  ghana: "GH",
  rwanda: "RW",
  kenya: "KE",
  "afrique du sud": "ZA",
  "south africa": "ZA",
  congo: "CD",
  rdc: "CD",
  france: "FR",
  italie: "IT",
  italy: "IT",
  allemagne: "DE",
  germany: "DE",
  espagne: "ES",
  spain: "ES",
  belgique: "BE",
  belgium: "BE",
  suisse: "CH",
  switzerland: "CH",
  "royaume-uni": "GB",
  "royaume uni": "GB",
  angleterre: "GB",
  uk: "GB",
  "united kingdom": "GB",
  "etats-unis": "US",
  "états-unis": "US",
  usa: "US",
  "united states": "US",
  canada: "CA",
  estonie: "EE",
  estonia: "EE",
  singapour: "SG",
  singapore: "SG",
  japon: "JP",
  japan: "JP",
  chine: "CN",
  china: "CN",
  bresil: "BR",
  "brésil": "BR",
  brazil: "BR",
  emirats: "AE",
  "émirats arabes unis": "AE",
  dubai: "AE",
  "dubaï": "AE",
  europe: "EU",
  "union européenne": "EU",
};

export const resoudreCodePays = (input?: string): string | null => {
  if (!input) return null;
  const clean = input.trim();
  if (/^[A-Za-z]{2}$/.test(clean)) return clean.toUpperCase();
  const norm = clean.toLowerCase().normalize("NFC");
  if (ALIAS_PAYS[norm]) return ALIAS_PAYS[norm];
  for (const [k, code] of Object.entries(ALIAS_PAYS)) {
    if (norm.includes(k)) return code;
  }
  return null;
};

const renderFlagSvg = (code: string): React.ReactNode => {
  switch (code) {
    // ── Afrique ──
    case "BJ": // Bénin
      return (
        <>
          <rect width="60" height="40" fill="#E8112D" />
          <rect width="60" height="20" fill="#FCD116" />
          <rect width="24" height="40" fill="#008751" />
        </>
      );
    case "GA": // Gabon
      return (
        <>
          <rect width="60" height="13.4" y="0" fill="#009E60" />
          <rect width="60" height="13.4" y="13.3" fill="#FCD116" />
          <rect width="60" height="13.4" y="26.6" fill="#3A75C4" />
        </>
      );
    case "CI": // Côte d'Ivoire
      return (
        <>
          <rect width="20" height="40" x="0" fill="#F77F00" />
          <rect width="20" height="40" x="20" fill="#FFFFFF" />
          <rect width="20" height="40" x="40" fill="#009E60" />
        </>
      );
    case "SN": // Sénégal
      return (
        <>
          <rect width="20" height="40" x="0" fill="#00853F" />
          <rect width="20" height="40" x="20" fill="#FDEF42" />
          <rect width="20" height="40" x="40" fill="#E31B23" />
          <polygon points="30,13.5 31.8,18.7 37.3,18.7 32.8,21.9 34.5,27.1 30,23.9 25.5,27.1 27.2,21.9 22.7,18.7 28.2,18.7" fill="#00853F" />
        </>
      );
    case "CM": // Cameroun
      return (
        <>
          <rect width="20" height="40" x="0" fill="#007A5E" />
          <rect width="20" height="40" x="20" fill="#CE1126" />
          <rect width="20" height="40" x="40" fill="#FCD116" />
          <polygon points="30,14 31.6,18.8 36.6,18.8 32.5,21.7 34.1,26.5 30,23.6 25.9,26.5 27.5,21.7 23.4,18.8 28.4,18.8" fill="#FCD116" />
        </>
      );
    case "NG": // Nigéria
      return (
        <>
          <rect width="20" height="40" x="0" fill="#008751" />
          <rect width="20" height="40" x="20" fill="#FFFFFF" />
          <rect width="20" height="40" x="40" fill="#008751" />
        </>
      );
    case "MA": // Maroc
      return (
        <>
          <rect width="60" height="40" fill="#C1272D" />
          <polygon
            points="30,11.5 32.2,18.2 39.2,18.2 33.5,22.3 35.7,29 30,24.9 24.3,29 26.5,22.3 20.8,18.2 27.8,18.2"
            fill="none"
            stroke="#006233"
            strokeWidth="2.1"
          />
        </>
      );
    case "TG": // Togo
      return (
        <>
          <rect width="60" height="40" fill="#006A4E" />
          <rect width="60" height="8" y="8" fill="#FFCE00" />
          <rect width="60" height="8" y="24" fill="#FFCE00" />
          <rect width="24" height="24" fill="#D21034" />
          <polygon points="12,5 13.8,10.3 19.3,10.3 14.8,13.5 16.5,18.8 12,15.6 7.5,18.8 9.2,13.5 4.7,10.3 10.2,10.3" fill="#FFFFFF" />
        </>
      );
    case "GH": // Ghana
      return (
        <>
          <rect width="60" height="13.4" y="0" fill="#CE1126" />
          <rect width="60" height="13.4" y="13.3" fill="#FCD116" />
          <rect width="60" height="13.4" y="26.6" fill="#006B3F" />
          <polygon points="30,14.5 31.5,18.9 36.2,18.9 32.4,21.6 33.8,26 30,23.3 26.2,26 27.6,21.6 23.8,18.9 28.5,18.9" fill="#000000" />
        </>
      );
    case "BF": // Burkina Faso
      return (
        <>
          <rect width="60" height="20" y="0" fill="#EF2B2D" />
          <rect width="60" height="20" y="20" fill="#009E49" />
          <polygon points="30,13.5 31.8,18.7 37.3,18.7 32.8,21.9 34.5,27.1 30,23.9 25.5,27.1 27.2,21.9 22.7,18.7 28.2,18.7" fill="#FCD116" />
        </>
      );
    case "ML": // Mali
      return (
        <>
          <rect width="20" height="40" x="0" fill="#14B53A" />
          <rect width="20" height="40" x="20" fill="#FCD116" />
          <rect width="20" height="40" x="40" fill="#CE1126" />
        </>
      );
    case "RW": // Rwanda
      return (
        <>
          <rect width="60" height="20" y="0" fill="#00A1DE" />
          <rect width="60" height="10" y="20" fill="#FAD201" />
          <rect width="60" height="10" y="30" fill="#20603D" />
          <circle cx="46" cy="9.5" r="4.5" fill="#E5BE01" />
          <circle cx="46" cy="9.5" r="2.2" fill="#00A1DE" />
          <circle cx="46" cy="9.5" r="1.5" fill="#E5BE01" />
        </>
      );
    case "KE": // Kenya
      return (
        <>
          <rect width="60" height="12" y="0" fill="#000000" />
          <rect width="60" height="16" y="12" fill="#FFFFFF" />
          <rect width="60" height="12" y="14" fill="#BB0000" />
          <rect width="60" height="12" y="28" fill="#006600" />
          <ellipse cx="30" cy="20" rx="5.5" ry="9" fill="#BB0000" stroke="#FFFFFF" strokeWidth="1.2" />
          <ellipse cx="30" cy="20" rx="2" ry="6" fill="#000000" />
        </>
      );
    case "ZA": // Afrique du Sud
      return (
        <>
          <rect width="60" height="20" y="0" fill="#DE3831" />
          <rect width="60" height="20" y="20" fill="#002395" />
          <polygon points="0,0 24,20 0,40" fill="#000000" />
          <path d="M0,0 L24,20 L0,40 M24,20 L60,20" fill="none" stroke="#FFFFFF" strokeWidth="8.5" />
          <path d="M0,0 L24,20 L0,40 M24,20 L60,20" fill="none" stroke="#007A4D" strokeWidth="5.5" />
          <polygon points="0,5.5 16.5,20 0,34.5" fill="#000000" stroke="#FFB612" strokeWidth="2.2" />
        </>
      );
    case "CD": // RDC
      return (
        <>
          <rect width="60" height="40" fill="#007FFF" />
          <line x1="0" y1="38" x2="60" y2="2" stroke="#F7D618" strokeWidth="11" />
          <line x1="0" y1="38" x2="60" y2="2" stroke="#CE1021" strokeWidth="7" />
          <polygon points="11,5 12.6,9.8 17.6,9.8 13.5,12.7 15.1,17.5 11,14.6 6.9,17.5 8.5,12.7 4.4,9.8 9.4,9.8" fill="#F7D618" />
        </>
      );

    // ── Europe ──
    case "FR": // France
      return (
        <>
          <rect width="20" height="40" x="0" fill="#002395" />
          <rect width="20" height="40" x="20" fill="#FFFFFF" />
          <rect width="20" height="40" x="40" fill="#ED2939" />
        </>
      );
    case "IT": // Italie
      return (
        <>
          <rect width="20" height="40" x="0" fill="#009246" />
          <rect width="20" height="40" x="20" fill="#FFFFFF" />
          <rect width="20" height="40" x="40" fill="#CE2B37" />
        </>
      );
    case "DE": // Allemagne
      return (
        <>
          <rect width="60" height="13.4" y="0" fill="#000000" />
          <rect width="60" height="13.4" y="13.3" fill="#DD0000" />
          <rect width="60" height="13.4" y="26.6" fill="#FFCE00" />
        </>
      );
    case "ES": // Espagne
      return (
        <>
          <rect width="60" height="40" fill="#AA151B" />
          <rect width="60" height="20" y="10" fill="#F1BF00" />
        </>
      );
    case "BE": // Belgique
      return (
        <>
          <rect width="20" height="40" x="0" fill="#000000" />
          <rect width="20" height="40" x="20" fill="#FDDA24" />
          <rect width="20" height="40" x="40" fill="#EF3340" />
        </>
      );
    case "CH": // Suisse
      return (
        <>
          <rect width="60" height="40" fill="#D52B1E" />
          <rect x="25.5" y="9" width="9" height="22" fill="#FFFFFF" />
          <rect x="19" y="15.5" width="22" height="9" fill="#FFFFFF" />
        </>
      );
    case "EE": // Estonie
      return (
        <>
          <rect width="60" height="13.4" y="0" fill="#0072CE" />
          <rect width="60" height="13.4" y="13.3" fill="#000000" />
          <rect width="60" height="13.4" y="26.6" fill="#FFFFFF" />
        </>
      );
    case "GB": // Royaume-Uni
      return (
        <>
          <rect width="60" height="40" fill="#012169" />
          <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="3.2" />
          <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="11" />
          <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="6.5" />
        </>
      );
    case "EU": // Union Européenne
      return (
        <>
          <rect width="60" height="40" fill="#003399" />
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i * 30 - 90) * (Math.PI / 180);
            const cx = 30 + Math.cos(ang) * 12;
            const cy = 20 + Math.sin(ang) * 12;
            return <circle key={i} cx={cx} cy={cy} r="1.7" fill="#FFCC00" />;
          })}
        </>
      );

    // ── Monde (Amériques, Asie, Moyen-Orient) ──
    case "US": // États-Unis
      return (
        <>
          <rect width="60" height="40" fill="#FFFFFF" />
          {[0, 6.2, 12.4, 18.6, 24.8, 31, 37].map((y, i) => (
            <rect key={i} width="60" height="3.1" y={y} fill="#B22234" />
          ))}
          <rect width="26" height="21.5" fill="#3C3B6E" />
          {[4, 10, 16, 22].map((x) =>
            [4, 10.5, 17].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.15" fill="#FFFFFF" />),
          )}
        </>
      );
    case "CA": // Canada
      return (
        <>
          <rect width="15" height="40" x="0" fill="#D80621" />
          <rect width="30" height="40" x="15" fill="#FFFFFF" />
          <rect width="15" height="40" x="45" fill="#D80621" />
          <polygon points="30,10 32.5,16 37,15 34.5,20 38,22 33,24 34,27 30.8,25.5 30.8,30 29.2,30 29.2,25.5 26,27 27,24 22,22 25.5,20 23,15 27.5,16" fill="#D80621" />
        </>
      );
    case "SG": // Singapour
      return (
        <>
          <rect width="60" height="20" y="0" fill="#EF3340" />
          <rect width="60" height="20" y="20" fill="#FFFFFF" />
          <circle cx="13.5" cy="10" r="6.2" fill="#FFFFFF" />
          <circle cx="15.8" cy="10" r="5.2" fill="#EF3340" />
          {[
            [20, 6.2],
            [23.5, 8.6],
            [22.2, 12.6],
            [17.8, 12.6],
            [16.5, 8.6],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="1.25" fill="#FFFFFF" />
          ))}
        </>
      );
    case "JP": // Japon
      return (
        <>
          <rect width="60" height="40" fill="#FFFFFF" />
          <circle cx="30" cy="20" r="10.5" fill="#BC002D" />
        </>
      );
    case "CN": // Chine
      return (
        <>
          <rect width="60" height="40" fill="#DE2910" />
          <polygon points="12,6 13.7,11.2 19.2,11.2 14.8,14.4 16.4,19.5 12,16.3 7.6,19.5 9.2,14.4 4.8,11.2 10.3,11.2" fill="#FFDE00" />
          {[
            [22, 6],
            [24.5, 9.5],
            [24.5, 14],
            [22, 17.5],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="1.4" fill="#FFDE00" />
          ))}
        </>
      );
    case "BR": // Brésil
      return (
        <>
          <rect width="60" height="40" fill="#009C3B" />
          <polygon points="30,4 54,20 30,36 6,20" fill="#FFDF00" />
          <circle cx="30" cy="20" r="8.5" fill="#002776" />
          <path d="M22,19 Q30,16 38,21.5" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
        </>
      );
    case "AE": // Émirats arabes unis
      return (
        <>
          <rect width="60" height="13.4" y="0" fill="#00732F" />
          <rect width="60" height="13.4" y="13.3" fill="#FFFFFF" />
          <rect width="60" height="13.4" y="26.6" fill="#000000" />
          <rect width="15" height="40" x="0" fill="#FF0000" />
        </>
      );
    default:
      return null;
  }
};

export const DrapeauSVG: React.FC<{
  readonly code?: string;
  readonly pays?: string;
  readonly width?: number;
  readonly radius?: number;
}> = ({ code, pays, width = 60, radius = 6 }) => {
  const iso = resoudreCodePays(code) ?? resoudreCodePays(pays);
  if (!iso) return null;
  const content = renderFlagSvg(iso);
  if (!content) return null;
  const height = Math.round((width * 2) / 3);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 60 40"
      style={{
        borderRadius: radius,
        display: "block",
        flexShrink: 0,
        boxShadow: "0 2px 8px rgba(0,0,0,0.22)",
        border: "1px solid rgba(255,255,255,0.18)",
      }}
    >
      {content}
    </svg>
  );
};

export const DrapeauBadge: React.FC<{
  readonly pays: string;
  readonly code?: string;
  readonly sousTitre?: string;
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ pays, code, sousTitre, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree);
  const p = PLACE[style.format];
  const top = (y ?? p.haut) * height;
  const iso = resoudreCodePays(code) ?? resoudreCodePays(pays);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          opacity: opacite,
          transform: `translateY(${montee * 22 * u}px)`,
          borderRadius: 16 * u,
          background: "rgba(16,18,24,0.92)",
          border: `1.5px solid rgba(255,255,255,0.16)`,
          padding: `${16 * u}px ${24 * u}px`,
          boxShadow: OMBRE,
          display: "flex",
          alignItems: "center",
          gap: 18 * u,
        }}
      >
        {iso ? <DrapeauSVG code={iso} width={Math.round(72 * u)} radius={Math.round(8 * u)} /> : null}
        <div>
          <div style={{ fontFamily: police(style.sousTitres.police), fontSize: 34 * u, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.1 }}>
            {pays}
          </div>
          {sousTitre ? (
            <div style={{ marginTop: 4 * u, fontFamily: police("Inter"), fontSize: 22 * u, color: "#D4D4D8", fontWeight: 500 }}>
              {sousTitre}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
