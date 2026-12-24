interface TickerProps {
  items: string[];
}

export function Ticker({ items }: TickerProps) {
  const safeItems = items.length ? items : ["INNINGS HQ LIVE CRICKET"];
  const text = safeItems.join("   •   ");

  return (
    <div className="hud-ticker" data-testid="hud-ticker">
      <div className="hud-ticker__label font-display">INNINGS HQ</div>
      <div className="hud-ticker__track-wrap">
        <div className="hud-ticker__track">
          <span className="hud-ticker__item">{text}   •   </span>
          <span className="hud-ticker__item" aria-hidden="true">
            {text}   •   
          </span>
        </div>
      </div>
    </div>
  );
}
