import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile } from "remotion";
import { Captions } from "../components/Captions";
import { FilmGrainOverlay, LightLeakFlash } from "../components/CinemaOverlays";
import { FPS, SCENES, sec, TOTAL_FRAMES } from "../timelineData";
import { DocScene1Hook, DocScene2GabonNews, DocScene3Imagine } from "./DocActOne";
import { DocScene4EvidenceBoard, DocScene5Ecosystem, DocScene6Pillars } from "./DocActTwo";
import { DocScene7Manifesto, DocScene8DirectorProfile, DocScene9Cta } from "./DocActThree";

type DocSfxCue = {
  at: number;
  src: string;
  volume: number;
};

// Chorégraphie complète des bruitages documentaires + UI organiques
const DOC_SFX: DocSfxCue[] = [
  // Scene 1: Hook
  { at: 0.04, src: "sfx/radio-tune.wav", volume: 0.34 },
  { at: 1.72, src: "sfx/tv-glitch.wav", volume: 0.44 },
  { at: 1.9, src: "sfx/paper-rip.wav", volume: 0.46 },
  // Scene 2: Gabon Breaking News
  { at: 4.55, src: "sfx/whoosh-film.wav", volume: 0.46 },
  { at: 4.75, src: "sfx/teletype.wav", volume: 0.32 },
  { at: 5.95, src: "sfx/camera-shutter.wav", volume: 0.42 },
  { at: 6.88, src: "sfx/tv-glitch.wav", volume: 0.48 },
  { at: 6.9, src: "sfx/highlighter.wav", volume: 0.42 },
  { at: 8.65, src: "sfx/camera-shutter.wav", volume: 0.4 },
  { at: 9.2, src: "sfx/camera-shutter.wav", volume: 0.38 },
  { at: 9.5, src: "sfx/highlighter.wav", volume: 0.38 },
  // Scene 3: Imagine & Crash
  { at: 12.5, src: "sfx/whoosh-film.wav", volume: 0.42 },
  { at: 13.6, src: "sons/pop.wav", volume: 0.3 },
  { at: 16.15, src: "sons/tap.wav", volume: 0.28 },
  { at: 17.25, src: "sons/tap.wav", volume: 0.28 },
  { at: 19.15, src: "sfx/power-down.wav", volume: 0.54 },
  // Scene 4: Evidence Board
  { at: 21.75, src: "sfx/whoosh-film.wav", volume: 0.44 },
  { at: 25.12, src: "sfx/camera-shutter.wav", volume: 0.38 },
  { at: 26.3, src: "sfx/camera-shutter.wav", volume: 0.38 },
  { at: 27.4, src: "sfx/camera-shutter.wav", volume: 0.38 },
  { at: 28.5, src: "sfx/paper-rip.wav", volume: 0.48 },
  // Scene 5: Emerald Shift
  { at: 30.3, src: "sfx/riser-cinema.wav", volume: 0.42 },
  { at: 32.0, src: "sfx/cinema-braam.wav", volume: 0.44 },
  { at: 32.9, src: "sons/pop.wav", volume: 0.34 },
  { at: 33.75, src: "sons/swipe.wav", volume: 0.32 },
  { at: 35.6, src: "sons/ding.wav", volume: 0.3 },
  // Scene 6: 5 Pillars
  { at: 37.98, src: "sons/click.wav", volume: 0.36 },
  { at: 39.48, src: "sons/click.wav", volume: 0.36 },
  { at: 40.66, src: "sons/click.wav", volume: 0.36 },
  { at: 41.74, src: "sons/click.wav", volume: 0.36 },
  { at: 43.06, src: "sons/ding.wav", volume: 0.34 },
  // Scene 7: Manifesto
  { at: 44.35, src: "sfx/cinema-braam.wav", volume: 0.48 },
  { at: 45.6, src: "sfx/highlighter.wav", volume: 0.42 },
  // Scene 8: Authority
  { at: 47.65, src: "sfx/whoosh-film.wav", volume: 0.44 },
  { at: 50.15, src: "sons/tap.wav", volume: 0.3 },
  { at: 51.1, src: "sons/tap.wav", volume: 0.3 },
  { at: 53.45, src: "sons/ding.wav", volume: 0.28 },
  // Scene 9: CTA BESOIN
  { at: 59.35, src: "sfx/cinema-braam.wav", volume: 0.42 },
  { at: 59.5, src: "sons/ding.wav", volume: 0.3 },
  { at: 61.15, src: "sons/pop.wav", volume: 0.36 },
];

export const MotionDocVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#04060B" }}>
      {/* Voix-off principale (ElevenLabs) */}
      <Audio src={staticFile("voiceover.mp3")} volume={1.0} />

      {/* Bande-son documentaire multi-couches */}
      <Audio
        src={staticFile("doc-score.wav")}
        volume={(f) =>
          0.22 *
          interpolate(f, [0, FPS, TOTAL_FRAMES - 1.8 * FPS, TOTAL_FRAMES], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Bruitages documentaires & organiques */}
      {DOC_SFX.map((cue, idx) => (
        <Sequence key={idx} from={sec(cue.at)} layout="none" name={`doc-sfx-${idx}`}>
          <Audio src={staticFile(cue.src)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* 9 Scènes Documentaires */}
      <Sequence from={sec(SCENES.s1Hook.start)} durationInFrames={sec(SCENES.s1Hook.end - SCENES.s1Hook.start)} name="01-DocHook">
        <DocScene1Hook />
      </Sequence>

      <Sequence from={sec(SCENES.s2Gabon.start)} durationInFrames={sec(SCENES.s2Gabon.end - SCENES.s2Gabon.start)} name="02-DocGabonNews">
        <DocScene2GabonNews />
      </Sequence>

      <Sequence from={sec(SCENES.s3Imagine.start)} durationInFrames={sec(SCENES.s3Imagine.end - SCENES.s3Imagine.start)} name="03-DocImagine">
        <DocScene3Imagine />
      </Sequence>

      <Sequence from={sec(SCENES.s4Rented.start)} durationInFrames={sec(SCENES.s4Rented.end - SCENES.s4Rented.start)} name="04-DocEvidence">
        <DocScene4EvidenceBoard />
      </Sequence>

      <Sequence from={sec(SCENES.s5Shift.start)} durationInFrames={sec(SCENES.s5Shift.end - SCENES.s5Shift.start)} name="05-DocEcosystem">
        <DocScene5Ecosystem />
      </Sequence>

      <Sequence from={sec(SCENES.s6Pillars.start)} durationInFrames={sec(SCENES.s6Pillars.end - SCENES.s6Pillars.start)} name="06-DocPillars">
        <DocScene6Pillars />
      </Sequence>

      <Sequence from={sec(SCENES.s7Quote.start)} durationInFrames={sec(SCENES.s7Quote.end - SCENES.s7Quote.start)} name="07-DocManifesto">
        <DocScene7Manifesto />
      </Sequence>

      <Sequence from={sec(SCENES.s8Authority.start)} durationInFrames={sec(SCENES.s8Authority.end - SCENES.s8Authority.start)} name="08-DocAuthority">
        <DocScene8DirectorProfile />
      </Sequence>

      <Sequence from={sec(SCENES.s9Cta.start)} durationInFrames={sec(SCENES.s9Cta.end - SCENES.s9Cta.start)} name="09-DocCTA">
        <DocScene9Cta />
      </Sequence>

      {/* Transitions brûlure pellicule & Grain 35mm + HUD */}
      <LightLeakFlash />
      <FilmGrainOverlay />

      {/* Sous-titres synchronisés */}
      <Captions />
    </AbsoluteFill>
  );
};
