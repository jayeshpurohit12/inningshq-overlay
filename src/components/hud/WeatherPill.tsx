import { useEffect, useState } from "react";
import type { WeatherInfo } from "../../types/overlay";

interface WeatherPillProps {
  weather: WeatherInfo | null;
  venue: string;
  visible: boolean;
}

export function WeatherPill({ weather, venue, visible }: WeatherPillProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  if (!visible) return null;

  const timeText = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const dateText = now.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="hud-weather" data-testid="hud-weather">
      {weather && (
        <div className="hud-weather__temp">
          <span className="hud-weather__icon" aria-hidden="true">
            {weather.icon}
          </span>
          <span className="hud-weather__deg tabular">
            {weather.tempC}°C
            <span className="hud-weather__f"> / {weather.tempF}°F</span>
          </span>
        </div>
      )}
      {weather && <span className="hud-weather__sep" />}
      <div className="hud-weather__loc">
        <span className="hud-weather__city truncate">
          {weather?.location || venue || "Live Ground"}
        </span>
        <span className="hud-weather__time tabular">
          {timeText} • {dateText}
        </span>
      </div>
    </div>
  );
}
