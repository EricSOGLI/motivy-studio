import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile } from "remotion";
import { LightLeakFlash } from "../components/CinemaOverlays";
import { CleanCinemaCaptions, OsintGlobalHud } from "../osint/OsintPrimitives";
import { FPS_60, SCENES, sec60, TOTAL_FRAMES_60 } from "../timelineData";
import { WideScene1Hook, WideScene2Gabon, WideScene3Obsidian } from "./WideActOne";
import { WideScene4ScannerCompare, WideScene5PortfolioLive, WideScene6PillarsScanner } from "./WideActTwo";
import { WideScene7WireframeQuote, WideScene8PortfolioAuthority, WideScene9Cta } from "./WideActThree";

type OsintSfx = {
  at: number;
  src: string;
  volume: number;
};

const OSINT_SFX: OsintSfx[] = [
  { at: 0.04, src: "sfx/whoosh-film.wav", volume: 0.36 },
  { at: 1.72, src: "sfx/tv-glitch.wav", volume: 0.42 },
  { at: 1.82, src: "sfx-osint/laser-strike.wav", volume: 0.45 },
  { at: 4.55, src: "sfx/whoosh-film.wav", volume: 0.42 },
  { at: 4.95, src: "sfx-osint/laser-strike.wav", volume: 0.5 },
  { at: 6.9, src: "sfx/tv-glitch.wav", volume: 0.44 },
  { at: 7.9, src: "sfx/camera-shutter.wav", volume: 0.4 },
  { at: 8.3, src: "sfx-osint/pencil-draw.wav", volume: 0.45 },
  { at: 8.72, src: "sons/tap.wav", volume: 0.3 },
  { at: 9.35, src: "sons/tap.wav", volume: 0.3 },
  { at: 10.05, src: "sons/tap.wav", volume: 0.3 },
  { at: 10.85, src: "sons/tap.wav", volume: 0.3 },
  { at: 12.5, src: "sfx/whoosh-film.wav", volume: 0.4 },
  { at: 13.9, src: "sfx-osint/node-ping.wav", volume: 0.32 },
  { at: 15.1, src: "sfx-osint/node-ping.wav", volume: 0.3 },
  { at: 16.3, src: "sfx-osint/node-ping.wav", volume: 0.32 },
  { at: 19.15, src: "sfx-osint/power-cut.wav", volume: 0.54 },
  { at: 21.75, src: "sfx/whoosh-film.wav", volume: 0.42 },
  { at: 24.95, src: "sfx-osint/scanner-hum.wav", volume: 0.4 },
  { at: 28.5, src: "sfx-osint/pencil-draw.wav", volume: 0.44 },
  { at: 32.0, src: "sfx/cinema-braam.wav", volume: 0.42 },
  { at: 33.3, src: "sons/swipe.wav", volume: 0.32 },
  { at: 34.3, src: "sfx-osint/pencil-draw.wav", volume: 0.42 },
  { at: 35.6, src: "sons/ding.wav", volume: 0.28 },
  { at: 37.9, src: "sfx-osint/scanner-hum.wav", volume: 0.36 },
  { at: 37.98, src: "sons/click.wav", volume: 0.34 },
  { at: 39.48, src: "sons/click.wav", volume: 0.34 },
  { at: 40.66, src: "sons/click.wav", volume: 0.34 },
  { at: 41.74, src: "sons/click.wav", volume: 0.34 },
  { at: 43.06, src: "sons/ding.wav", volume: 0.32 },
  { at: 44.35, src: "sfx/cinema-braam.wav", volume: 0.46 },
  { at: 45.55, src: "sfx-osint/pencil-draw.wav", volume: 0.44 },
  { at: 47.65, src: "sfx/whoosh-film.wav", volume: 0.42 },
  { at: 48.0, src: "sfx-osint/terminal-keys.wav", volume: 0.38 },
  { at: 50.8, src: "sfx-osint/pencil-draw.wav", volume: 0.4 },
  { at: 53.4, src: "sons/ding.wav", volume: 0.28 },
  { at: 59.35, src: "sfx/cinema-braam.wav", volume: 0.4 },
  { at: 60.0, src: "sfx-osint/terminal-keys.wav", volume: 0.34 },
  { at: 61.15, src: "sons/pop.wav", volume: 0.34 },
];

export const MotionOsint16x9Video: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0C0E" }}>
      <Audio src={staticFile("voiceover.mp3")} volume={1.0} />

      <Audio
        src={staticFile("osint-score.wav")}
        volume={(f) =>
          0.22 *
          interpolate(f, [0, FPS_60, TOTAL_FRAMES_60 - 1.8 * FPS_60, TOTAL_FRAMES_60], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {OSINT_SFX.map((cue, idx) => (
        <Sequence key={idx} from={sec60(cue.at)} layout="none" name={`wide-sfx-${idx}`}>
          <Audio src={staticFile(cue.src)} volume={cue.volume} />
        </Sequence>
      ))}

      <Sequence from={sec60(SCENES.s1Hook.start)} durationInFrames={sec60(SCENES.s1Hook.end - SCENES.s1Hook.start)} name="01-WideHook">
        <WideScene1Hook />
      </Sequence>

      <Sequence from={sec60(SCENES.s2Gabon.start)} durationInFrames={sec60(SCENES.s2Gabon.end - SCENES.s2Gabon.start)} name="02-WideGabon">
        <WideScene2Gabon />
      </Sequence>

      <Sequence from={sec60(SCENES.s3Imagine.start)} durationInFrames={sec60(SCENES.s3Imagine.end - SCENES.s3Imagine.start)} name="03-WideObsidian">
        <WideScene3Obsidian />
      </Sequence>

      <Sequence from={sec60(SCENES.s4Rented.start)} durationInFrames={sec60(SCENES.s4Rented.end - SCENES.s4Rented.start)} name="04-WideScanner">
        <WideScene4ScannerCompare />
      </Sequence>

      <Sequence from={sec60(SCENES.s5Shift.start)} durationInFrames={sec60(SCENES.s5Shift.end - SCENES.s5Shift.start)} name="05-WidePortfolioLive">
        <WideScene5PortfolioLive />
      </Sequence>

      <Sequence from={sec60(SCENES.s6Pillars.start)} durationInFrames={sec60(SCENES.s6Pillars.end - SCENES.s6Pillars.start)} name="06-WidePillars">
        <WideScene6PillarsScanner />
      </Sequence>

      <Sequence from={sec60(SCENES.s7Quote.start)} durationInFrames={sec60(SCENES.s7Quote.end - SCENES.s7Quote.start)} name="07-WideQuote">
        <WideScene7WireframeQuote />
      </Sequence>

      <Sequence from={sec60(SCENES.s8Authority.start)} durationInFrames={sec60(SCENES.s8Authority.end - SCENES.s8Authority.start)} name="08-WideAuthority">
        <WideScene8PortfolioAuthority />
      </Sequence>

      <Sequence from={sec60(SCENES.s9Cta.start)} durationInFrames={sec60(SCENES.s9Cta.end - SCENES.s9Cta.start)} name="09-WideCTA">
        <WideScene9Cta />
      </Sequence>

      <LightLeakFlash />
      <OsintGlobalHud />
      <CleanCinemaCaptions />
    </AbsoluteFill>
  );
};
