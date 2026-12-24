import type { StageFit } from "../types/overlay";

export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;

export interface StageTransform {
  scaleX: number;
  scaleY: number;
  renderedWidth: number;
  renderedHeight: number;
}

export function computeStageTransform(
  viewportWidth: number,
  viewportHeight: number,
  fit: StageFit = "contain",
): StageTransform {
  const valid =
    Number.isFinite(viewportWidth) &&
    viewportWidth > 0 &&
    Number.isFinite(viewportHeight) &&
    viewportHeight > 0;
  const safeW = valid ? viewportWidth : STAGE_WIDTH;
  const safeH = valid ? viewportHeight : STAGE_HEIGHT;

  const rx = safeW / STAGE_WIDTH;
  const ry = safeH / STAGE_HEIGHT;

  let scaleX = 1;
  let scaleY = 1;

  if (fit === "contain") {
    const s = Math.min(rx, ry);
    scaleX = s;
    scaleY = s;
  } else if (fit === "cover") {
    const s = Math.max(rx, ry);
    scaleX = s;
    scaleY = s;
  } else {
    scaleX = rx;
    scaleY = ry;
  }

  return {
    scaleX,
    scaleY,
    renderedWidth: Math.round(STAGE_WIDTH * scaleX * 100) / 100,
    renderedHeight: Math.round(STAGE_HEIGHT * scaleY * 100) / 100,
  };
}
