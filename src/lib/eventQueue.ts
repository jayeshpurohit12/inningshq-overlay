import type { BroadcastTrigger, Snapshot } from "../types/overlay";

export type OverlayBannerKind =
  | "FOUR"
  | "SIX"
  | "DOT"
  | "WICKET"
  | "FIFTY"
  | "HUNDRED"
  | "NEW_BATTER"
  | "UNDO";

export interface OverlayBannerItem {
  id: string;
  kind: OverlayBannerKind;
  title: string;
  subtitle: string;
  accent?: string;
  durationMs: number;
  playerName?: string;
  playerStats?: string;
}

export type ContextualPopupKind =
  | "BOUNDARY_BREAKDOWN"
  | "FALL_OF_WICKETS"
  | "OVER_COMPLETE";

export interface ContextualPopupItem {
  id: string;
  kind: ContextualPopupKind;
  overNumber?: number;
  overRuns?: number;
  overWickets?: number;
  durationMs: number;
}

export interface EventQueueState {
  lastRevision: number;
  lastMatchId: number | null;
  activeBanner: OverlayBannerItem | null;
  bannerQueue: OverlayBannerItem[];
  activePopup: ContextualPopupItem | null;
  popupQueue: ContextualPopupItem[];
}

export function createEventQueueState(): EventQueueState {
  return {
    lastRevision: -1,
    lastMatchId: null,
    activeBanner: null,
    bannerQueue: [],
    activePopup: null,
    popupQueue: [],
  };
}

function getTotals(match: Snapshot | null): { balls: number; runs: number; wickets: number } {
  const innings = match?.state.innings ?? [];
  return innings.reduce(
    (acc, inn) => ({
      balls: acc.balls + inn.balls,
      runs: acc.runs + inn.runs,
      wickets: acc.wickets + inn.wickets,
    }),
    { balls: 0, runs: 0, wickets: 0 },
  );
}

export function detectUndo(prev: Snapshot | null, next: Snapshot): boolean {
  if (!prev || prev.id !== next.id) return false;
  if (next.revision <= prev.revision) return false;
  const p = getTotals(prev);
  const n = getTotals(next);
  if (n.balls < p.balls || n.runs < p.runs || n.wickets < p.wickets) return true;
  if ((prev.state.innings?.length ?? 0) > (next.state.innings?.length ?? 0)) return true;
  return false;
}

function formatWicketLabel(kind: string): string {
  switch (kind) {
    case "caught":
      return "CAUGHT";
    case "bowled":
      return "BOWLED";
    case "lbw":
      return "LBW";
    case "stumped":
      return "STUMPED";
    case "runOut":
      return "RUN OUT";
    case "hitWicket":
      return "HIT WICKET";
    default:
      return "OUT";
  }
}

export interface IngestResult {
  state: EventQueueState;
  emittedBanners: OverlayBannerItem[];
  emittedPopups: ContextualPopupItem[];
  isUndo: boolean;
}

export function ingestSnapshot(
  current: EventQueueState,
  prevMatch: Snapshot | null,
  nextMatch: Snapshot,
  isInitial: boolean,
  enablePopups = true,
): IngestResult {
  // New match ID resets dedupe state
  const sameMatch = current.lastMatchId === nextMatch.id;
  if (sameMatch && nextMatch.revision <= current.lastRevision) {
    return { state: current, emittedBanners: [], emittedPopups: [], isUndo: false };
  }

  // On initial connect / reconnect, seed revision WITHOUT replaying stale celebration banners!
  if (isInitial || !sameMatch) {
    return {
      state: {
        ...createEventQueueState(),
        lastMatchId: nextMatch.id,
        lastRevision: nextMatch.revision,
      },
      emittedBanners: [],
      emittedPopups: [],
      isUndo: false,
    };
  }

  const emittedBanners: OverlayBannerItem[] = [];
  const emittedPopups: ContextualPopupItem[] = [];
  const rev = nextMatch.revision;

  if (detectUndo(prevMatch, nextMatch)) {
    const undoBanner: OverlayBannerItem = {
      id: `${nextMatch.id}-${rev}-undo`,
      kind: "UNDO",
      title: "SCORE UPDATED",
      subtitle: "Umpire rolled back the previous entry",
      durationMs: 3200,
    };
    emittedBanners.push(undoBanner);
    return {
      state: {
        lastMatchId: nextMatch.id,
        lastRevision: rev,
        activeBanner: undoBanner,
        bannerQueue: [],
        activePopup: null,
        popupQueue: [],
      },
      emittedBanners,
      emittedPopups,
      isUndo: true,
    };
  }

  const ov = nextMatch.overlay;
  const triggers: BroadcastTrigger[] = ov?.triggers ?? [];
  const strikerName = ov?.strikerName;

  for (const t of triggers) {
    if (t.type === "FOUR") {
      emittedBanners.push({
        id: `${nextMatch.id}-${rev}-four`,
        kind: "FOUR",
        title: "FOUR!",
        subtitle: "CRACKING BOUNDARY TO THE FENCE",
        playerName: strikerName,
        durationMs: 3600,
      });
      if (enablePopups) {
        emittedPopups.push({
          id: `${nextMatch.id}-${rev}-pop-bnd`,
          kind: "BOUNDARY_BREAKDOWN",
          durationMs: 4500,
        });
      }
    } else if (t.type === "SIX") {
      emittedBanners.push({
        id: `${nextMatch.id}-${rev}-six`,
        kind: "SIX",
        title: "SIX — MAXIMUM!",
        subtitle: "CLEARS THE BOUNDARY ROPE",
        playerName: strikerName,
        durationMs: 4200,
      });
      if (enablePopups) {
        emittedPopups.push({
          id: `${nextMatch.id}-${rev}-pop-bnd6`,
          kind: "BOUNDARY_BREAKDOWN",
          durationMs: 4500,
        });
      }
    } else if (t.type === "WICKET") {
      const subParts = [formatWicketLabel(t.kind)];
      if (t.fielderName) subParts.push(`BY ${t.fielderName.toUpperCase()}`);
      emittedBanners.push({
        id: `${nextMatch.id}-${rev}-wkt`,
        kind: "WICKET",
        title: "OUT — WICKET!",
        subtitle: subParts.join(" • "),
        playerName: t.dismissedName ?? strikerName,
        durationMs: 4600,
      });
      if (enablePopups) {
        emittedPopups.push({
          id: `${nextMatch.id}-${rev}-pop-fow`,
          kind: "FALL_OF_WICKETS",
          durationMs: 5200,
        });
      }
    } else if (t.type === "FIFTY" || t.type === "HUNDRED") {
      emittedBanners.push({
        id: `${nextMatch.id}-${rev}-${t.type}`,
        kind: t.type,
        title: t.type === "HUNDRED" ? "CENTURY — 100!" : "HALF CENTURY — 50!",
        subtitle: t.playerName ? `${t.playerName.toUpperCase()} REACHES MILESTONE` : "MILESTONE REACHED",
        playerName: t.playerName,
        durationMs: 4800,
      });
    } else if (t.type === "NEW_BATTER") {
      emittedBanners.push({
        id: `${nextMatch.id}-${rev}-newbat`,
        kind: "NEW_BATTER",
        title: "NEW BATTER",
        subtitle: "WALKING TO THE CREASE",
        playerName: t.playerName,
        durationMs: 3200,
      });
    } else if (t.type === "OVER_COMPLETE" && enablePopups) {
      emittedPopups.push({
        id: `${nextMatch.id}-${rev}-over-${t.over}`,
        kind: "OVER_COMPLETE",
        overNumber: t.over,
        overRuns: t.runs,
        overWickets: t.wickets,
        durationMs: 5400,
      });
    }
  }

  // Subtle dot-ball pulse only if a clean legal dot ball occurred with no higher-priority triggers
  if (
    emittedBanners.length === 0 &&
    ov?.event &&
    !ov.event.extra &&
    !ov.event.wicket &&
    ov.event.total === 0 &&
    (prevMatch?.overlay?.event?.balls ?? -1) !== ov.event.balls
  ) {
    emittedBanners.push({
      id: `${nextMatch.id}-${rev}-dot`,
      kind: "DOT",
      title: "DOT BALL",
      subtitle: ov.bowlerName ? `Kept quiet by ${ov.bowlerName}` : "No run",
      durationMs: 2200,
    });
  }

  let nextActiveBanner = current.activeBanner;
  const nextBannerQueue = [...current.bannerQueue];
  for (const item of emittedBanners) {
    if (!nextActiveBanner) nextActiveBanner = item;
    else nextBannerQueue.push(item);
  }

  let nextActivePopup = current.activePopup;
  const nextPopupQueue = [...current.popupQueue];
  for (const item of emittedPopups) {
    if (!nextActivePopup) nextActivePopup = item;
    else nextPopupQueue.push(item);
  }

  return {
    state: {
      lastMatchId: nextMatch.id,
      lastRevision: rev,
      activeBanner: nextActiveBanner,
      bannerQueue: nextBannerQueue,
      activePopup: nextActivePopup,
      popupQueue: nextPopupQueue,
    },
    emittedBanners,
    emittedPopups,
    isUndo: false,
  };
}

export function advanceBannerQueue(state: EventQueueState): EventQueueState {
  const [next, ...rest] = state.bannerQueue;
  return {
    ...state,
    activeBanner: next ?? null,
    bannerQueue: rest,
  };
}

export function advancePopupQueue(state: EventQueueState): EventQueueState {
  const [next, ...rest] = state.popupQueue;
  return {
    ...state,
    activePopup: next ?? null,
    popupQueue: rest,
  };
}
