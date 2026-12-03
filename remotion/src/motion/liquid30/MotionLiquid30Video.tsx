import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LIQUID_FRAMES } from "./LiquidPrimitives";
import {
  Act1ThreeSeconds,
  Act2LiquidGlassMorph,
  Act3KpiCards,
  Act4TiltedCard30s,
  Act5FigmaPillFinale,
} from "./LiquidScenes";

const Sfx: React.FC<{ readonly file: string; readonly from: number; readonly vol?: number }> = ({
  file,
  from,
  vol = 0.24,
}) => (
  <Sequence from={from} durationInFrames={90}>
    <Audio src={staticFile(file)} volume={vol} />
  </Sequence>
);

// Restrained tactile Apple/Agency UI sound design locked to exact cursor clicks & morphs
const UI_SFX: Array<{ file: string; from: number; vol: number }> = [
  { file: "sons/tap.wav", from: 4, vol: 0.18 },
  { file: "sons/tap.wav", from: 60, vol: 0.18 },
  { file: "sons/tap.wav", from: 120, vol: 0.18 },
  { file: "sons/swipe.wav", from: 174, vol: 0.24 },
  { file: "sons/click.wav", from: 428, vol: 0.30 }, // Cursor clicks red close dot
  { file: "sons/woosh.wav", from: 545, vol: 0.26 }, // Transition into Liquid Glass
  { file: "sons/click.wav", from: 626, vol: 0.30 }, // Cursor clicks Liquid Glass pill
  { file: "sons/pop.wav", from: 642, vol: 0.24 },   // Pill morphs into 3D Glass Panel
  { file: "sons/click.wav", from: 798, vol: 0.30 }, // Cursor clicks Motion 60fps
  { file: "sons/woosh.wav", from: 912, vol: 0.28 }, // Icon zoom into KPI sunlit stage
  { file: "sons/ding.wav", from: 1068, vol: 0.22 }, // KPI curve reaches peak
  { file: "sons/swipe.wav", from: 1232, vol: 0.24 }, // Transition into 30 SEC. tilted card
  { file: "sons/pop.wav", from: 1310, vol: 0.24 },  // Orb 1 Capter
  { file: "sons/pop.wav", from: 1356, vol: 0.24 },  // Orb 2 Expliquer
  { file: "sons/pop.wav", from: 1422, vol: 0.26 },  // Orb 3 Convertir
  { file: "sons/swipe.wav", from: 1510, vol: 0.24 }, // Transition into Figma Finale
  { file: "sons/click.wav", from: 1625, vol: 0.24 }, // Pill: claire
  { file: "sons/click.wav", from: 1669, vol: 0.24 }, // Pill: fluide
  { file: "sons/ding.wav", from: 1695, vol: 0.28 },  // Pill: mémorable
];

export const MotionLiquid30Video: React.FC = () => {
  const frame = useCurrentFrame();

  // Warm soft ambient bed gently ducked under agency voiceover
  const bedVol =
    0.14 *
    interpolate(frame, [0, 45, LIQUID_FRAMES - 90, LIQUID_FRAMES], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: "#F4F1EC" }}>
      <Audio src={staticFile("voiceover-liquid30.mp3")} volume={1.0} />
      <Audio src={staticFile("ambient-bed.wav")} loop volume={bedVol} />

      {UI_SFX.map((s, i) => (
        <Sfx key={i} file={s.file} from={s.from} vol={s.vol} />
      ))}

      {/* Overlapping Sequences for silky agency flow */}
      <Sequence from={0} durationInFrames={567} name="Act1-ThreeSeconds">
        <Act1ThreeSeconds />
      </Sequence>
      <Sequence from={555} durationInFrames={384} name="Act2-LiquidGlass">
        <Act2LiquidGlassMorph />
      </Sequence>
      <Sequence from={932} durationInFrames={306} name="Act3-KpiCards">
        <Act3KpiCards />
      </Sequence>
      <Sequence from={1232} durationInFrames={288} name="Act4-TiltedCard30s">
        <Act4TiltedCard30s />
      </Sequence>
      <Sequence from={1515} durationInFrames={345} name="Act5-FigmaPillFinale">
        <Act5FigmaPillFinale />
      </Sequence>
    </AbsoluteFill>
  );
};
