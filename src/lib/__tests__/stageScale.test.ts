import { describe, expect, it } from "vitest";
import { computeStageTransform, STAGE_HEIGHT, STAGE_WIDTH } from "../stageScale";

describe("computeStageTransform", () => {
  it("returns exact 1:1 scale for native 1920x1080", () => {
    const t = computeStageTransform(1920, 1080, "contain");
    expect(t.scaleX).toBe(1);
    expect(t.scaleY).toBe(1);
    expect(t.renderedWidth).toBe(1920);
    expect(t.renderedHeight).toBe(1080);
  });

  it("scales uniformly to fit every viewport without clipping in contain mode", () => {
    const cases: [number, number][] = [
      [1280, 720],
      [2560, 1080],
      [1024, 768],
      [844, 390],
      [390, 844],
      [640, 360],
    ];
    for (const [vw, vh] of cases) {
      const t = computeStageTransform(vw, vh, "contain");
      expect(t.scaleX).toBe(t.scaleY);
      expect(t.scaleX).toBeGreaterThan(0);
      expect(t.renderedWidth).toBeLessThanOrEqual(vw + 0.01);
      expect(t.renderedHeight).toBeLessThanOrEqual(vh + 0.01);
    }
  });

  it("fills viewport in cover mode preserving aspect ratio", () => {
    const t = computeStageTransform(2560, 1080, "cover");
    expect(t.scaleX).toBe(t.scaleY);
    expect(t.renderedWidth).toBeGreaterThanOrEqual(2560 - 0.01);
    expect(t.renderedHeight).toBeGreaterThanOrEqual(1080 - 0.01);
  });

  it("stretches independently in stretch mode", () => {
    const t = computeStageTransform(960, 1080, "stretch");
    expect(t.scaleX).toBeCloseTo(0.5);
    expect(t.scaleY).toBeCloseTo(1);
  });

  it("guards against zero, negative, and NaN viewport dimensions", () => {
    for (const [vw, vh] of [
      [0, 0],
      [-500, 300],
      [Number.NaN, 1080],
      [1920, Number.POSITIVE_INFINITY],
    ] as [number, number][]) {
      const t = computeStageTransform(vw, vh, "contain");
      expect(Number.isFinite(t.scaleX)).toBe(true);
      expect(t.scaleX).toBe(1);
      expect(t.renderedWidth).toBe(STAGE_WIDTH);
      expect(t.renderedHeight).toBe(STAGE_HEIGHT);
    }
  });
});
