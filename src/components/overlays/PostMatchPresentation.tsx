import { useEffect, useState } from "react";
import type { DerivedMatchView } from "../../lib/cricketStats";
import type { OverlayMeta, Snapshot } from "../../types/overlay";

interface PostMatchPresentationProps {
  match: Snapshot;
  meta: OverlayMeta;
  view: DerivedMatchView;
  forcedSlide?: number;
}

export function PostMatchPresentation({
  match,
  meta,
  view,
  forcedSlide,
}: PostMatchPresentationProps) {
  const [autoSlide, setAutoSlide] = useState(0);
  const topPlayers = view.impactLeaderboard.slice(0, 4);
  const totalSlides = 3 + topPlayers.length;

  useEffect(() => {
    if (forcedSlide !== undefined) return;
    const id = window.setInterval(
      () => setAutoSlide((i) => (i + 1) % totalSlides),
      7000,
    );
    return () => window.clearInterval(id);
  }, [forcedSlide, totalSlides]);

  const slide = forcedSlide !== undefined ? forcedSlide % totalSlides : autoSlide;
  const awards = match.awards;

  const renderSlide = () => {
    if (slide === 0) {
      const cards = [
        { title: "PLAYER OF THE MATCH", entry: awards?.mvp },
        { title: "BEST BATTER", entry: awards?.batter },
        { title: "BEST BOWLER", entry: awards?.bowler },
        { title: "BEST FIELDER", entry: awards?.fielder },
      ].filter((c) => c.entry);

      return (
        <div className="carousel-body">
          <div className="panel-title font-display">MATCH AWARDS</div>
          <div className="awards-grid">
            {cards.length > 0 ? (
              cards.map((c) => (
                <div key={c.title} className="award-card">
                  <span className="award-card__title font-display">{c.title}</span>
                  <span className="award-card__name font-display truncate">
                    {c.entry?.name ?? "Top Performer"}
                  </span>
                  <span className="award-card__reason truncate">
                    {c.entry?.reason}
                  </span>
                </div>
              ))
            ) : (
              <div className="empty-slide">Awards will appear once finalized</div>
            )}
          </div>
        </div>
      );
    }

    if (slide === 1) {
      return (
        <div className="carousel-body">
          <div className="panel-title font-display">MATCH IMPACT LEADERBOARD</div>
          <div className="stat-table stat-table--bowl">
            <div className="stat-row stat-row--bowl stat-row--head">
              <span>PLAYER</span>
              <span className="ta-r">RUNS</span>
              <span className="ta-r">WKTS</span>
              <span className="ta-r">FLD</span>
              <span className="ta-r">MVP PTS</span>
            </div>
            {view.impactLeaderboard.slice(0, 6).map((p) => (
              <div key={p.id} className="stat-row stat-row--bowl">
                <span className="truncate fw-700">
                  {p.name} <em className="text-muted">({p.teamName})</em>
                </span>
                <span className="ta-r tabular">{p.runs}</span>
                <span className="ta-r tabular">{p.wickets}</span>
                <span className="ta-r tabular">{p.fielding}</span>
                <span className="ta-r tabular fw-800 accent-text">{p.points}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (slide === 2) {
      return (
        <div className="carousel-body">
          <div className="panel-title font-display">
            POINTS TABLE — {meta.cup.name}
          </div>
          <div className="stat-table stat-table--bowl">
            <div className="stat-row stat-row--bowl stat-row--head">
              <span>TEAM</span>
              <span className="ta-r">P</span>
              <span className="ta-r">W</span>
              <span className="ta-r">NRR</span>
              <span className="ta-r">PTS</span>
            </div>
            {meta.standings.slice(0, 6).map((s) => (
              <div key={s.id} className="stat-row stat-row--bowl">
                <span className="truncate fw-700">{s.name}</span>
                <span className="ta-r tabular">{s.played}</span>
                <span className="ta-r tabular">{s.won}</span>
                <span className="ta-r tabular">{s.nrr >= 0 ? "+" : ""}{s.nrr.toFixed(2)}</span>
                <span className="ta-r tabular fw-800 accent-text">{s.points}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    const pIdx = slide - 3;
    const p = topPlayers[pIdx];
    if (!p) return null;

    return (
      <div className="carousel-body">
        <div className="panel-title font-display">
          PLAYER SPOTLIGHT • {pIdx + 1} OF {topPlayers.length}
        </div>
        <div className="spotlight-card">
          <div className="spotlight-left">
            <span className="spotlight-team font-display">{p.teamName}</span>
            <span className="spotlight-name font-display truncate">{p.name}</span>
            <span className="spotlight-pts font-display tabular">
              {p.points} MVP PTS
            </span>
          </div>
          <div className="spotlight-stats">
            <div className="kpi-card">
              <span className="kpi-card__label">RUNS (BALLS)</span>
              <span className="kpi-card__val font-display tabular">
                {p.runs} ({p.balls})
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">BOWLING</span>
              <span className="kpi-card__val font-display tabular">
                {p.wickets}/{p.conceded}
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">FIELDING</span>
              <span className="kpi-card__val font-display tabular">
                {p.fielding}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="stage-card carousel-wrap" data-testid="postmatch-view">
      <div className="carousel-card">
        {renderSlide()}
        <div className="carousel-dots">
          {Array.from({ length: totalSlides }, (_, i) => (
            <span
              key={i}
              className={`carousel-dot ${i === slide ? "carousel-dot--active" : ""}`}
            />
          ))}
        </div>
      </div>

      <div className="break-dock break-dock--winner">
        <span className="break-dock__badge font-display">FINAL RESULT</span>
        <span className="break-dock__title font-display truncate">
          {view.winnerTeam
            ? `CONGRATULATIONS ${view.winnerTeam.name.toUpperCase()}`
            : "MATCH COMPLETED"}
        </span>
        <span className="break-dock__target font-display truncate">
          {view.victoryText?.toUpperCase() ?? ""}
        </span>
      </div>
    </div>
  );
}
