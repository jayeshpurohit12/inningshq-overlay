import { useMemo, useState } from "react";
import { buildOverlayUrl } from "../lib/config";
import {
  applySimAction,
  createScenarioPayload,
  type SimAction,
} from "../lib/simulator";
import type { OverlayConfig, OverlayTheme, StageFit } from "../types/overlay";
import { OverlayView } from "./OverlayPage";

const VIEWPORT_PRESETS: { label: string; w: number; h: number }[] = [
  { label: "1920×1080 (Full HD)", w: 1920, h: 1080 },
  { label: "1280×720 (HD)", w: 1280, h: 720 },
  { label: "2560×1080 (Ultrawide)", w: 2560, h: 1080 },
  { label: "844×390 (Phone Land.)", w: 844, h: 390 },
  { label: "390×844 (Phone Port.)", w: 390, h: 844 },
];

export function StudioPage({
  initialConfig,
}: {
  initialConfig: OverlayConfig;
}) {
  const [matchId, setMatchId] = useState(initialConfig.matchId ?? "1");
  const [apiUrl, setApiUrl] = useState(initialConfig.apiBaseUrl);
  const [theme, setTheme] = useState<OverlayTheme>(initialConfig.theme);
  const [fit, setFit] = useState<StageFit>(initialConfig.fit);
  const [audio, setAudio] = useState(false);
  const [sfx, setSfx] = useState(false);
  const [weather, setWeather] = useState(true);
  const [popups, setPopups] = useState(true);
  const [ticker, setTicker] = useState(
    "NEXT MATCH AT 4:30 PM • STREAMED LIVE ON YOUTUBE",
  );
  const [longNames, setLongNames] = useState(false);
  const [copied, setCopied] = useState(false);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [payload, setPayload] = useState(() =>
    createScenarioPayload("live", false),
  );
  const [forcedBanner, setForcedBanner] = useState<
    "FOUR" | "SIX" | "WICKET" | "FIFTY" | "UNDO" | null
  >(null);
  const [forcedPopup, setForcedPopup] = useState<
    "BOUNDARY_BREAKDOWN" | "FALL_OF_WICKETS" | "OVER_COMPLETE" | null
  >(null);

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:5175";

  const generatedUrl = useMemo(
    () =>
      buildOverlayUrl(origin, {
        matchId,
        api:
          apiUrl.trim() && apiUrl.trim() !== initialConfig.apiBaseUrl
            ? apiUrl
            : undefined,
        theme,
        fit,
        audio,
        sfx,
        weather,
        popups,
        ticker,
      }),
    [
      origin,
      matchId,
      apiUrl,
      initialConfig.apiBaseUrl,
      theme,
      fit,
      audio,
      sfx,
      weather,
      popups,
      ticker,
    ],
  );

  const previewConfig: OverlayConfig = {
    matchId,
    apiBaseUrl: apiUrl,
    wsBaseUrl: "",
    theme,
    fit,
    audio,
    sfx,
    weather,
    ticker,
    bg: "demo",
    popups,
  };

  const preset = VIEWPORT_PRESETS[previewIdx] ?? VIEWPORT_PRESETS[0];

  const handleSim = (action: SimAction) => {
    setForcedBanner(null);
    setForcedPopup(null);
    setPayload((cur) => applySimAction(cur, action));
  };

  const jumpScenario = (
    scenario: "prematch" | "live" | "break" | "postmatch",
  ) => {
    setForcedBanner(null);
    setForcedPopup(null);
    setPayload(createScenarioPayload(scenario, longNames));
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="studio-shell">
      <header className="studio-header">
        <div>
          <h1 className="studio-title font-display">
            INNINGS HQ <span>BROADCAST OVERLAY STUDIO</span>
          </h1>
          <p className="studio-sub">
            Zero-resize 1920×1080 overlay powered by Innings HQ WebSockets —
            ready for OBS Studio &amp; PRISM Live mobile.
          </p>
        </div>
        <div className="studio-header-actions">
          <a
            href={`${generatedUrl}${generatedUrl.includes("?") ? "&" : "?"}bg=demo`}
            target="_blank"
            rel="noreferrer"
            className="st-btn st-btn--ghost"
          >
            Open Live Route ↗
          </a>
        </div>
      </header>

      <div className="studio-layout">
        <div className="studio-stage-panel">
          <div className="studio-viewport-bar">
            {VIEWPORT_PRESETS.map((p, idx) => (
              <button
                key={p.label}
                type="button"
                className={`st-chip ${idx === previewIdx ? "st-chip--active" : ""}`}
                onClick={() => setPreviewIdx(idx)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="studio-preview-well">
            <div
              className="studio-preview-frame"
              style={{
                aspectRatio: `${preset.w} / ${preset.h}`,
                maxHeight: preset.h > preset.w ? "560px" : "100%",
              }}
            >
              <OverlayView
                config={previewConfig}
                externalPayload={payload}
                externalConnection="live"
                forcedBannerKind={forcedBanner}
                forcedPopupKind={forcedPopup}
              />
            </div>
          </div>

          <div className="studio-url-box">
            <label className="st-label">
              OBS / PRISM Live Browser Source URL (transparent background)
            </label>
            <div className="st-url-row">
              <input
                type="text"
                readOnly
                value={generatedUrl}
                className="st-input st-input--mono"
              />
              <button
                type="button"
                className="st-btn st-btn--accent"
                onClick={copyUrl}
              >
                {copied ? "Copied!" : "Copy URL"}
              </button>
            </div>
          </div>
        </div>

        <aside className="studio-controls">
          <section className="st-section">
            <h2 className="st-section__title">Match Simulator</h2>
            <div className="st-grid-4">
              {(
                [
                  "0",
                  "1",
                  "2",
                  "3",
                  "4",
                  "6",
                  "WD",
                  "NB",
                  "W",
                  "FIFTY",
                  "UNDO",
                ] as SimAction[]
              ).map((a) => (
                <button
                  key={a}
                  type="button"
                  className={`st-btn ${
                    a === "4"
                      ? "st-btn--four"
                      : a === "6"
                        ? "st-btn--six"
                        : a === "W"
                          ? "st-btn--wkt"
                          : ""
                  }`}
                  onClick={() => handleSim(a)}
                >
                  {a}
                </button>
              ))}
            </div>
          </section>

          <section className="st-section">
            <h2 className="st-section__title">Match Phase</h2>
            <div className="st-grid-2">
              <button
                type="button"
                className="st-btn"
                onClick={() => jumpScenario("prematch")}
              >
                Pre-Match
              </button>
              <button
                type="button"
                className="st-btn"
                onClick={() => jumpScenario("live")}
              >
                Live Match
              </button>
              <button
                type="button"
                className="st-btn"
                onClick={() => jumpScenario("break")}
              >
                Innings Break
              </button>
              <button
                type="button"
                className="st-btn"
                onClick={() => jumpScenario("postmatch")}
              >
                Post-Match
              </button>
            </div>
          </section>

          <section className="st-section">
            <h2 className="st-section__title">Director Quick Triggers</h2>
            <div className="st-grid-2">
              <button
                type="button"
                className="st-btn"
                onClick={() => {
                  setForcedBanner((b) => (b === "FOUR" ? null : "FOUR"));
                  setForcedPopup(null);
                }}
              >
                Pin FOUR Banner
              </button>
              <button
                type="button"
                className="st-btn"
                onClick={() => {
                  setForcedBanner((b) => (b === "SIX" ? null : "SIX"));
                  setForcedPopup(null);
                }}
              >
                Pin SIX Banner
              </button>
              <button
                type="button"
                className="st-btn"
                onClick={() => {
                  setForcedBanner((b) => (b === "WICKET" ? null : "WICKET"));
                  setForcedPopup("FALL_OF_WICKETS");
                }}
              >
                Pin WICKET + FOW
              </button>
              <button
                type="button"
                className="st-btn"
                onClick={() => {
                  setForcedBanner(null);
                  setForcedPopup((p) =>
                    p === "OVER_COMPLETE" ? null : "OVER_COMPLETE",
                  );
                }}
              >
                Over Summary
              </button>
            </div>
          </section>

          <section className="st-section">
            <h2 className="st-section__title">Stream Settings</h2>
            <div className="st-field">
              <label className="st-label">Match ID</label>
              <input
                type="text"
                value={matchId}
                onChange={(e) => setMatchId(e.target.value)}
                className="st-input"
              />
            </div>
            <div className="st-field">
              <label className="st-label">Backend API Base URL</label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="https://your-backend.example.com"
                className="st-input"
              />
            </div>
            <div className="st-grid-2">
              <div className="st-field">
                <label className="st-label">Theme</label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as OverlayTheme)}
                  className="st-input"
                >
                  <option value="innings-hq">Innings HQ</option>
                  <option value="pro-dark">Pro Dark</option>
                  <option value="royal-blue">Royal Blue</option>
                  <option value="emerald-gold">Emerald Gold</option>
                </select>
              </div>
              <div className="st-field">
                <label className="st-label">Resize Fit</label>
                <select
                  value={fit}
                  onChange={(e) => setFit(e.target.value as StageFit)}
                  className="st-input"
                >
                  <option value="contain">Contain (No Clip)</option>
                  <option value="cover">Cover</option>
                  <option value="stretch">Stretch</option>
                </select>
              </div>
            </div>
            <div className="st-field">
              <label className="st-label">Custom Ticker Text</label>
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                className="st-input"
              />
            </div>
            <div className="st-toggles">
              <label className="st-check">
                <input
                  type="checkbox"
                  checked={weather}
                  onChange={(e) => setWeather(e.target.checked)}
                />
                Weather pill
              </label>
              <label className="st-check">
                <input
                  type="checkbox"
                  checked={popups}
                  onChange={(e) => setPopups(e.target.checked)}
                />
                Auto popups
              </label>
              <label className="st-check">
                <input
                  type="checkbox"
                  checked={audio}
                  onChange={(e) => setAudio(e.target.checked)}
                />
                TTS Voice
              </label>
              <label className="st-check">
                <input
                  type="checkbox"
                  checked={sfx}
                  onChange={(e) => setSfx(e.target.checked)}
                />
                SFX Stingers
              </label>
              <label className="st-check">
                <input
                  type="checkbox"
                  checked={longNames}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setLongNames(checked);
                    setPayload(createScenarioPayload("live", checked));
                  }}
                />
                Long-name stress test
              </label>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
