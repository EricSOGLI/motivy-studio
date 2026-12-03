import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile } from "remotion";
import { LightLeakFlash } from "../components/CinemaOverlays";
import { FPS, SCENES, sec, TOTAL_FRAMES } from "../timelineData";
import { OsintScene1Hook, OsintScene2Gabon, OsintScene3Obsidian } from "./OsintActOne";
import { OsintScene4ScannerCompare, OsintScene5PortfolioLive, OsintScene6PillarsScanner } from "./OsintActTwo";
import { OsintScene7WireframeQuote, OsintScene8PortfolioAuthority, OsintScene9Cta } from "./OsintActThree";
import { CleanCinemaCaptions, OsintGlobalHud } from "./OsintPrimitives";

type OsintSfx = {
  at: number;
  src: string;
  volume: number;
};

const OSINT_SFX: OsintSfx[] = [
  // Scene 1: Hook
  { at: 0.04, src: "sfx/whoosh-film.wav", volume: 0.36 },
  { at: 1.72, src: "sfx/tv-glitch.wav", volume: 0.42 },
  { at: 1.82, src: "sfx-osint/laser-strike.wav", volume: 0.45 },
  // Scene 2: Gabon Orbital + Press + 4 Shutdowns
  { at: 4.55, src: "sfx/whoosh-film.wav", volume: 0.42 },
  { at: 4.95, src: "sfx-osint/laser-strike.wav", volume: 0.5 },
  { at: 6.9, src: "sfx/tv-glitch.wav", volume: 0.44 },
  { at: 7.9, src: "sfx/camera-shutter.wav", volume: 0.4 },
  { at: 8.3, src: "sfx-osint/pencil-draw.wav", volume: 0.45 },
  { at: 8.72, src: "sons/tap.wav", volume: 0.3 },
  { at: 9.35, src: "sons/tap.wav", volume: 0.3 },
  { at: 10.05, src: "sons/tap.wav", volume: 0.3 },
  { at: 10.85, src: "sons/tap.wav", volume: 0.3 },
  // Scene 3: Imagine -> Obsidian Nodes -> Blackout Silence
  { at: 12.5, src: "sfx/whoosh-film.wav", volume: 0.4 },
  { at: 13.9, src: "sfx-osint/node-ping.wav", volume: 0.32 },
  { at: 15.1, src: "sfx-osint/node-ping.wav", volume: 0.3 },
  { at: 16.3, src: "sfx-osint/node-ping.wav", volume: 0.32 },
  { at: 19.15, src: "sfx-osint/power-cut.wav", volume: 0.54 },
  // Scene 4: 3D Scanner Compare
  { at: 21.75, src: "sfx/whoosh-film.wav", volume: 0.42 },
  { at: 24.95, src: "sfx-osint/scanner-hum.wav", volume: 0.4 },
  { at: 28.5, src: "sfx-osint/pencil-draw.wav", volume: 0.44 },
  // Scene 5: Live Portfolio Showcase
  { at: 32.0, src: "sfx/cinema-braam.wav", volume: 0.42 },
  { at: 33.3, src: "sons/swipe.wav", volume: 0.32 },
  { at: 34.3, src: "sfx-osint/pencil-draw.wav", volume: 0.42 },
  { at: 35.6, src: "sons/ding.wav", volume: 0.28 },
  // Scene 6: 5 Pillars Scanner
  { at: 37.9, src: "sfx-osint/scanner-hum.wav", volume: 0.36 },
  { at: 37.98, src: "sons/click.wav", volume: 0.34 },
  { at: 39.48, src: "sons/click.wav", volume: 0.34 },
  { at: 40.66, src: "sons/click.wav", volume: 0.34 },
  { at: 41.74, src: "sons/click.wav", volume: 0.34 },
  { at: 43.06, src: "sons/ding.wav", volume: 0.32 },
  // Scene 7: Wireframe Quote
  { at: 44.35, src: "sfx/cinema-braam.wav", volume: 0.46 },
  { at: 45.55, src: "sfx-osint/pencil-draw.wav", volume: 0.44 },
  // Scene 8: Portfolio Authority + Terminal
  { at: 47.65, src: "sfx/whoosh-film.wav", volume: 0.42 },
  { at: 48.0, src: "sfx-osint/terminal-keys.wav", volume: 0.38 },
  { at: 50.8, src: "sfx-osint/pencil-draw.wav", volume: 0.4 },
  { at: 53.4, src: "sons/ding.wav", volume: 0.28 },
  // Scene 9: CTA BESOIN
  { at: 59.35, src: "sfx/cinema-braam.wav", volume: 0.4 },
  { at: 60.0, src: "sfx-osint/terminal-keys.wav", volume: 0.34 },
  { at: 61.15, src: "sons/pop.wav", volume: 0.34 },
];

export const MotionOsintVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0C0E" }}>
      {/* Voix-off principale */}
      <Audio src={staticFile("voiceover.mp3")} volume={1.0} />

      {/* Bande-son OSINT mystère -> bascule studio (inclut vrai silence à 19.12-19.65s) */}
      <Audio
        src={staticFile("osint-score.wav")}
        volume={(f) =>
          0.22 *
          interpolate(f, [0, FPS, TOTAL_FRAMES - 1.8 * FPS, TOTAL_FRAMES], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Bruitages OSINT + cinéma */}
      {OSINT_SFX.map((cue, idx) => (
        <Sequence key={idx} from={sec(cue.at)} layout="none" name={`osint-sfx-${idx}`}>
          <Audio src={staticFile(cue.src)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* 9 Scènes OSINT Studio */}
      <Sequence from={sec(SCENES.s1Hook.start)} durationInFrames={sec(SCENES.s1Hook.end - SCENES.s1Hook.start)} name="01-OsintHook">
        <OsintScene1Hook />
      </Sequence>

      <Sequence from={sec(SCENES.s2Gabon.start)} durationInFrames={sec(SCENES.s2Gabon.end - SCENES.s2Gabon.start)} name="02-OsintGabon">
        <OsintScene2Gabon />
      </Sequence>

      <Sequence from={sec(SCENES.s3Imagine.start)} durationInFrames={sec(SCENES.s3Imagine.end - SCENES.s3Imagine.start)} name="03-OsintObsidian">
        <OsintScene3Obsidian />
      </Sequence>

      <Sequence from={sec(SCENES.s4Rented.start)} durationInFrames={sec(SCENES.s4Rented.end - SCENES.s4Rented.start)} name="04-OsintScanner">
        <OsintScene4ScannerCompare />
      </Sequence>

      <Sequence from={sec(SCENES.s5Shift.start)} durationInFrames={sec(SCENES.s5Shift.end - SCENES.s5Shift.start)} name="05-OsintPortfolioLive">
        <OsintScene5PortfolioLive />
      </Sequence>

      <Sequence from={sec(SCENES.s6Pillars.start)} durationInFrames={sec(SCENES.s6Pillars.end - SCENES.s6Pillars.start)} name="06-OsintPillars">
        <OsintScene6PillarsScanner />
      </Sequence>

      <Sequence from={sec(SCENES.s7Quote.start)} durationInFrames={sec(SCENES.s7Quote.end - SCENES.s7Quote.start)} name="07-OsintWireframeQuote">
        <OsintScene7WireframeQuote />
      </Sequence>

      <Sequence from={sec(SCENES.s8Authority.start)} durationInFrames={sec(SCENES.s8Authority.end - SCENES.s8Authority.start)} name="08-OsintAuthority">
        <OsintScene8PortfolioAuthority />
      </Sequence>

      <Sequence from={sec(SCENES.s9Cta.start)} durationInFrames={sec(SCENES.s9Cta.end - SCENES.s9Cta.start)} name="09-OsintCTA">
        <OsintScene9Cta />
      </Sequence>

      {/* Subtle Light Leaks & Global Telemetry + Micro Grain */}
      <LightLeakFlash />
      <OsintGlobalHud />

      {/* Sous-titres flotteurs ultra-propres sans boîte */}
      <CleanCinemaCaptions />
    </AbsoluteFill>
  );
};
