import { useEffect, useState } from "react";
import type { DerivedMatchView } from "../../lib/cricketStats";
import type { OverlayMeta } from "../../types/overlay";

interface InningsBreakCarouselProps {
  view: DerivedMatchView;
  meta: OverlayMeta;
  forcedSlide?: number;
}

const SLIDE_COUNT = 8;
const SLIDE_MS = 7000;

export function InningsBreakCarousel({
  view,
  meta,
  forcedSlide,
}: InningsBreakCarouselProps) {
  const [autoSlide, setAutoSlide] = useState(0);

  useEffect(() => {
    if (forcedSlide !== undefined) return;
    const id = window.setInterval(
      () => setAutoSlide((i) => (i + 1) % SLIDE_COUNT),
      SLIDE_MS,
    );
    return () => window.clearInterval(id);
  }, [forcedSlide]);

  const slide = forcedSlide !== undefined ? forcedSlide % SLIDE_COUNT : autoSlide;
  const target = (view.firstInnings?.runs ?? view.runs) + 1;
  const rrr = meta.cup.overs > 0 ? target / meta.cup.overs : 0;

  const renderSlide = () => {
    switch (slide) {
      case 0:
        return (
          <div className="carousel-body">
            <div className="panel-title font-display">
              1ST INNINGS BATTING CARD — {view.firstInnings ? view.battingTeam.name : ""}
            </div>
            <div className="stat-table">
              <div className="stat-row stat-row--head">
                <span>BATTER</span>
                <span>STATUS</span>
                <span className="ta-r">R</span>
                <span className="ta-r">B</span>
                <span className="ta-r">4S/6S</span>
                <span className="ta-r">SR</span>
              </div>
              {view.battingRows.slice(0, 7).map((b) => (
                <div key={b.id} className="stat-row">
                  <span className="truncate fw-700">{b.name}</span>
                  <span className="truncate text-muted">{b.dismissalText}</span>
                  <span className="ta-r tabular fw-800">{b.runs}</span>
                  <span className="ta-r tabular">{b.balls}</span>
                  <span className="ta-r tabular">{b.fours}/{b.sixes}</span>
                  <span className="ta-r tabular">{b.strikeRate.toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 1:
        return (
          <div className="carousel-body">
            <div className="panel-title font-display">BOWLING FIGURES</div>
            <div className="stat-table stat-table--bowl">
              <div className="stat-row stat-row--bowl stat-row--head">
                <span>BOWLER</span>
                <span className="ta-r">OVERS</span>
                <span className="ta-r">RUNS</span>
                <span className="ta-r">WKTS</span>
                <span className="ta-r">ECON</span>
              </div>
              {view.bowlingRows.slice(0, 6).map((bw) => (
                <div key={bw.id} className="stat-row stat-row--bowl">
                  <span className="truncate fw-700">{bw.name}</span>
                  <span className="ta-r tabular">{bw.overs}</span>
                  <span className="ta-r tabular">{bw.runs}</span>
                  <span className="ta-r tabular fw-800 accent-text">{bw.wickets}</span>
                  <span className="ta-r tabular">{bw.economy.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 2: {
        const maxOverRuns = Math.max(12, ...view.overFlow.map((o) => o.runs));
        return (
          <div className="carousel-body">
            <div className="panel-title font-display">OVER-BY-OVER RUN FLOW</div>
            <div className="runflow-bars">
              {view.overFlow.length > 0 ? (
                view.overFlow.slice(-10).map((o) => (
                  <div key={o.over} className="runflow-col">
                    <span className="runflow-val tabular">{o.runs}</span>
                    <div
                      className="runflow-bar"
                      style={{ height: `${Math.max(38, (o.runs / maxOverRuns) * 190)}px` }}
                    >
                      {o.wickets > 0 && (
                        <span className="runflow-wkt">{o.wickets}W</span>
                      )}
                    </div>
                    <span className="runflow-ov tabular">OV {o.over}</span>
                  </div>
                ))
              ) : (
                <div className="empty-slide">No completed over data recorded yet</div>
              )}
            </div>
          </div>
        );
      }

      case 3:
        return (
          <div className="carousel-body">
            <div className="panel-title font-display">BOUNDARIES & EXTRAS</div>
            <div className="kpi-cards-grid">
              <div className="kpi-card">
                <span className="kpi-card__label">FOURS</span>
                <span className="kpi-card__val font-display tabular">{view.boundaries.innFours}</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-card__label">SIXES</span>
                <span className="kpi-card__val font-display tabular">{view.boundaries.innSixes}</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-card__label">EXTRAS</span>
                <span className="kpi-card__val font-display tabular">{view.extras}</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-card__label">BOUNDARY RUNS</span>
                <span className="kpi-card__val font-display tabular">
                  {view.boundaries.innFours * 4 + view.boundaries.innSixes * 6}
                </span>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="carousel-body">
            <div className="panel-title font-display">SQUADS INVOLVED</div>
            <div className="lineups-grid">
              <div className="lineup-col">
                <div className="lineup-head lineup-head--a font-display truncate">{view.teamA.name}</div>
                {view.teamASquad.slice(0, 7).map((p) => (
                  <div key={p.id} className="lineup-row">
                    <span className="truncate">{p.name}</span>
                  </div>
                ))}
              </div>
              <div className="lineup-col">
                <div className="lineup-head lineup-head--b font-display truncate">{view.teamB.name}</div>
                {view.teamBSquad.slice(0, 7).map((p) => (
                  <div key={p.id} className="lineup-row">
                    <span className="truncate">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="carousel-body">
            <div className="panel-title font-display">CHASE SETUP — 2ND INNINGS</div>
            <div className="kpi-cards-grid">
              <div className="kpi-card">
                <span className="kpi-card__label">TARGET</span>
                <span className="kpi-card__val font-display tabular accent-text">{target}</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-card__label">OVERS</span>
                <span className="kpi-card__val font-display tabular">{meta.cup.overs}.0</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-card__label">REQUIRED RR</span>
                <span className="kpi-card__val font-display tabular">{rrr.toFixed(2)}</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-card__label">BALLS</span>
                <span className="kpi-card__val font-display tabular">{meta.cup.overs * 6}</span>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="carousel-body">
            <div className="panel-title font-display">TOP IMPACT PLAYERS</div>
            <div className="stat-table stat-table--bowl">
              <div className="stat-row stat-row--bowl stat-row--head">
                <span>PLAYER</span>
                <span className="ta-r">RUNS</span>
                <span className="ta-r">WKTS</span>
                <span className="ta-r">FLD</span>
                <span className="ta-r">PTS</span>
              </div>
              {view.impactLeaderboard.slice(0, 6).map((p) => (
                <div key={p.id} className="stat-row stat-row--bowl">
                  <span className="truncate fw-700">{p.name}</span>
                  <span className="ta-r tabular">{p.runs}</span>
                  <span className="ta-r tabular">{p.wickets}</span>
                  <span className="ta-r tabular">{p.fielding}</span>
                  <span className="ta-r tabular fw-800 accent-text">{p.points}</span>
                </div>
              ))}
            </div>
          </div>
        );

      default:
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
  };

  return (
    <div className="stage-card carousel-wrap" data-testid="innings-break-view">
      <div className="carousel-card">
        {renderSlide()}
        <div className="carousel-dots">
          {Array.from({ length: SLIDE_COUNT }, (_, i) => (
            <span
              key={i}
              className={`carousel-dot ${i === slide ? "carousel-dot--active" : ""}`}
            />
          ))}
        </div>
      </div>

      <div className="break-dock">
        <span className="break-dock__badge font-display">
          INNINGS BREAK
        </span>
        <span className="break-dock__title font-display truncate">
          {view.battingTeam.name}: {view.firstInnings?.runs ?? view.runs}/
          {view.firstInnings?.wickets ?? view.wickets} ({view.oversText})
        </span>
        <span className="break-dock__target font-display tabular">
          TARGET {target}
        </span>
      </div>
    </div>
  );
}
