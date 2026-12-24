import type { DerivedMatchView } from "../../lib/cricketStats";
import type { ContextualPopupItem } from "../../lib/eventQueue";

interface ContextualPopupProps {
  popup: ContextualPopupItem | null;
  view: DerivedMatchView;
}

export function ContextualPopup({ popup, view }: ContextualPopupProps) {
  if (!popup) return null;
  if (popup.kind === "FALL_OF_WICKETS" && view.fallOfWickets.length === 0) {
    return null;
  }

  return (
    <div
      key={popup.id}
      data-testid="contextual-popup"
      data-popup-kind={popup.kind}
      className="ctx-popup"
    >
      {popup.kind === "BOUNDARY_BREAKDOWN" && (
        <>
          <div className="ctx-popup__title font-display">BOUNDARY BREAKDOWN</div>
          <div className="ctx-grid">
            <div className="ctx-stat">
              <span className="ctx-stat__label">THIS INNINGS</span>
              <span className="ctx-stat__val font-display tabular">
                {view.boundaries.innFours}×4 &nbsp; {view.boundaries.innSixes}×6
              </span>
            </div>
            <div className="ctx-stat">
              <span className="ctx-stat__label">MATCH TOTAL</span>
              <span className="ctx-stat__val font-display tabular">
                {view.boundaries.totalFours}×4 &nbsp; {view.boundaries.totalSixes}×6
              </span>
            </div>
          </div>
        </>
      )}

      {popup.kind === "FALL_OF_WICKETS" && (
        <>
          <div className="ctx-popup__title font-display">FALL OF WICKETS</div>
          <div className="ctx-fow-list">
            {view.fallOfWickets.slice(-4).map((f) => (
              <div key={`${f.wicketNumber}-${f.oversAtFall}`} className="ctx-fow-row">
                <span className="ctx-fow-num tabular">W{f.wicketNumber}</span>
                <span className="truncate">{f.playerName}</span>
                <span className="tabular ctx-fow-score">
                  {f.scoreAtFall} ({f.oversAtFall})
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {popup.kind === "OVER_COMPLETE" && (
        <>
          <div className="ctx-popup__title font-display">
            OVER {popup.overNumber ?? view.currentOverNumber} COMPLETE
          </div>
          <div className="ctx-grid">
            <div className="ctx-stat">
              <span className="ctx-stat__label">RUNS</span>
              <span className="ctx-stat__val font-display tabular">
                {popup.overRuns ?? view.thisOverRuns}
              </span>
            </div>
            <div className="ctx-stat">
              <span className="ctx-stat__label">WICKETS</span>
              <span className="ctx-stat__val font-display tabular">
                {popup.overWickets ?? view.thisOverWickets}
              </span>
            </div>
            <div className="ctx-stat">
              <span className="ctx-stat__label">SCORE</span>
              <span className="ctx-stat__val font-display tabular">
                {view.runs}/{view.wickets}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
