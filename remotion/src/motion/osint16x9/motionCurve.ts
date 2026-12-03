import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const SILKY_EASE = Easing.bezier(0.22, 1, 0.36, 1);

export const SILKY_SPRING = {
  damping: 24,
  stiffness: 135,
  mass: 0.9,
} as const;

export const useCinemaTransition = (
  durationInFrames: number,
  options?: { fadeInSec?: number; fadeOutSec?: number; driftScale?: number },
) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeInFrames = Math.max(1, Math.round((options?.fadeInSec ?? 0.42) * fps));
  const fadeOutFrames = Math.max(1, Math.round((options?.fadeOutSec ?? 0.28) * fps));
  const driftMax = options?.driftScale ?? 0.024;

  const enterP = interpolate(frame, [0, fadeInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: SILKY_EASE,
  });

  const exitP =
    durationInFrames > fadeOutFrames
      ? interpolate(frame, [durationInFrames - fadeOutFrames, durationInFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.cubic),
        })
      : 1;

  const enterScale = interpolate(enterP, [0, 1], [1.032, 1]);
  const exitScale = interpolate(exitP, [0, 1], [0.985, 1]);
  const livingDrift = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, driftMax], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return {
    opacity: enterP * exitP,
    scale: enterScale * exitScale + livingDrift,
    translateY: interpolate(enterP, [0, 1], [18, 0]),
  };
};
