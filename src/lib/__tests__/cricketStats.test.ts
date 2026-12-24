import { describe, expect, it } from "vitest";
import {
  classifyDeliveryPill,
  deriveMatchView,
  formatDismissal,
  formatOvers,
  resolveMatchPhase,
  shortTeamCode,
} from "../cricketStats";
import type { OverlayMeta, Snapshot } from "../../types/overlay";

const META: OverlayMeta = {
  cup: {
    id: 1,
    name: "Innings HQ Champions Cup",
    venue: "Wankhede",
    logo: null,
    overs: 10,
    size: 6,
    format: "top4",
    ballType: "tennis",
    pointsPerWin: 2,
  },
  teams: [
    { id: 10, name: "Royal Strikers", icon: "" },
    { id: 20, name: "Metro Thunder", icon: "" },
  ],
  players: [
    { id: 1, team: 10, name: "Aarav Sharma", role: "captain" },
    { id: 2, team: 10, name: "Rohan Verma", role: "vice" },
    { id: 3, team: 10, name: "Kabir Singh", role: "player" },
    { id: 4, team: 20, name: "Vikram Rao", role: "captain" },
    { id: 5, team: 20, name: "Siddharth Nair", role: "vice" },
  ],
  standings: [],
};

describe("cricketStats", () => {
  it("formats overs and short team codes", () => {
    expect(formatOvers(0)).toBe("0.0");
    expect(formatOvers(10)).toBe("1.4");
    expect(formatOvers(60)).toBe("10.0");
    expect(shortTeamCode("Royal Strikers")).toBe("RS");
    expect(shortTeamCode("Lions")).toBe("LIO");
  });

  it("classifies ball pills accurately", () => {
    expect(classifyDeliveryPill({ total: 0, balls: 1 }, 0).kind).toBe("dot");
    expect(classifyDeliveryPill({ total: 4, batRuns: 4, balls: 2 }, 1).kind).toBe("four");
    expect(classifyDeliveryPill({ total: 6, batRuns: 6, balls: 3 }, 2).kind).toBe("six");
    expect(classifyDeliveryPill({ total: 1, extra: "wide", balls: 3 }, 3).label).toBe("WD");
    expect(classifyDeliveryPill({ total: 0, wicket: "caught", balls: 4 }, 4).kind).toBe("wicket");
    expect(classifyDeliveryPill({ total: 5, batRuns: 4, extra: "noBall", balls: 4 }, 5).label).toBe("5NB");
  });

  it("formats dismissals", () => {
    expect(formatDismissal("caught", "Vikram", "Sid")).toBe("c Sid b Vikram");
    expect(formatDismissal("bowled", "Vikram")).toBe("b Vikram");
    expect(formatDismissal("runOut", "Vikram", "Sid")).toBe("run out (Sid)");
  });

  it("derives 2nd innings chase equation, CRR, RRR, projected score, and phase", () => {
    const match: Snapshot = {
      id: 100,
      cup: 1,
      stage: "league",
      a: 10,
      b: 20,
      time: null,
      venue: "Wankhede",
      video: null,
      status: "live",
      revision: 12,
      state: {
        toss: { type: "toss", winner: 10, choice: "bat" },
        innings: [
          {
            team: 10,
            field: 20,
            target: 0,
            superOver: false,
            started: true,
            closed: true,
            runs: 100,
            balls: 60,
            wickets: 3,
            extras: 6,
            freeHit: false,
            bat: { 1: { runs: 54, balls: 30, fours: 5, sixes: 3 } },
            bowl: { 4: { runs: 40, balls: 24, wickets: 2 } },
            recent: [],
          },
          {
            team: 20,
            field: 10,
            target: 101,
            superOver: false,
            started: true,
            runs: 41,
            balls: 24,
            wickets: 1,
            extras: 2,
            freeHit: false,
            striker: 4,
            partner: 5,
            bowler: 3,
            bat: {
              4: { runs: 22, balls: 14, fours: 2, sixes: 1 },
              5: { runs: 17, balls: 10, fours: 2, sixes: 0 },
            },
            bowl: {
              3: { runs: 18, balls: 12, wickets: 1 },
            },
            recent: [
              { total: 4, batRuns: 4, balls: 22 },
              { total: 0, balls: 23 },
              { total: 6, batRuns: 6, balls: 24, overCompleted: 4 },
            ],
          },
        ],
      },
    };

    expect(resolveMatchPhase(match)).toBe("LIVE_INN2");
    const view = deriveMatchView(match, META, "Final at 6 PM");
    expect(view.phase).toBe("LIVE_INN2");
    expect(view.runs).toBe(41);
    expect(view.oversText).toBe("4.0");
    expect(view.ballsLeft).toBe(36);
    expect(view.crr).toBe(10.25);
    expect(view.chase?.runsNeeded).toBe(60);
    expect(view.chase?.rrr).toBe(10);
    expect(view.chase?.summary).toBe("NEED 60 FROM 36 BALLS");
    expect(view.boundaries.innFours).toBe(4);
    expect(view.boundaries.totalFours).toBe(9);
    expect(view.boundaries.totalSixes).toBe(4);
    expect(view.currentOverNumber).toBe(4);
    expect(view.currentOverBalls).toHaveLength(3);
    expect(view.thisOverRuns).toBe(10);
    expect(view.tickerItems.some((t) => t.includes("FINAL AT 6 PM"))).toBe(true);
  });
});
