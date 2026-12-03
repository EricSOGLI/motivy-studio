import { Audio } from "@remotion/media";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Article } from "./effets/Article";
import { Broll } from "./effets/Broll";
import { Carte } from "./effets/Carte";
import { CartePilules } from "./effets/CartePilules";
import { Chiffre, DUREE_COMPTE } from "./effets/Chiffre";
import { Comparaison } from "./effets/Comparaison";
import { DrapeauBadge } from "./effets/Drapeaux";
import { BalayageOr, DuoCartes } from "./effets/DuoCartes";
import { FlashTexte } from "./effets/FlashTexte";
import { Graphique } from "./effets/Graphique";
import { Icone } from "./effets/Icone";
import { ImageCarte, Logo } from "./effets/Image";
import { BadgeVerre, ContactVerre, DatesVerre, EcranDemo, RechercheVerre } from "./effets/KonatePlus";
import { Liste } from "./effets/Liste";
import { filtreLook, Vignette } from "./effets/Look";
import { MurVisuels } from "./effets/MurVisuels";
import { Son } from "./effets/Son";
import { SousTitres } from "./effets/SousTitres";
import { Titre } from "./effets/Titre";
import {
  construireSegments,
  cycleDeZooms,
  dureeTotale,
  type Fenetre,
  motsEnSortie,
  type Segment,
  versSortie,
} from "./timeline";
import type { Effet, Montage as MontageProps } from "./types";

// La composition unique du moteur. Elle lit montage.json (passé en props) et
// monte la vidéo : coupes, zooms, look, graphiques, sous-titres, sons, musique.

const DUREES: Record<Effet["type"], number> = {
  titre: 2.5,
  chiffre: 2.6,
  icone: 1.5,
  liste: 4,
  image: 3,
  logo: 2.2,
  zoom: 2,
  article: 4,
  broll: 3.5,
  carte: 3,
  drapeau: 2.6,
  comparaison: 3.8,
  graphique: 3.8,
  flash: 3,
  mur: 3.5,
  pilules: 5,
  duo: 3.5,
  balayage: 0.7,
  badgeVerre: 2.8,
  recherche: 3.2,
  dates: 3.2,
  contact: 4,
  ecran: 6,
};

const SON_PAR_DEFAUT: Record<Effet["type"], string | null> = {
  titre: "impact",
  chiffre: "pop",
  icone: "pop",
  liste: "tap",
  image: "woosh",
  logo: "pop",
  zoom: null,
  article: "paper-rip",
  broll: "whoosh-film",
  carte: "node-ping",
  drapeau: "pop",
  comparaison: "swipe",
  graphique: "tap",
  flash: "whoosh-film",
  mur: "whoosh-film",
  pilules: "pop",
  duo: "swipe",
  balayage: "riser",
  badgeVerre: "pop",
  recherche: "teletype",
  dates: "tap",
  contact: "ding",
  ecran: "swipe",
};

const MOUVEMENT = 6; // images d'un zoom
const DOUX = Easing.inOut(Easing.cubic);

const niveauZoom = (fenetres: Fenetre[], f: number) => {
  let niveau = 0;
  for (const w of fenetres) {
    if (f < w.from || f >= w.to + MOUVEMENT) continue;
    let n = 1;
    if (f < w.from + MOUVEMENT) n = interpolate(f, [w.from, w.from + MOUVEMENT], [0, 1], { easing: DOUX });
    else if (f >= w.to) n = interpolate(f, [w.to, w.to + MOUVEMENT], [1, 0], { easing: DOUX });
    niveau = Math.max(niveau, n * w.force);
  }
  return niveau;
};

const PartieRush: React.FC<{
  readonly src: string;
  readonly seg: Segment;
  readonly echelle: number;
  readonly position: string;
}> = ({ src, seg, echelle, position }) => {
  const duree = seg.srcEnd - seg.srcStart;
  return (
    <AbsoluteFill style={{ transform: `scale(${echelle})`, transformOrigin: position }}>
      <OffthreadVideo
        src={src}
        trimBefore={seg.srcStart}
        trimAfter={seg.srcEnd}
        // Deux images de fondu du son à chaque coupe : pas de clic.
        volume={(f) => interpolate(f, [0, 2, duree - 2, duree], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: position }}
      />
    </AbsoluteFill>
  );
};

const Rush: React.FC<{
  readonly m: MontageProps;
  readonly segs: Segment[];
  readonly fenetres: Fenetre[];
}> = ({ m, segs, fenetres }) => {
  const frame = useCurrentFrame();
  const niveau = niveauZoom(fenetres, frame);
  const vitesse = Math.abs(niveau - niveauZoom(fenetres, frame - 1));
  const flou = Math.min(3, vitesse * 60);
  const position = `${m.cadrage.x}% ${m.cadrage.y}%`;
  const src = staticFile(m.rush);
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${1 + niveau})`,
        transformOrigin: `${m.cadrage.x}% 38%`,
        filter: flou > 0.2 ? `blur(${flou.toFixed(2)}px)` : undefined,
      }}
    >
      {segs.map((seg, i) => (
        <Sequence key={seg.outStart} from={seg.outStart} durationInFrames={seg.srcEnd - seg.srcStart} premountFor={30}>
          <PartieRush src={src} seg={seg} position={position} echelle={m.style.zooms === "coupes" && i % 2 === 1 ? 1.12 : 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Montage: React.FC<MontageProps> = (m) => {
  const { fps } = useVideoConfig();
  const segs = useMemo(() => construireSegments(m), [m]);
  const total = dureeTotale(segs);
  const mots = useMemo(() => motsEnSortie(segs, m.mots, fps), [segs, m.mots, fps]);
  const bruitages = m.style.sons === "bruitages" || m.style.sons === "bruitages+musique";
  const musique = m.musique && (m.style.sons === "musique" || m.style.sons === "bruitages+musique") ? m.musique : null;

  // Chaque effet, recalé en images de la vidéo montée.
  const places = useMemo(
    () =>
      m.effets.map((e) => {
        const from = versSortie(segs, e.debut, fps);
        let to = e.fin !== undefined ? versSortie(segs, e.fin, fps) : from + Math.round(DUREES[e.type] * fps);
        if (e.type === "liste") {
          const derniere = Math.max(...e.items.map((it) => versSortie(segs, it.coche, fps)));
          if (e.fin === undefined) to = derniere + Math.round(1.5 * fps);
        }
        if (e.type === "flash" && e.items.length > 0 && e.fin === undefined) {
          to = Math.max(...e.items.map((it) => versSortie(segs, it.fin, fps)));
        }
        if (e.type === "pilules" && e.pilules.length > 0 && e.fin === undefined) {
          to = Math.max(...e.pilules.map((p) => versSortie(segs, p.allume, fps))) + Math.round(1.4 * fps);
        }
        if (e.type === "chiffre") to = Math.max(to, from + DUREE_COMPTE + 20);
        return { e, from, duree: Math.max(10, Math.min(to, total) - from) };
      }),
    [m.effets, segs, fps, total],
  );

  const fenetres = useMemo(() => {
    const zoomsEffets: Fenetre[] = places
      .filter((p) => p.e.type === "zoom")
      .map((p) => ({ from: p.from, to: p.from + p.duree, force: (p.e as { force?: number }).force ?? 0.2 }));
    if (m.style.zooms !== "cycle") return zoomsEffets;
    const titres = places.filter((p) => p.e.type === "titre").map((p): [number, number] => [p.from, p.from + p.duree]);
    return [...cycleDeZooms(mots, fps, total, titres), ...zoomsEffets];
  }, [places, m.style.zooms, mots, fps, total]);

  if (!m.rush) {
    return <AbsoluteFill style={{ background: "#111", color: "#fff", fontSize: 50, alignItems: "center", justifyContent: "center" }}>Aucun montage chargé</AbsoluteFill>;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: filtreLook(m.style.look) }}>
        <Rush m={m} segs={segs} fenetres={fenetres} />
      </AbsoluteFill>
      <Vignette look={m.style.look} />

      {places.map(({ e, from, duree }, i) => {
        const son = e.son === undefined ? SON_PAR_DEFAUT[e.type] : e.son;
        return (
          <Sequence key={i} from={from} durationInFrames={duree} name={e.type}>
            {e.type === "titre" ? <Titre texte={e.texte} duree={duree} style={m.style} y={e.y} /> : null}
            {e.type === "chiffre" ? (
              <>
                <Chiffre {...e} duree={duree} style={m.style} />
                <Son nom={e.son === null ? null : "ding"} at={DUREE_COMPTE} actif={bruitages} />
              </>
            ) : null}
            {e.type === "icone" ? <Icone icone={e.icone} duree={duree} style={m.style} y={e.y} /> : null}
            {e.type === "liste" ? (
              <>
                <Liste
                  titre={e.titre}
                  y={e.y}
                  duree={duree}
                  style={m.style}
                  items={e.items.map((it) => ({ texte: it.texte, coche: versSortie(segs, it.coche, fps) - from }))}
                />
                {e.items.map((it, k) => (
                  <Son key={k} nom={e.son === null ? null : "click"} at={versSortie(segs, it.coche, fps) - from} actif={bruitages} />
                ))}
              </>
            ) : null}
            {e.type === "image" ? <ImageCarte fichier={e.fichier} duree={duree} style={m.style} y={e.y} hauteur={e.hauteur} /> : null}
            {e.type === "logo" ? (
              <>
                <Logo fichier={e.fichier} nom={e.nom} duree={duree} style={m.style} y={e.y} />
                <Son nom={e.son === null ? null : "swipe"} at={10} actif={bruitages} />
              </>
            ) : null}
            {e.type === "article" ? (
              <>
                <Article {...e} duree={duree} style={m.style} />
                {e.surligner ? <Son nom={e.son === null ? null : "highlighter"} at={14} actif={bruitages} /> : null}
              </>
            ) : null}
            {e.type === "broll" ? <Broll {...e} duree={duree} style={m.style} /> : null}
            {e.type === "carte" ? <Carte {...e} duree={duree} style={m.style} /> : null}
            {e.type === "drapeau" ? <DrapeauBadge {...e} duree={duree} style={m.style} /> : null}
            {e.type === "comparaison" ? <Comparaison {...e} duree={duree} style={m.style} /> : null}
            {e.type === "graphique" ? <Graphique titre={e.titre} uniteLabel={e.unite} mode={e.mode} points={e.points} duree={duree} style={m.style} y={e.y} /> : null}
            {e.type === "flash" ? (
              <FlashTexte
                couleurOr={e.couleurOr}
                style={m.style}
                items={e.items.map((it) => ({
                  texte: it.texte,
                  theme: it.theme,
                  debutF: Math.max(0, versSortie(segs, it.debut, fps) - from),
                  finF: Math.max(4, versSortie(segs, it.fin, fps) - from),
                }))}
              />
            ) : null}
            {e.type === "mur" ? <MurVisuels titre={e.titre} cartes={e.cartes} duree={duree} style={m.style} /> : null}
            {e.type === "pilules" ? (
              <>
                <CartePilules
                  titre={e.titre}
                  fichier={e.fichier}
                  legendeCarte={e.legendeCarte}
                  duree={duree}
                  style={m.style}
                  pilules={e.pilules.map((p) => ({
                    label: p.label,
                    allumeF: Math.max(0, versSortie(segs, p.allume, fps) - from),
                  }))}
                />
                {e.pilules.map((p, k) => (
                  <Son key={k} nom={e.son === null ? null : "click"} at={Math.max(0, versSortie(segs, p.allume, fps) - from)} actif={bruitages} />
                ))}
              </>
            ) : null}
            {e.type === "duo" ? <DuoCartes titre={e.titre} haut={e.haut} bas={e.bas} duree={duree} style={m.style} /> : null}
            {e.type === "balayage" ? <BalayageOr duree={duree} style={m.style} /> : null}
            {e.type === "badgeVerre" ? <BadgeVerre icone={e.icone} texte={e.texte} duree={duree} style={m.style} y={e.y} /> : null}
            {e.type === "recherche" ? <RechercheVerre texte={e.texte} duree={duree} style={m.style} y={e.y} /> : null}
            {e.type === "dates" ? (
              <DatesVerre
                debutDate={e.debutDate}
                finDate={e.finDate}
                connecteur={e.connecteur}
                sousTitre={e.sousTitre}
                duree={duree}
                style={m.style}
                y={e.y}
              />
            ) : null}
            {e.type === "contact" ? <ContactVerre titre={e.titre} valeur={e.valeur} duree={duree} style={m.style} y={e.y} /> : null}
            {e.type === "ecran" ? (
              <EcranDemo
                fichier={e.fichier}
                legende={e.legende}
                rushSrc={staticFile(m.rush)}
                rushStartFrame={Math.round(e.debut * fps)}
                duree={duree}
                style={m.style}
              />
            ) : null}
            <Son nom={son} actif={bruitages} />
          </Sequence>
        );
      })}

      <SousTitres mots={mots} style={m.style} />

      {musique ? (
        <Audio
          src={staticFile(musique.fichier)}
          loop
          volume={(f) =>
            musique.volume *
            interpolate(f, [0, fps, total - 1.5 * fps, total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};
