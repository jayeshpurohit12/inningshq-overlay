import { useEffect, useState } from "react";
import { shortTeamCode, type DerivedMatchView } from "../../lib/cricketStats";
import type { OverlayMeta, Snapshot, WeatherInfo } from "../../types/overlay";

interface PreMatchViewProps {
  match: Snapshot;
  meta: OverlayMeta;
  view: DerivedMatchView;
  weather: WeatherInfo | null;
}

export function PreMatchView({ match, meta, view, weather }: PreMatchViewProps) {
  const [slide, setSlide] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const s = window.setInterval(() => setSlide((i) => (i + 1) % 2), 6500);
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(s);
      window.clearInterval(t);
    };
  }, []);

  let countdown = "STARTING SOON";
  if (match.time) {
    const diff = Math.max(0, new Date(match.time).getTime() - now);
    if (diff > 0) {
      const totalSec = Math.floor(diff / 1000);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      countdown = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
  }

  return (
    <div className="stage-card prematch-wrap" data-testid="prematch-view">
      {slide === 0 ? (
        <div className="prematch-card">
          <div className="prematch-eyebrow font-display">
            {meta.cup.name} • {match.stage.toUpperCase()} • {meta.cup.overs} OVERS
          </div>
          <div className="prematch-vs-row">
            <div className="prematch-team">
              <div className="prematch-badge prematch-badge--a font-display">
                {shortTeamCode(view.teamA.name)}
              </div>
              <div className="prematch-team-name font-display truncate">
                {view.teamA.name}
              </div>
            </div>
            <div className="prematch-center">
              <span className="prematch-vs font-display">VS</span>
              <span className="prematch-countdown tabular font-display">
                {countdown}
              </span>
              <span className="prematch-venue truncate">
                {match.venue || meta.cup.venue}
              </span>
            </div>
            <div className="prematch-team">
              <div className="prematch-badge prematch-badge--b font-display">
                {shortTeamCode(view.teamB.name)}
              </div>
              <div className="prematch-team-name font-display truncate">
                {view.teamB.name}
              </div>
            </div>
          </div>

          <div className="prematch-footer">
            <span>
              {view.tossText ? view.tossText.toUpperCase() : "TOSS PENDING"}
            </span>
            <span>
              {meta.cup.size} A SIDE • {meta.cup.ballType.toUpperCase()} BALL
              {weather ? ` • ${weather.icon} ${weather.tempC}°C ${weather.condition.toUpperCase()}` : ""}
            </span>
          </div>
        </div>
      ) : (
        <div className="lineups-card">
          <div className="panel-title font-display">
            PLAYING SQUADS — {meta.cup.size} A SIDE
          </div>
          <div className="lineups-grid">
            <div className="lineup-col">
              <div className="lineup-head lineup-head--a font-display truncate">
                {view.teamA.name}
              </div>
              {view.teamASquad.slice(0, 11).map((p, idx) => (
                <div key={p.id} className="lineup-row">
                  <span className="lineup-idx tabular">{idx + 1}</span>
                  <span className="lineup-name truncate">{p.name}</span>
                  {p.role === "captain" && <span className="role-chip">C</span>}
                  {p.role === "vice" && <span className="role-chip role-chip--vc">VC</span>}
                </div>
              ))}
            </div>
            <div className="lineup-col">
              <div className="lineup-head lineup-head--b font-display truncate">
                {view.teamB.name}
              </div>
              {view.teamBSquad.slice(0, 11).map((p, idx) => (
                <div key={p.id} className="lineup-row">
                  <span className="lineup-idx tabular">{idx + 1}</span>
                  <span className="lineup-name truncate">{p.name}</span>
                  {p.role === "captain" && <span className="role-chip">C</span>}
                  {p.role === "vice" && <span className="role-chip role-chip--vc">VC</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
