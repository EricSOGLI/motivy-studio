import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile } from "remotion";
import { Background } from "./components/Background";
import { Captions } from "./components/Captions";
import { Scene1Hook, Scene2Gabon, Scene3Imagine } from "./scenes/ActOneRisk";
import { Scene4Rented, Scene5Shift, Scene6Pillars } from "./scenes/ActTwoShift";
import { Scene7Quote, Scene8Authority, Scene9Cta } from "./scenes/ActThreeAuthority";
import { FPS, SCENES, sec, TOTAL_FRAMES } from "./timelineData";

type SfxCue = {
  at: number; // seconds
  file: string;
  volume: number;
};

// Choreographed sound effects synced to every major visual beat
const SFX_CUES: SfxCue[] = [
  // Scene 1: Hook
  { at: 0.05, file: "pop.wav", volume: 0.36 },
  { at: 1.78, file: "impact.wav", volume: 0.52 },
  // Scene 2: Gabon Shutdown
  { at: 4.55, file: "woosh.wav", volume: 0.42 },
  { at: 6.9, file: "impact.wav", volume: 0.46 },
  { at: 8.7, file: "tap.wav", volume: 0.34 },
  { at: 9.35, file: "tap.wav", volume: 0.34 },
  { at: 10.0, file: "tap.wav", volume: 0.34 },
  { at: 10.8, file: "tap.wav", volume: 0.34 },
  // Scene 3: Imagine & Crash
  { at: 12.5, file: "riser.wav", volume: 0.35 },
  { at: 13.65, file: "pop.wav", volume: 0.34 },
  { at: 16.15, file: "tap.wav", volume: 0.32 },
  { at: 17.25, file: "tap.wav", volume: 0.32 },
  { at: 19.15, file: "impact.wav", volume: 0.56 },
  // Scene 4: Rented Land
  { at: 21.75, file: "woosh.wav", volume: 0.42 },
  { at: 25.15, file: "swipe.wav", volume: 0.34 },
  { at: 26.3, file: "swipe.wav", volume: 0.34 },
  { at: 27.4, file: "swipe.wav", volume: 0.34 },
  { at: 28.5, file: "impact.wav", volume: 0.48 },
  // Scene 5: The Emerald Shift
  { at: 31.6, file: "riser.wav", volume: 0.42 },
  { at: 32.0, file: "woosh.wav", volume: 0.48 },
  { at: 32.95, file: "pop.wav", volume: 0.36 },
  { at: 33.75, file: "swipe.wav", volume: 0.34 },
  { at: 35.65, file: "ding.wav", volume: 0.28 },
  // Scene 6: 5 Pillars Checklist
  { at: 37.98, file: "click.wav", volume: 0.36 },
  { at: 39.48, file: "click.wav", volume: 0.36 },
  { at: 40.66, file: "click.wav", volume: 0.36 },
  { at: 41.74, file: "click.wav", volume: 0.36 },
  { at: 43.06, file: "ding.wav", volume: 0.34 },
  // Scene 7: Manifesto Quote
  { at: 44.35, file: "impact.wav", volume: 0.5 },
  // Scene 8: Authority
  { at: 47.65, file: "woosh.wav", volume: 0.42 },
  { at: 50.15, file: "tap.wav", volume: 0.32 },
  { at: 51.1, file: "tap.wav", volume: 0.32 },
  { at: 53.45, file: "ding.wav", volume: 0.28 },
  // Scene 9: CTA BESOIN
  { at: 59.35, file: "impact.wav", volume: 0.48 },
  { at: 59.5, file: "ding.wav", volume: 0.32 },
  { at: 61.1, file: "pop.wav", volume: 0.36 },
];

export const MotionVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#06080F" }}>
      {/* Dynamic Animated Background */}
      <Background />

      {/* Main Voiceover Audio */}
      <Audio src={staticFile("voiceover.mp3")} volume={1.0} />

      {/* Subtle Synthesized Ambient Music Bed */}
      <Audio
        src={staticFile("ambient-bed.wav")}
        volume={(f) =>
          0.16 *
          interpolate(f, [0, FPS, TOTAL_FRAMES - 1.5 * FPS, TOTAL_FRAMES], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Synchronized Sound Effects */}
      {SFX_CUES.map((sfx, i) => (
        <Sequence key={i} from={sec(sfx.at)} layout="none" name={`sfx-${sfx.file}`}>
          <Audio src={staticFile(`sons/${sfx.file}`)} volume={sfx.volume} />
        </Sequence>
      ))}

      {/* 9 Choreographed Motion Design Scenes */}
      <Sequence from={sec(SCENES.s1Hook.start)} durationInFrames={sec(SCENES.s1Hook.end - SCENES.s1Hook.start)} name="01-Hook">
        <Scene1Hook />
      </Sequence>

      <Sequence from={sec(SCENES.s2Gabon.start)} durationInFrames={sec(SCENES.s2Gabon.end - SCENES.s2Gabon.start)} name="02-Gabon-2026">
        <Scene2Gabon />
      </Sequence>

      <Sequence from={sec(SCENES.s3Imagine.start)} durationInFrames={sec(SCENES.s3Imagine.end - SCENES.s3Imagine.start)} name="03-Imagine">
        <Scene3Imagine />
      </Sequence>

      <Sequence from={sec(SCENES.s4Rented.start)} durationInFrames={sec(SCENES.s4Rented.end - SCENES.s4Rented.start)} name="04-Rented">
        <Scene4Rented />
      </Sequence>

      <Sequence from={sec(SCENES.s5Shift.start)} durationInFrames={sec(SCENES.s5Shift.end - SCENES.s5Shift.start)} name="05-Shift">
        <Scene5Shift />
      </Sequence>

      <Sequence from={sec(SCENES.s6Pillars.start)} durationInFrames={sec(SCENES.s6Pillars.end - SCENES.s6Pillars.start)} name="06-Pillars">
        <Scene6Pillars />
      </Sequence>

      <Sequence from={sec(SCENES.s7Quote.start)} durationInFrames={sec(SCENES.s7Quote.end - SCENES.s7Quote.start)} name="07-Quote">
        <Scene7Quote />
      </Sequence>

      <Sequence from={sec(SCENES.s8Authority.start)} durationInFrames={sec(SCENES.s8Authority.end - SCENES.s8Authority.start)} name="08-Authority">
        <Scene8Authority />
      </Sequence>

      <Sequence from={sec(SCENES.s9Cta.start)} durationInFrames={sec(SCENES.s9Cta.end - SCENES.s9Cta.start)} name="09-CTA">
        <Scene9Cta />
      </Sequence>

      {/* Bottom Synchronized Kinetic Captions */}
      <Captions />
    </AbsoluteFill>
  );
};
