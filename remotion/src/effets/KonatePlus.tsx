import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { icons, Phone, Search } from "lucide-react";
import { police } from "../fonts";
import type { Style } from "../types";
import { EASE_OUT, entreeSortie, OMBRE, PLACE, unite } from "./commun";

const nomLucide = (n: string) =>
  n
    .trim()
    .split(/[-_\s]+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join("");

/**
 * 1. BadgeVerre (style Mr. Konaté) :
 * Carré verre dépoli lumineux centré avec icône nette + titre blanc propre juste dessous.
 */
export const BadgeVerre: React.FC<{
  readonly icone: string;
  readonly texte: string;
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ icone, texte, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree);
  const top = (y ?? 0.56) * height;
  const IconComp = icons[nomLucide(icone) as keyof typeof icons] ?? icons.Sparkles;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          opacity: opacite,
          transform: `translateY(${montee * 28 * u}px) scale(${0.92 + opacite * 0.08})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14 * u,
        }}
      >
        <div
          style={{
            width: 150 * u,
            height: 150 * u,
            borderRadius: 28 * u,
            background: "linear-gradient(145deg, rgba(255,255,255,0.22), rgba(255,255,255,0.06))",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: `2px solid ${style.couleur}88`,
            boxShadow: `0 18px 44px rgba(0,0,0,0.45), 0 0 36px ${style.couleur}33`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <IconComp size={72 * u} color={style.couleur} strokeWidth={2.1} />
        </div>
        <div
          style={{
            fontFamily: police(style.sousTitres.police),
            fontSize: 42 * u,
            fontWeight: 900,
            color: "#FFFFFF",
            textAlign: "center",
            lineHeight: 1.12,
            textShadow: "0 4px 20px rgba(0,0,0,0.9)",
            maxWidth: width * 0.78,
          }}
        >
          {texte}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 2. Recherche (barre d'URL / recherche verre dépoli tapée en direct)
 */
export const RechercheVerre: React.FC<{
  readonly texte: string;
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ texte, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree);
  const top = (y ?? 0.56) * height;
  const typed = Math.min(texte.length, Math.floor(interpolate(frame, [6, Math.max(22, duree - 18)], [0, texte.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const cursorOn = Math.floor(frame / 10) % 2 === 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          opacity: opacite,
          transform: `translateY(${montee * 24 * u}px)`,
          padding: `${20 * u}px ${32 * u}px`,
          borderRadius: 22 * u,
          background: "rgba(18,22,30,0.72)",
          backdropFilter: "blur(22px)",
          WebkitBackdropFilter: "blur(22px)",
          border: "1.5px solid rgba(255,255,255,0.34)",
          boxShadow: OMBRE,
          display: "flex",
          alignItems: "center",
          gap: 18 * u,
          minWidth: width * 0.76,
        }}
      >
        <Search size={36 * u} color="rgba(255,255,255,0.85)" strokeWidth={2.5} />
        <div
          style={{
            fontFamily: police("Inter"),
            fontSize: 36 * u,
            fontWeight: 700,
            color: "#FFFFFF",
            letterSpacing: "-0.01em",
          }}
        >
          {texte.slice(0, typed)}
          <span style={{ color: style.couleur, opacity: cursorOn ? 1 : 0 }}>|</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 3. DatesVerre (tuiles verre dépoli [07] Jusqu'au [29] + sous-titre durée)
 */
export const DatesVerre: React.FC<{
  readonly debutDate: string;
  readonly finDate?: string;
  readonly connecteur?: string;
  readonly sousTitre?: string;
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ debutDate, finDate, connecteur = "Jusqu'au", sousTitre, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree);
  const p = PLACE[style.format];
  const top = (y ?? p.haut) * height;
  const p2 = interpolate(frame, [10, 22], [0, 1], { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const tileStyle: React.CSSProperties = {
    padding: `${16 * u}px ${26 * u}px`,
    borderRadius: 20 * u,
    background: "linear-gradient(145deg, rgba(255,255,255,0.28), rgba(255,255,255,0.10))",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1.5px solid rgba(255,255,255,0.45)",
    boxShadow: OMBRE,
    fontFamily: police(style.sousTitres.police),
    fontSize: 52 * u,
    fontWeight: 900,
    color: "#FFFFFF",
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          opacity: opacite,
          transform: `translateY(${montee * 22 * u}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14 * u,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 * u }}>
          <div style={tileStyle}>{debutDate}</div>
          {finDate ? (
            <>
              <span style={{ fontFamily: police("Inter"), fontSize: 30 * u, fontWeight: 700, color: "#FFFFFF", textShadow: "0 4px 16px rgba(0,0,0,0.8)", opacity: p2 }}>
                {connecteur}
              </span>
              <div style={{ ...tileStyle, opacity: p2, transform: `scale(${0.9 + p2 * 0.1})` }}>{finDate}</div>
            </>
          ) : null}
        </div>
        {sousTitre ? (
          <div style={{ fontFamily: police(style.sousTitres.police), fontSize: 34 * u, fontWeight: 800, color: style.couleur, textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}>
            {sousTitre}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/**
 * 4. ContactVerre (bandeau CTA doré / WhatsApp en bas du face-cam)
 */
export const ContactVerre: React.FC<{
  readonly titre: string;
  readonly valeur: string;
  readonly duree: number;
  readonly style: Style;
  readonly y?: number;
}> = ({ titre, valeur, duree, style, y }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite, montee } = entreeSortie(frame, duree);
  const top = (y ?? 0.66) * height;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          opacity: opacite,
          transform: `translateY(${montee * 24 * u}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            padding: `${7 * u}px ${22 * u}px`,
            borderRadius: `${12 * u}px ${12 * u}px 0 0`,
            background: style.couleur,
            color: style.texteSurCouleur,
            fontFamily: police("Inter"),
            fontSize: 22 * u,
            fontWeight: 800,
          }}
        >
          {titre}
        </div>
        <div
          style={{
            padding: `${16 * u}px ${28 * u}px`,
            borderRadius: 18 * u,
            background: "rgba(255,255,255,0.92)",
            border: `2px solid ${style.couleur}`,
            boxShadow: OMBRE,
            display: "flex",
            alignItems: "center",
            gap: 14 * u,
            color: "#111113",
            fontFamily: police(style.sousTitres.police),
            fontSize: 34 * u,
            fontWeight: 900,
          }}
        >
          <Phone size={32 * u} color="#16A34A" strokeWidth={2.5} />
          <span>{valeur}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 5. EcranDemo (mode démonstration site/app : webcam du créateur en carré arrondi en haut
 * + capture/vidéo de l'écran en dessous sur fond sombre élégant, style Mr. Konaté)
 */
export const EcranDemo: React.FC<{
  readonly fichier: string;
  readonly legende?: string;
  readonly rushSrc: string;
  readonly rushStartFrame: number;
  readonly duree: number;
  readonly style: Style;
}> = ({ fichier, legende, rushSrc, rushStartFrame, duree, style }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = unite(width, height);
  const { opacite } = entreeSortie(frame, duree, 10);
  const isVideo = /\.(mp4|mov|webm)$/i.test(fichier);

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 35%, #111827 0%, #050811 100%)",
        opacity: opacite,
        alignItems: "center",
        paddingTop: 180 * u,
        gap: 34 * u,
      }}
    >
      {/* Webcam du créateur en carré arrondi centré */}
      <div
        style={{
          width: 310 * u,
          height: 310 * u,
          borderRadius: 42 * u,
          overflow: "hidden",
          border: `3px solid ${style.couleur}99`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
          flexShrink: 0,
        }}
      >
        <OffthreadVideo
          src={rushSrc}
          muted
          trimBefore={Math.max(0, rushStartFrame)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 32%" }}
        />
      </div>

      {/* Capture / Vidéo de l'application ou du site */}
      <div
        style={{
          width: width * 0.92,
          height: height * 0.34,
          borderRadius: 22 * u,
          overflow: "hidden",
          background: "#0B0F19",
          border: "2px solid rgba(255,255,255,0.18)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.72)",
          position: "relative",
        }}
      >
        {isVideo ? (
          <OffthreadVideo src={staticFile(fichier)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Img src={staticFile(fichier)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        {legende ? (
          <div
            style={{
              position: "absolute",
              left: 16 * u,
              bottom: 14 * u,
              padding: `${6 * u}px ${14 * u}px`,
              borderRadius: 8 * u,
              background: "rgba(9,9,11,0.82)",
              color: "#FFFFFF",
              fontFamily: police("Inter"),
              fontSize: 20 * u,
              fontWeight: 700,
            }}
          >
            {legende}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
