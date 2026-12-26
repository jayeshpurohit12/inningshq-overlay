import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { OverlayStage } from "../components/OverlayStage";
import { ConnectionPill } from "../components/hud/ConnectionPill";
import { Scorebug } from "../components/hud/Scorebug";
import { Ticker } from "../components/hud/Ticker";
import { TopBrandBadge } from "../components/hud/TopBrandBadge";
import { WeatherPill } from "../components/hud/WeatherPill";
import { ContextualPopup } from "../components/overlays/ContextualPopup";
import { EventBanner } from "../components/overlays/EventBanner";
import { InningsBreakCarousel } from "../components/overlays/InningsBreakCarousel";
import { PostMatchPresentation } from "../components/overlays/PostMatchPresentation";
import { PreMatchView } from "../components/overlays/PreMatchView";
import { StreamPausedOverlay } from "../components/overlays/StreamPausedOverlay";
import {
  buildCommentaryLine,
  playBroadcastStinger,
  speakCommentary,
} from "../lib/commentary";
import { deriveMatchView } from "../lib/cricketStats";
import {
  advanceBannerQueue,
  advancePopupQueue,
  createEventQueueState,
  ingestSnapshot,
  type EventQueueState,
} from "../lib/eventQueue";
import { useOverlaySocket } from "../lib/useOverlaySocket";
import { fetchVenueWeather } from "../lib/weather";
import type {
  ConnectionState,
  OverlayConfig,
  OverlayPayload,
  Snapshot,
  WeatherInfo,
} from "../types/overlay";

interface OverlayViewProps {
  config: OverlayConfig;
  externalPayload?: OverlayPayload | null;
  externalConnection?: ConnectionState;
  forcedBannerKind?: "FOUR" | "SIX" | "WICKET" | "FIFTY" | "UNDO" | null;
  forcedPopupKind?:
    | "BOUNDARY_BREAKDOWN"
    | "FALL_OF_WICKETS"
    | "OVER_COMPLETE"
    | null;
  forcedSlide?: number;
}

export function OverlayView({
  config,
  externalPayload,
  externalConnection,
  forcedBannerKind = null,
  forcedPopupKind = null,
  forcedSlide,
}: OverlayViewProps) {
  const [queueState, setQueueState] = useState<EventQueueState>(() =>
    createEventQueueState(),
  );
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [streamPaused, setStreamPaused] = useState<boolean>(
    Boolean(config.paused),
  );
  const prevMatchRef = useRef<Snapshot | null>(null);

  useEffect(() => {
    setStreamPaused(Boolean(config.paused));
  }, [config.paused]);

  useEffect(() => {
    const onPauseEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ paused?: boolean }>).detail;
      if (typeof detail?.paused === "boolean") {
        setStreamPaused(detail.paused);
      }
    };
    window.addEventListener("inningshq:pause", onPauseEvent);
    return () => window.removeEventListener("inningshq:pause", onPauseEvent);
  }, []);

  const handleSnapshot = useCallback(
    (nextPayload: OverlayPayload, isInitial: boolean) => {
      const prev = prevMatchRef.current;
      prevMatchRef.current = nextPayload.match;

      setQueueState((cur) => {
        const result = ingestSnapshot(
          cur,
          prev,
          nextPayload.match,
          isInitial,
          config.popups,
        );
        const topBanner = result.emittedBanners[0];
        if (topBanner && !isInitial) {
          if (config.audio) {
            speakCommentary(
              buildCommentaryLine(
                topBanner.kind,
                nextPayload.match,
                topBanner.playerName,
              ),
              true,
            );
          }
          if (config.sfx) {
            if (topBanner.kind === "FOUR") playBroadcastStinger("FOUR", true);
            else if (topBanner.kind === "SIX")
              playBroadcastStinger("SIX", true);
            else if (topBanner.kind === "WICKET")
              playBroadcastStinger("WICKET", true);
            else if (topBanner.kind === "FIFTY" || topBanner.kind === "HUNDRED")
              playBroadcastStinger("MILESTONE", true);
          }
        } else if (
          result.emittedPopups.some((p) => p.kind === "OVER_COMPLETE") &&
          !isInitial &&
          config.sfx
        ) {
          playBroadcastStinger("OVER_COMPLETE", true);
        }
        return result.state;
      });
    },
    [config.audio, config.sfx, config.popups],
  );

  const socket = useOverlaySocket({
    matchId: externalPayload ? null : config.matchId,
    apiBaseUrl: config.apiBaseUrl,
    wsBaseUrl: config.wsBaseUrl,
    enabled: !externalPayload && Boolean(config.matchId),
    onSnapshot: handleSnapshot,
  });

  const payload = externalPayload ?? socket.payload;
  const connection = externalConnection ?? socket.connection;

  // Feed external (simulator) updates into the same deduplicating event queue
  useEffect(() => {
    if (!externalPayload) return;
    const isInitial = prevMatchRef.current === null;
    handleSnapshot(externalPayload, isInitial);
  }, [externalPayload, handleSnapshot]);

  // Auto-dismiss active banner
  useEffect(() => {
    if (!queueState.activeBanner) return;
    const timer = window.setTimeout(
      () => setQueueState((s) => advanceBannerQueue(s)),
      queueState.activeBanner.durationMs,
    );
    return () => window.clearTimeout(timer);
  }, [queueState.activeBanner]);

  // Auto-dismiss active contextual popup
  useEffect(() => {
    if (!queueState.activePopup) return;
    const timer = window.setTimeout(
      () => setQueueState((s) => advancePopupQueue(s)),
      queueState.activePopup.durationMs,
    );
    return () => window.clearTimeout(timer);
  }, [queueState.activePopup]);

  // Fetch venue weather once (15-min localStorage cache)
  const venue = payload?.match.venue || payload?.meta.cup.venue || "";
  useEffect(() => {
    if (!config.weather || !venue) return;
    let active = true;
    void fetchVenueWeather(venue, config.lat, config.lon).then((info) => {
      if (active && info) setWeather(info);
    });
    return () => {
      active = false;
    };
  }, [config.weather, venue, config.lat, config.lon]);

  const view = useMemo(
    () =>
      payload
        ? deriveMatchView(payload.match, payload.meta, config.ticker)
        : null,
    [payload, config.ticker],
  );

  const activeBanner = forcedBannerKind
    ? {
        id: `forced-${forcedBannerKind}`,
        kind: forcedBannerKind,
        title:
          forcedBannerKind === "FOUR"
            ? "FOUR!"
            : forcedBannerKind === "SIX"
              ? "SIX — MAXIMUM!"
              : forcedBannerKind === "WICKET"
                ? "OUT — WICKET!"
                : forcedBannerKind === "FIFTY"
                  ? "HALF CENTURY — 50!"
                  : "SCORE UPDATED",
        subtitle:
          forcedBannerKind === "WICKET"
            ? "CAUGHT • BY VIKRAM RAO"
            : forcedBannerKind === "UNDO"
              ? "Umpire rolled back the previous entry"
              : "INNINGS HQ BROADCAST EVENT",
        playerName: view?.striker?.name ?? "Aarav Sharma",
        durationMs: 4000,
      }
    : queueState.activeBanner;

  const activePopup = forcedPopupKind
    ? {
        id: `forced-pop-${forcedPopupKind}`,
        kind: forcedPopupKind,
        overNumber: view?.currentOverNumber ?? 3,
        overRuns: view?.thisOverRuns ?? 11,
        overWickets: view?.thisOverWickets ?? 1,
        durationMs: 5000,
      }
    : queueState.activePopup;

  return (
    <OverlayStage fit={config.fit} bg={config.bg} theme={config.theme}>
      {payload && view ? (
        <>
          <TopBrandBadge
            cupName={payload.meta.cup.name}
            cupLogo={payload.meta.cup.logo}
            stage={payload.match.stage}
            isLive={view.phase === "LIVE_INN1" || view.phase === "LIVE_INN2"}
          />

          <WeatherPill
            weather={weather}
            venue={venue}
            visible={config.weather}
          />

          <ConnectionPill state={connection} error={socket.error} />

          {view.phase === "PRE_MATCH" && (
            <PreMatchView
              match={payload.match}
              meta={payload.meta}
              view={view}
              weather={weather}
            />
          )}

          {(view.phase === "LIVE_INN1" || view.phase === "LIVE_INN2") && (
            <>
              <EventBanner banner={activeBanner} />
              <ContextualPopup popup={activePopup} view={view} />
              <Scorebug view={view} />
              <Ticker items={view.tickerItems} />
            </>
          )}

          {view.phase === "INNINGS_BREAK" && (
            <InningsBreakCarousel
              view={view}
              meta={payload.meta}
              forcedSlide={forcedSlide}
            />
          )}

          {view.phase === "POST_MATCH" && (
            <PostMatchPresentation
              match={payload.match}
              meta={payload.meta}
              view={view}
              forcedSlide={forcedSlide}
            />
          )}
        </>
      ) : (
        <ConnectionPill
          state={connection}
          error={
            socket.error ??
            (!config.matchId ? "Missing matchId parameter" : null)
          }
        />
      )}

      <StreamPausedOverlay
        visible={streamPaused}
        view={view}
        meta={payload?.meta ?? null}
        stage={payload?.match.stage}
      />
    </OverlayStage>
  );
}

export function OverlayPage({ config }: { config: OverlayConfig }) {
  return <OverlayView config={config} />;
}
