import type { DerivedMatchView } from "../../lib/cricketStats";
import type { OverlayMeta } from "../../types/overlay";

interface StreamPausedOverlayProps {
  visible: boolean;
  view: DerivedMatchView | null;
  meta: OverlayMeta | null;
  stage?: "league" | "semi" | "final";
}

function formatStage(stage?: "league" | "semi" | "final"): string {
  if (stage === "final") return "FINAL";
  if (stage === "semi") return "SEMI-FINAL";
  return "LIVE MATCH";
}

/**
 * Full-screen broadcast-grade break slate shown whenever the live stream is
 * paused (`?paused=1` or `window.dispatchEvent(new CustomEvent('inningshq:pause', { detail: { paused: true } }))`).
 * Completely opaque so zero camera feed leaks onto the YouTube stream while paused.
 */
export function StreamPausedOverlay({
  visible,
  view,
  meta,
  stage,
}: StreamPausedOverlayProps) {
  if (!visible) return null;

  const isInningsBreak = view?.phase === "INNINGS_BREAK";
  const badgeText = isInningsBreak ? "INNINGS BREAK" : "MATCH BREAK";
  const headline = isInningsBreak ? "INNINGS BREAK" : "WE'LL BE RIGHT BACK";
  const subline = isInningsBreak
    ? "Second innings begins shortly — stay tuned"
    : "Live broadcast is briefly paused — stay tuned";

  return (
    <div
      className="pause-slate"
      data-testid="stream-paused-overlay"
      role="status"
      aria-live="polite"
    >
      <div className="pause-slate__glow pause-slate__glow--a" />
      <div className="pause-slate__glow pause-slate__glow--b" />
      <div className="pause-slate__grid" />

      <div className="pause-card">
        <div className="pause-card__top">
          <span className="pause-badge">
            <span className="pause-badge__dot" />
            {badgeText}
          </span>
          <span className="pause-stage font-display">{formatStage(stage)}</span>
        </div>

        <div className="pause-brand">
          {meta?.cup.logo ? (
            <img
              src={meta.cup.logo}
              alt={meta.cup.name}
              className="pause-brand__logo"
            />
          ) : (
            <div className="pause-brand__monogram font-display">IHQ</div>
          )}
          <div className="pause-brand__meta">
            <span className="pause-brand__cup font-display truncate">
              {meta?.cup.name ?? "INNINGS HQ LIVE"}
            </span>
            {meta?.cup.venue ? (
              <span className="pause-brand__venue truncate">
                {meta.cup.venue}
              </span>
            ) : null}
          </div>
        </div>

        <h1 className="pause-headline font-display">{headline}</h1>
        <p className="pause-subline">{subline}</p>

        {view ? (
          <div className="pause-score-strip">
            <div className="pause-score-strip__teams">
              <span className="pause-team font-display truncate">
                {view.battingTeam.name}
              </span>
              <span className="pause-vs">VS</span>
              <span className="pause-team pause-team--dim font-display truncate">
                {view.bowlingTeam.name}
              </span>
            </div>

            <div className="pause-score-strip__figures">
              <span className="pause-score font-display tabular">
                {view.runs}/{view.wickets}
              </span>
              <span className="pause-overs font-display tabular">
                ({view.oversText})
              </span>
              {view.chase && view.phase === "LIVE_INN2" ? (
                <span className="pause-chip tabular">
                  TARGET {view.chase.target} · NEED {view.chase.runsNeeded}
                </span>
              ) : isInningsBreak ? (
                <span className="pause-chip tabular">
                  TARGET {(view.firstInnings?.runs ?? view.runs) + 1}
                </span>
              ) : (
                <span className="pause-chip tabular">
                  CRR {view.crr.toFixed(2)}
                </span>
              )}
            </div>
          </div>
        ) : null}

        <div className="pause-progress">
          <div className="pause-progress__bar" />
        </div>
      </div>

      <div className="pause-footer">
        <span className="pause-footer__dot" />
        <span className="pause-footer__text">
          INNINGS HQ BROADCAST · STREAM HELD LIVE
        </span>
      </div>
    </div>
  );
}
