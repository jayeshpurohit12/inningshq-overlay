import { useEffect, useRef, useState, type ReactNode } from "react";
import { computeStageTransform, STAGE_HEIGHT, STAGE_WIDTH } from "../lib/stageScale";
import type { OverlayTheme, StageFit } from "../types/overlay";

interface OverlayStageProps {
  fit?: StageFit;
  bg?: "transparent" | "demo";
  theme?: OverlayTheme;
  children: ReactNode;
  className?: string;
}

export function OverlayStage({
  fit = "contain",
  bg = "transparent",
  theme = "innings-hq",
  children,
  className = "",
}: OverlayStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : STAGE_WIDTH,
    h: typeof window !== "undefined" ? window.innerHeight : STAGE_HEIGHT,
  }));

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setSize({
        w: rect.width || window.innerWidth,
        h: rect.height || window.innerHeight,
      });
    };

    update();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => update());
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const { scaleX, scaleY } = computeStageTransform(size.w, size.h, fit);
  // On wider mobile landscape viewports (e.g. 19.5:9 / 20:9), expand the
  // virtual stage width at uniform scale so bottom scorebug & ticker span
  // 100% width with zero side gaps, distortion, or vertical cropping.
  const canvasWidth =
    fit === "contain" && scaleX === scaleY && size.w > 0 && size.h > 0
      ? Math.max(STAGE_WIDTH, Math.round((size.w / scaleX) * 100) / 100)
      : STAGE_WIDTH;
  const transform =
    scaleX === scaleY
      ? `scale(${scaleX})`
      : `scale(${scaleX}, ${scaleY})`;

  return (
    <div
      ref={containerRef}
      data-theme={theme}
      data-testid="overlay-viewport"
      className={`stage-viewport ${bg === "demo" ? "stage-viewport--demo" : ""} ${className}`}
    >
      <div
        data-testid="overlay-stage"
        className="stage-canvas"
        style={{
          transform,
          width: `${canvasWidth}px`,
          flexBasis: `${canvasWidth}px`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
