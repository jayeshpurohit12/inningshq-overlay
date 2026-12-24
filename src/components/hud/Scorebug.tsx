import { useEffect, useState } from "react";
import { shortTeamCode, type DerivedMatchView } from "../../lib/cricketStats";
import { BallPill } from "./BallPill";

interface ScorebugProps {
  view: DerivedMatchView;
}

const ROTATE_MS = 5000;

export function Scorebug({ view }: ScorebugProps) {
  const [slotIndex, setSlotIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setSlotIndex((i) => (i + 1) % 4),
      ROTATE_MS,
    );
    return () => window.clearInterval(id);
  }, []);

  const badgeText = view.superOver
    ? "SUPER OVER"
    : view.phase === "LIVE_INN2"
      ? "CHASE"
      : "BATTING";

  const renderRotatingSlot = () => {
    if (slotIndex === 0) {
      if (view.chase && view.phase === "LIVE_INN2") {
        return (
          <div className="sb-rot">
            <span className="sb-rot__label">TARGET {view.chase.target}</span>
            <span className="sb-rot__value font-display tabular">
              NEED {view.chase.runsNeeded}
            </span>
            <span className="sb-rot__sub tabular">
              OFF {view.chase.ballsLeft} BALLS • RRR {view.chase.rrr.toFixed(2)}
            </span>
          </div>
        );
      }
      return (
        <div className="sb-rot">
          <span className="sb-rot__label">RUN RATE</span>
          <span className="sb-rot__value font-display tabular">
            {view.crr.toFixed(2)}
          </span>
          <span className="sb-rot__sub tabular">
            PROJ. {view.projectedScore}
          </span>
        </div>
      );
    }

    if (slotIndex === 1) {
      return (
        <div className="sb-rot">
          <span className="sb-rot__label">THIS OVER ({view.currentOverNumber})</span>
          <span className="sb-rot__value font-display tabular">
            {view.thisOverRuns} RUN{view.thisOverRuns === 1 ? "" : "S"}
          </span>
          <span className="sb-rot__sub tabular">
            {view.thisOverWickets} WKT • {view.thisOverBallsLeft} LEFT
          </span>
        </div>
      );
    }

    if (slotIndex === 2) {
      return (
        <div className="sb-rot">
          <span className="sb-rot__label">MATCHUP</span>
          <span className="sb-rot__value font-display truncate">
            {view.striker?.name.split(" ")[0] ?? "—"} VS{" "}
            {view.currentBowler?.name.split(" ")[0] ?? "—"}
          </span>
          <span className="sb-rot__sub tabular">
            SR {view.striker?.strikeRate.toFixed(0) ?? "0"} • EC{" "}
            {view.currentBowler?.economy.toFixed(1) ?? "0.0"}
          </span>
        </div>
      );
    }

    return (
      <div className="sb-rot">
        <span className="sb-rot__label">STAND</span>
        <span className="sb-rot__value font-display tabular">
          {view.partnership ? `${view.partnership.runs} (${view.partnership.balls})` : "0 (0)"}
        </span>
        <span className="sb-rot__sub tabular">
          4S: {view.boundaries.innFours} • 6S: {view.boundaries.innSixes}
        </span>
      </div>
    );
  };

  return (
    <div className="scorebug" data-testid="scorebug">
      {/* Left: Batting pair */}
      <div className="sb-col sb-batters">
        <div className="sb-team-tag">
          <span className="sb-team-tag__pill">{badgeText}</span>
          <span className="sb-team-tag__name truncate">
            {view.battingTeam.name}
          </span>
        </div>

        <div className="sb-batter sb-batter--active">
          <span className="sb-batter__mark">▶</span>
          <span className="sb-batter__name truncate">
            {view.striker?.name ?? "Selecting..."}
          </span>
          <span className="sb-batter__score tabular">
            {view.striker?.runs ?? 0}
            <span className="sb-batter__balls">
              ({view.striker?.balls ?? 0})
            </span>
          </span>
        </div>

        <div className="sb-batter">
          <span className="sb-batter__mark sb-batter__mark--idle">•</span>
          <span className="sb-batter__name truncate">
            {view.partner?.name ?? "Selecting..."}
          </span>
          <span className="sb-batter__score tabular">
            {view.partner?.runs ?? 0}
            <span className="sb-batter__balls">
              ({view.partner?.balls ?? 0})
            </span>
          </span>
        </div>
      </div>

      {/* Center: Core score + rotating sub-panel */}
      <div className="sb-col sb-center">
        <div className="sb-core">
          <div className="sb-vs-bar">
            <span className="sb-code sb-code--bat">
              {shortTeamCode(view.battingTeam.name)}
            </span>
            <span className="sb-vs-text">VS</span>
            <span className="sb-code sb-code--bowl">
              {shortTeamCode(view.bowlingTeam.name)}
            </span>
            {view.freeHit && <span className="sb-freehit">FREE HIT</span>}
          </div>
          <div className="sb-score-row">
            <span className="sb-score font-display tabular" data-testid="score-readout">
              {view.runs}/{view.wickets}
            </span>
            <div className="sb-overs-block">
              <span className="sb-overs font-display tabular">
                {view.oversText}
              </span>
              <span className="sb-max-overs tabular">
                / {view.maxOvers}.0 OV
              </span>
            </div>
          </div>
        </div>

        <div className="sb-rot-wrap">{renderRotatingSlot()}</div>
      </div>

      {/* Right: Bowler + current over pills + mini KPIs */}
      <div className="sb-col sb-bowler">
        <div className="sb-bowler-head">
          <div className="sb-bowler-name-wrap">
            <span className="sb-over-badge tabular">
              OV {view.currentOverNumber}
            </span>
            <span className="sb-bowler-name truncate">
              {view.currentBowler?.name ?? "Bowler..."}
            </span>
          </div>
          <span className="sb-bowler-fig tabular">
            {view.currentBowler
              ? `${view.currentBowler.wickets}-${view.currentBowler.runs} (${view.currentBowler.overs})`
              : "0-0 (0.0)"}
          </span>
        </div>

        <div className="sb-pills">
          {view.currentOverBalls.length > 0 ? (
            view.currentOverBalls.map((p) => <BallPill key={p.key} pill={p} />)
          ) : (
            <span className="sb-pills-empty">WAITING FOR DELIVERY</span>
          )}
        </div>

        <div className="sb-kpis tabular">
          <span>
            CRR <strong>{view.crr.toFixed(2)}</strong>
          </span>
          <span>
            BALLS <strong>{view.ballsLeft}</strong>
          </span>
          {view.chase && view.phase === "LIVE_INN2" ? (
            <span className="sb-kpi-accent">
              RRR <strong>{view.chase.rrr.toFixed(2)}</strong>
            </span>
          ) : (
            <span className="sb-kpi-accent">
              PROJ <strong>{view.projectedScore}</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
