import type { OverlayConfig, OverlayTheme, StageFit } from "../types/overlay";

const VALID_THEMES: OverlayTheme[] = [
  "innings-hq",
  "pro-dark",
  "royal-blue",
  "emerald-gold",
];

const VALID_FITS: StageFit[] = ["contain", "cover", "stretch"];

function deriveWsBaseUrl(apiBaseUrl: string): string {
  if (!apiBaseUrl) {
    if (typeof window === "undefined") return "";
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${window.location.host}`;
  }
  return apiBaseUrl
    .replace(/^http:\/\//i, "ws://")
    .replace(/^https:\/\//i, "wss://")
    .replace(/\/$/, "");
}

function parseOptionalNumber(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

export function parseOverlayConfig(
  pathname = typeof window !== "undefined" ? window.location.pathname : "/",
  search = typeof window !== "undefined" ? window.location.search : "",
): OverlayConfig {
  const params = new URLSearchParams(search);
  const pathMatch = /^\/overlay\/(\d+)\/?$/.exec(pathname);
  const queryMatchId = params.get("matchId")?.trim() || null;
  const matchId =
    pathMatch?.[1] ??
    (queryMatchId && /^\d+$/.test(queryMatchId) ? queryMatchId : null);

  const envApi =
    (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? "";
  const envWs =
    (import.meta.env.VITE_WS_BASE_URL as string | undefined)?.trim() ?? "";

  const apiBaseUrl = (params.get("api")?.trim() || envApi).replace(/\/$/, "");
  const wsBaseUrl = (
    params.get("ws")?.trim() ||
    envWs ||
    deriveWsBaseUrl(apiBaseUrl)
  ).replace(/\/$/, "");

  const rawTheme = params.get("theme") as OverlayTheme | null;
  const theme: OverlayTheme =
    rawTheme && VALID_THEMES.includes(rawTheme) ? rawTheme : "innings-hq";

  const rawFit = params.get("fit") as StageFit | null;
  const fit: StageFit =
    rawFit && VALID_FITS.includes(rawFit) ? rawFit : "contain";

  const bg = params.get("bg") === "demo" ? "demo" : "transparent";

  return {
    matchId,
    apiBaseUrl,
    wsBaseUrl,
    theme,
    fit,
    audio: params.get("audio") === "1",
    sfx: params.get("sfx") === "1",
    weather: params.get("weather") !== "0",
    lat: parseOptionalNumber(params.get("lat")),
    lon: parseOptionalNumber(params.get("lon")),
    ticker: params.get("ticker")?.trim() || undefined,
    bg,
    popups: params.get("popups") !== "0",
    paused: params.get("paused") === "1",
    forcedStage: params.get("stage")?.trim() || undefined,
  };
}

export function buildOverlayUrl(
  origin: string,
  opts: {
    matchId: string;
    api?: string;
    ws?: string;
    theme?: OverlayTheme;
    fit?: StageFit;
    audio?: boolean;
    sfx?: boolean;
    weather?: boolean;
    popups?: boolean;
    ticker?: string;
    bg?: "transparent" | "demo";
    lat?: string;
    lon?: string;
  },
): string {
  const base = `${origin.replace(/\/$/, "")}/overlay/${encodeURIComponent(opts.matchId || "1")}`;
  const params = new URLSearchParams();
  if (opts.api) params.set("api", opts.api.trim());
  if (opts.ws) params.set("ws", opts.ws.trim());
  if (opts.theme && opts.theme !== "innings-hq")
    params.set("theme", opts.theme);
  if (opts.fit && opts.fit !== "contain") params.set("fit", opts.fit);
  if (opts.audio) params.set("audio", "1");
  if (opts.sfx) params.set("sfx", "1");
  if (opts.weather === false) params.set("weather", "0");
  if (opts.popups === false) params.set("popups", "0");
  if (opts.ticker?.trim()) params.set("ticker", opts.ticker.trim());
  if (opts.bg === "demo") params.set("bg", "demo");
  if (opts.lat?.trim() && opts.lon?.trim()) {
    params.set("lat", opts.lat.trim());
    params.set("lon", opts.lon.trim());
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}
