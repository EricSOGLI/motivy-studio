import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  CinemaCaptions,
  CinemaGradeOverlay,
  COLORS,
  CutFlash,
  OCEAN_FRAMES,
} from "./OceanPrimitives";
import {
  Scene1SpaceHook,
  Scene2OceanAbyss,
  Scene3WorldCableMap,
  Scene4FiberCore,
  Scene5AnchorStrike,
  Scene6MontageFinale,
} from "./OceanScenes";

const Sfx: React.FC<{ readonly file: string; readonly from: number; readonly vol?: number }> = ({
  file,
  from,
  vol = 0.34,
}) => (
  <Sequence from={from} durationInFrames={120}>
    <Audio src={staticFile(file)} volume={vol} />
  </Sequence>
);

// Synced cinema SFX cues (60fps frame indices)
const SFX_LIST: Array<{ file: string; from: number; vol: number }> = [
  { file: "sfx/riser-cinema.wav", from: 112, vol: 0.32 },
  { file: "sfx/whoosh-film.wav", from: 158, vol: 0.42 },
  { file: "sfx/cinema-braam.wav", from: 170, vol: 0.38 }, // "FAUX." slam + ocean plunge!
  { file: "sfx/whoosh-film.wav", from: 465, vol: 0.36 }, // Zoom-through into 3D map
  { file: "sfx-osint/node-ping.wav", from: 505, vol: 0.24 },
  { file: "sfx-osint/node-ping.wav", from: 525, vol: 0.22 },
  { file: "sfx-osint/node-ping.wav", from: 545, vol: 0.22 },
  { file: "sfx/whoosh-film.wav", from: 816, vol: 0.38 }, // Zoom into fiber core
  { file: "sfx-osint/scanner-hum.wav", from: 840, vol: 0.22 },
  { file: "sfx/whoosh-film.wav", from: 1018, vol: 0.42 }, // Whip-pan into cargo ship
  { file: "sfx-osint/power-cut.wav", from: 1182, vol: 0.44 }, // ANCHOR STRIKE!
  { file: "sfx/cinema-braam.wav", from: 1186, vol: 0.4 },
  { file: "sfx/camera-shutter.wav", from: 1330, vol: 0.3 }, // Rapid match-cut 1
  { file: "sfx/camera-shutter.wav", from: 1356, vol: 0.3 }, // Rapid match-cut 2
  { file: "sfx/camera-shutter.wav", from: 1382, vol: 0.3 }, // Rapid match-cut 3
  { file: "sfx/whoosh-film.wav", from: 1404, vol: 0.36 }, // Resolve into ocean finale
  { file: "sfx/cinema-braam.wav", from: 1412, vol: 0.32 },
];

export const MotionOcean30Video: React.FC = () => {
  const frame = useCurrentFrame();

  // Cinematic OSINT/thriller bed softly ducked under voiceover, rising slightly on finale
  const bedBase = frame >= 1405 ? 0.24 : 0.16;
  const bedVol =
    bedBase *
    interpolate(frame, [0, 40, OCEAN_FRAMES - 90, OCEAN_FRAMES], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* Crisp French Voiceover (25.6s) */}
      <Audio src={staticFile("voiceover-ocean30.mp3")} volume={1.0} />

      {/* Deep Cinematic Score */}
      <Audio src={staticFile("osint-score.wav")} loop volume={bedVol} />

      {/* Synced Pro Foley & Impact SFX */}
      {SFX_LIST.map((s, i) => (
        <Sfx key={i} file={s.file} from={s.from} vol={s.vol} />
      ))}

      {/* Overlapping Sequences so Whip-Pans & Zoom-Throughs bridge with ZERO black gap */}
      <Sequence from={0} durationInFrames={184} name="S1-SpaceHook">
        <Scene1SpaceHook />
      </Sequence>
      <Sequence from={169} durationInFrames={317} name="S2-OceanAbyss">
        <Scene2OceanAbyss />
      </Sequence>
      <Sequence from={477} durationInFrames={360} name="S3-3DCableMap">
        <Scene3WorldCableMap />
      </Sequence>
      <Sequence from={828} durationInFrames={207} name="S4-FiberCore">
        <Scene4FiberCore />
      </Sequence>
      <Sequence from={1030} durationInFrames={299} name="S5-AnchorStrike">
        <Scene5AnchorStrike />
      </Sequence>
      <Sequence from={1329} durationInFrames={351} name="S6-MontageFinale">
        <Scene6MontageFinale />
      </Sequence>

      {/* Anamorphic Light-Leak Cut Flashes */}
      <CutFlash at={170} color={COLORS.electric} peak={0.55} dur={16} />
      <CutFlash at={477} color={COLORS.electric} peak={0.65} dur={18} />
      <CutFlash at={828} color="#FFFFFF" peak={0.72} dur={18} />
      <CutFlash at={1184} color={COLORS.red} peak={0.78} dur={20} />
      <CutFlash at={1355} color="#FFFFFF" peak={0.45} dur={10} />
      <CutFlash at={1381} color="#FFFFFF" peak={0.45} dur={10} />
      <CutFlash at={1407} color={COLORS.electric} peak={0.6} dur={22} />

      {/* Film Grain, Vignette & Seamless Box-Free Cinema Captions */}
      <CinemaGradeOverlay />
      <CinemaCaptions />
    </AbsoluteFill>
  );
};
