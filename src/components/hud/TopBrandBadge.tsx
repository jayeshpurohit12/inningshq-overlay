interface TopBrandBadgeProps {
  cupName: string;
  cupLogo: string | null;
  stage: "league" | "semi" | "final";
  isLive: boolean;
}

export function TopBrandBadge({
  cupName,
  cupLogo,
  stage,
  isLive,
}: TopBrandBadgeProps) {
  const stageLabel =
    stage === "final" ? "FINAL" : stage === "semi" ? "SEMIFINAL" : "LEAGUE";

  return (
    <div className="hud-brand" data-testid="hud-brand">
      <div className="hud-brand__logo">
        {cupLogo ? (
          <img src={cupLogo} alt="" className="hud-brand__img" />
        ) : (
          <span className="hud-brand__monogram font-display">IHQ</span>
        )}
      </div>
      <div className="hud-brand__meta">
        <div className="hud-brand__row">
          <span className="hud-brand__name font-display truncate">
            {cupName}
          </span>
          {isLive && (
            <span className="hud-live-pill">
              <span className="hud-live-pill__dot" />
              LIVE
            </span>
          )}
        </div>
        <div className="hud-brand__sub truncate">
          INNINGS HQ BROADCAST • {stageLabel}
        </div>
      </div>
    </div>
  );
}
