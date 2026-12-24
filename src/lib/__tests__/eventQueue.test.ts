import { describe, expect, it } from "vitest";
import {
  advanceBannerQueue,
  createEventQueueState,
  ingestSnapshot,
} from "../eventQueue";
import type { Snapshot } from "../../types/overlay";

function makeSnapshot(
  revision: number,
  runs: number,
  balls: number,
  triggers: NonNullable<Snapshot["overlay"]>["triggers"] = [],
  wickets = 0,
): Snapshot {
  return {
    id: 7,
    cup: 1,
    stage: "league",
    a: 1,
    b: 2,
    time: null,
    venue: "Ground",
    video: null,
    status: "live",
    revision,
    state: {
      innings: [
        {
          team: 1,
          field: 2,
          target: 0,
          superOver: false,
          started: true,
          runs,
          balls,
          wickets,
          extras: 0,
          freeHit: false,
          striker: 11,
          partner: 12,
          bowler: 21,
          bat: {},
          bowl: {},
          recent: [{ total: 0, balls }],
        },
      ],
    },
    overlay: {
      team: 1,
      teamName: "Lions",
      bowlingTeamName: "Tigers",
      runs,
      wickets,
      overs: `0.${balls}`,
      runRate: 0,
      requiredRate: null,
      event: { total: triggers.some((t) => t.type === "FOUR") ? 4 : 0, balls },
      triggers,
      freeHit: false,
      striker: 11,
      strikerName: "Aarav",
      partner: 12,
      partnerName: "Rohan",
      bowler: 21,
      bowlerName: "Vikram",
      target: 0,
      superOver: false,
    },
  };
}

describe("eventQueue", () => {
  it("does NOT replay celebration banners on initial connect/reconnect frame", () => {
    const q0 = createEventQueueState();
    const initial = makeSnapshot(10, 24, 6, [{ type: "FOUR", runs: 4 }]);
    const res = ingestSnapshot(q0, null, initial, true);
    expect(res.emittedBanners).toHaveLength(0);
    expect(res.state.activeBanner).toBeNull();
    expect(res.state.lastRevision).toBe(10);
  });

  it("ignores stale or duplicate revisions", () => {
    const q0 = createEventQueueState();
    const s1 = makeSnapshot(5, 10, 3);
    const r1 = ingestSnapshot(q0, null, s1, true);
    const sDup = makeSnapshot(5, 10, 3, [{ type: "SIX", runs: 6 }]);
    const r2 = ingestSnapshot(r1.state, s1, sDup, false);
    expect(r2.emittedBanners).toHaveLength(0);
    const sOld = makeSnapshot(4, 4, 2, [{ type: "FOUR", runs: 4 }]);
    const r3 = ingestSnapshot(r1.state, s1, sOld, false);
    expect(r3.emittedBanners).toHaveLength(0);
  });

  it("queues FOUR, SIX, WICKET, OVER_COMPLETE banners & popups in order", () => {
    const q0 = createEventQueueState();
    const s0 = makeSnapshot(1, 0, 0);
    const r0 = ingestSnapshot(q0, null, s0, true);

    const s1 = makeSnapshot(2, 4, 1, [{ type: "FOUR", runs: 4 }]);
    const r1 = ingestSnapshot(r0.state, s0, s1, false);
    expect(r1.state.activeBanner?.kind).toBe("FOUR");
    expect(r1.state.activePopup?.kind).toBe("BOUNDARY_BREAKDOWN");

    const s2 = makeSnapshot(
      3,
      10,
      2,
      [
        { type: "SIX", runs: 6 },
        { type: "OVER_COMPLETE", over: 1, runs: 10, wickets: 0 },
      ],
    );
    const r2 = ingestSnapshot(r1.state, s1, s2, false);
    expect(r2.state.activeBanner?.kind).toBe("FOUR");
    expect(r2.state.bannerQueue[0]?.kind).toBe("SIX");

    const next = advanceBannerQueue(r2.state);
    expect(next.activeBanner?.kind).toBe("SIX");
  });

  it("detects UNDO when revision rises while runs/balls roll back", () => {
    const q0 = createEventQueueState();
    const s1 = makeSnapshot(5, 14, 4, [{ type: "FOUR", runs: 4 }]);
    const r1 = ingestSnapshot(q0, null, s1, true);

    const sUndo = makeSnapshot(6, 10, 3, [{ type: "SIX", runs: 6 }]);
    const rUndo = ingestSnapshot(r1.state, s1, sUndo, false);
    expect(rUndo.isUndo).toBe(true);
    expect(rUndo.state.activeBanner?.kind).toBe("UNDO");
    expect(rUndo.state.bannerQueue).toHaveLength(0);
    expect(rUndo.state.activePopup).toBeNull();
  });
});
