import { describe, expect, it } from "vitest";
import { buildCommentaryLine } from "../commentary";
import type { Snapshot } from "../../types/overlay";

const MATCH: Snapshot = {
  id: 1,
  cup: 1,
  stage: "league",
  a: 1,
  b: 2,
  time: null,
  venue: "Oval",
  video: null,
  status: "live",
  revision: 4,
  state: {},
  overlay: {
    team: 1,
    teamName: "Lions",
    bowlingTeamName: "Tigers",
    runs: 44,
    wickets: 2,
    overs: "4.2",
    runRate: 10.15,
    requiredRate: null,
    event: null,
    triggers: [],
    freeHit: false,
    target: 0,
    superOver: false,
  },
};

describe("commentary", () => {
  it("builds natural lines including live score context for boundaries and wickets", () => {
    const four = buildCommentaryLine("FOUR", MATCH, "Aarav");
    expect(four).toContain("Lions are 44 for 2 after 4.2 overs");

    const wkt = buildCommentaryLine("WICKET", MATCH, "Aarav");
    expect(wkt).toContain("Aarav is out!");

    const undo = buildCommentaryLine("UNDO", MATCH);
    expect(undo.toLowerCase()).toContain("corrected");
  });
});
