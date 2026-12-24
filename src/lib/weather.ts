import type { WeatherInfo } from "../types/overlay";

const CACHE_TTL_MS = 15 * 60 * 1000;

function weatherCodeToMeta(code: number): { condition: string; icon: string } {
  if (code === 0) return { condition: "Clear", icon: "☀️" };
  if (code <= 2) return { condition: "Partly Cloudy", icon: "⛅" };
  if (code === 3) return { condition: "Overcast", icon: "☁️" };
  if (code <= 49) return { condition: "Hazy", icon: "🌫️" };
  if (code <= 67) return { condition: "Rain", icon: "🌧️" };
  if (code <= 77) return { condition: "Showers", icon: "🌦️" };
  if (code <= 82) return { condition: "Heavy Rain", icon: "🌧️" };
  return { condition: "Storm", icon: "⛈️" };
}

function readCache(key: string): WeatherInfo | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; data: WeatherInfo };
    if (Date.now() - parsed.ts < CACHE_TTL_MS) return parsed.data;
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCache(key: string, data: WeatherInfo): void {
  try {
    window.localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore storage errors
  }
}

export async function fetchVenueWeather(
  venue: string,
  lat?: number,
  lon?: number,
): Promise<WeatherInfo | null> {
  const cacheKey = `inhq_weather_${venue}_${lat ?? "g"}_${lon ?? "g"}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  try {
    let resolvedLat = lat;
    let resolvedLon = lon;
    let locationName = venue || "Live Ground";

    if (resolvedLat === undefined || resolvedLon === undefined) {
      if (!venue.trim()) return null;
      const q = encodeURIComponent(venue.split(",")[0].trim());
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${q}&count=1&format=json`,
      );
      if (!geoRes.ok) return null;
      const geoJson = (await geoRes.json()) as {
        results?: { latitude: number; longitude: number; name: string }[];
      };
      const first = geoJson.results?.[0];
      if (!first) return null;
      resolvedLat = first.latitude;
      resolvedLon = first.longitude;
      locationName = first.name || locationName;
    }

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${resolvedLat}&longitude=${resolvedLon}&current=temperature_2m,weather_code`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      current?: { temperature_2m: number; weather_code: number };
    };
    if (!data.current) return null;

    const tempC = Math.round(data.current.temperature_2m);
    const tempF = Math.round((data.current.temperature_2m * 9) / 5 + 32);
    const { condition, icon } = weatherCodeToMeta(data.current.weather_code);
    const info: WeatherInfo = { tempC, tempF, condition, icon, location: locationName };
    writeCache(cacheKey, info);
    return info;
  } catch {
    return null;
  }
}
