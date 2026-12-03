import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  EDITORIAL_FRAMES,
  EditorialCaptions,
  EditorialProgressRail,
} from "./EditorialPrimitives";
import {
  ActFiveEditorialFinale,
  ActFourRwanda,
  ActOneEditorialHook,
  ActThreeEstonia,
  ActTwoSingapore,
} from "./EditorialScenes";

const SFX_CUES: Array<{ file: string; from: number; vol: number }> = [
  { file: "sfx/paper-rip.wav", from: 22, vol: 0.22 },
  { file: "sons/tap.wav", from: 80, vol: 0.2 },
  { file: "sons/click.wav", from: 136, vol: 0.18 },
  { file: "sons/click.wav", from: 152, vol: 0.18 },
  { file: "sons/click.wav", from: 168, vol: 0.18 },
  { file: "sfx/whoosh-film.wav", from: 294, vol: 0.24 },
  { file: "sfx-osint/node-ping.wav", from: 308, vol: 0.2 },
  { file: "sons/ding.wav", from: 590, vol: 0.22 },
  { file: "sfx/whoosh-film.wav", from: 762, vol: 0.24 },
  { file: "sons/ding.wav", from: 985, vol: 0.2 },
  { file: "sons/tap.wav", from: 1067, vol: 0.18 },
  { file: "sons/tap.wav", from: 1091, vol: 0.18 },
  { file: "sons/tap.wav", from: 1111, vol: 0.18 },
  { file: "sfx/whoosh-film.wav", from: 1207, vol: 0.24 },
  { file: "sfx-osint/node-ping.wav", from: 1372, vol: 0.2 },
  { file: "sons/pop.wav", from: 1478, vol: 0.2 },
  { file: "sfx/paper-rip.wav", from: 1570, vol: 0.2 },
  { file: "sfx/highlighter.wav", from: 1804, vol: 0.22 },
];

const Sfx: React.FC<{ readonly file: string; readonly from: number; readonly vol?: number }> = ({
  file,
  from,
  vol = 0.24,
}) => (
  <Sequence from={from} durationInFrames={60}>
    <Audio src={staticFile(file)} volume={vol} />
  </Sequence>
);

export const MotionEditorialVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Which acts are dark so captions & top progress bar adapt automatically
  const isDark = (frame >= 300 && frame < 767) || (frame >= 1212 && frame < 1572);

  // Subtle ducked documentary musical score
  const scoreVolume =
    0.13 *
    interpolate(frame, [0, 35, EDITORIAL_FRAMES - 70, EDITORIAL_FRAMES], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: "#F4F1EA" }}>
      {/* Main Voiceover (fr-FR-HenriNeural) */}
      <Audio src={staticFile("voiceover-editorial.mp3")} volume={1.0} />

      {/* Subtle Documentary Score */}
      <Audio src={staticFile("doc-score.wav")} loop volume={scoreVolume} />

      {/* Restrained Cinema Foley SFX locked to exact beats */}
      {SFX_CUES.map((s, i) => (
        <Sfx key={i} file={s.file} from={s.from} vol={s.vol} />
      ))}

      {/* 5 Fluid Editorial Acts */}
      <Sequence from={0} durationInFrames={300} name="Act1-Hook">
        <ActOneEditorialHook />
      </Sequence>
      <Sequence from={300} durationInFrames={467} name="Act2-Singapour">
        <ActTwoSingapore />
      </Sequence>
      <Sequence from={767} durationInFrames={445} name="Act3-Estonie">
        <ActThreeEstonia />
      </Sequence>
      <Sequence from={1212} durationInFrames={360} name="Act4-Rwanda">
        <ActFourRwanda />
      </Sequence>
      <Sequence from={1572} durationInFrames={363} name="Act5-Finale">
        <ActFiveEditorialFinale />
      </Sequence>

      {/* Adaptive Editorial Captions & Top Reading Progress Hairline */}
      <EditorialCaptions dark={isDark} />
      <EditorialProgressRail dark={isDark} />
    </AbsoluteFill>
  );
};
