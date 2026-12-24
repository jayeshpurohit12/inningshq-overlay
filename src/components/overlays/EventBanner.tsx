import type { OverlayBannerItem } from "../../lib/eventQueue";

interface EventBannerProps {
  banner: OverlayBannerItem | null;
}

export function EventBanner({ banner }: EventBannerProps) {
  if (!banner) return null;

  const isCompact = banner.kind === "DOT" || banner.kind === "NEW_BATTER" || banner.kind === "UNDO";

  return (
    <div
      key={banner.id}
      data-testid="event-banner"
      data-banner-kind={banner.kind}
      className={`event-banner event-banner--${banner.kind.toLowerCase()} ${isCompact ? "event-banner--compact" : ""}`}
    >
      <div className="event-banner__ribbon">
        <div className="event-banner__title font-display">{banner.title}</div>
        <div className="event-banner__sub truncate">{banner.subtitle}</div>
      </div>
      {banner.playerName && (
        <div className="event-banner__player">
          <span className="event-banner__player-name font-display truncate">
            {banner.playerName}
          </span>
        </div>
      )}
    </div>
  );
}
