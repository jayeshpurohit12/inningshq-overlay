import type { BallPillView } from "../../lib/cricketStats";

interface BallPillProps {
  pill: BallPillView;
}

export function BallPill({ pill }: BallPillProps) {
  return (
    <span className={`ball-pill ball-pill--${pill.kind} tabular`}>
      {pill.label}
    </span>
  );
}
