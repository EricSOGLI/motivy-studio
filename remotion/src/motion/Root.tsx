import React from "react";
import { Composition } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { MotionVideo } from "./MotionVideo";
import { MotionDocVideo } from "./doc/MotionDocVideo";
import { MotionEditorialVideo } from "./editorial/MotionEditorialVideo";
import { EDITORIAL_FPS, EDITORIAL_FRAMES } from "./editorial/EditorialPrimitives";
import { MotionOcean30Video } from "./ocean30/MotionOcean30Video";
import { OCEAN_FPS, OCEAN_FRAMES } from "./ocean30/OceanPrimitives";
import { MotionLiquid30Video } from "./liquid30/MotionLiquid30Video";
import { LIQUID_FPS, LIQUID_FRAMES } from "./liquid30/LiquidPrimitives";
import { MotionStudioVideo, type StudioPlan } from "./studio/MotionStudioVideo";
import { MotionOsintVideo } from "./osint/MotionOsintVideo";
import { MotionOsint16x9Video } from "./osint16x9/MotionOsint16x9Video";
import { FPS, FPS_60, HEIGHT, HEIGHT_16X9, TOTAL_FRAMES, TOTAL_FRAMES_60, WIDTH, WIDTH_16X9 } from "./timelineData";

loadMontserrat("normal", { weights: ["700", "800", "900"], subsets: ["latin", "latin-ext"] });
loadInter("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });
loadPlayfair("normal", { weights: ["700", "800", "900"], subsets: ["latin", "latin-ext"] });
loadPlayfair("italic", { weights: ["700", "800", "900"], subsets: ["latin", "latin-ext"] });
loadJetBrainsMono("normal", { weights: ["600", "700"], subsets: ["latin", "latin-ext"] });

export const MotionRoot: React.FC = () => (
  <>
    <Composition
      id="MotionDesign"
      component={MotionVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="MotionDoc"
      component={MotionDocVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="MotionOsint"
      component={MotionOsintVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="MotionOsint16x9"
      component={MotionOsint16x9Video}
      durationInFrames={TOTAL_FRAMES_60}
      fps={FPS_60}
      width={WIDTH_16X9}
      height={HEIGHT_16X9}
    />
    <Composition
      id="MotionEditorial"
      component={MotionEditorialVideo}
      durationInFrames={EDITORIAL_FRAMES}
      fps={EDITORIAL_FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="MotionOcean30"
      component={MotionOcean30Video}
      durationInFrames={OCEAN_FRAMES}
      fps={OCEAN_FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="MotionLiquid30"
      component={MotionLiquid30Video}
      durationInFrames={LIQUID_FRAMES}
      fps={LIQUID_FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="MotionStudio"
      component={MotionStudioVideo}
      durationInFrames={900}
      fps={30}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{
        title: "Motivy Studio",
        design: "liquid-glass",
        format: "vertical",
        fps: 30,
        durationS: 15,
        scenes: [
          { kind: "hook", startS: 0, endS: 5, eyebrow: "MOTIVY STUDIO", title: "Votre idée en Motion Design" },
          { kind: "steps_3d", startS: 5, endS: 10, title: "Simple & Rapide", items: ["Script", "Voix off", "Rendu HD"] },
          { kind: "pill_finale", startS: 10, endS: 15, title: "Une vidéo", pills: ["claire", "fluide", "pro"] },
        ],
      } satisfies StudioPlan}
      calculateMetadata={({ props }) => {
        const p = props as StudioPlan;
        const fps = p.fps || 30;
        const horiz = p.format === "horizontal";
        return {
          durationInFrames: Math.max(60, Math.round((p.durationS || 15) * fps)),
          fps,
          width: horiz ? WIDTH_16X9 : WIDTH,
          height: horiz ? HEIGHT_16X9 : HEIGHT,
        };
      }}
    />
  </>
);
