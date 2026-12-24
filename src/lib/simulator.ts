import type {
  Awards,
  BroadcastTrigger,
  Innings,
  OverlayMeta,
  OverlayPayload,
  RecentDelivery,
  Snapshot,
} from "../types/overlay";

export type SimAction =
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "6"
  | "WD"
  | "NB"
  | "W"
  | "FIFTY"
  | "UNDO";

export function createDemoMeta(longNames = false): OverlayMeta {
  return {
    cup: {
      id: 99,
      name: longNames
        ? "Innings HQ International Champions Premier Super Cup 2026"
        : "Innings HQ Champions Cup 2026",
      venue: longNames
        ? "Chhatrapati Shivaji Maharaj Cricket Stadium, Mumbai"
        : "Wankhede Stadium, Mumbai",
      logo: null,
      overs: 6,
      size: 6,
      format: "top4",
      ballType: "tennis",
      pointsPerWin: 2,
    },
    teams: [
      {
        id: 101,
        name: longNames ? "Mumbai Royal Lightning Strikers XI" : "Royal Strikers",
        icon: "",
      },
      {
        id: 102,
        name: longNames ? "Bangalore Metro Super Thunderbolts XI" : "Metro Thunder",
        icon: "",
      },
    ],
    players: [
      {
        id: 1,
        team: 101,
        name: longNames ? "Aaravindhan Subramanian Sharma" : "Aarav Sharma",
        role: "captain",
      },
      {
        id: 2,
        team: 101,
        name: longNames ? "Rohanendra Kumar Verma Jr." : "Rohan Verma",
        role: "vice",
      },
      { id: 3, team: 101, name: "Kabir Singh", role: "player" },
      { id: 4, team: 101, name: "Dev Patel", role: "player" },
      { id: 5, team: 101, name: "Arjun Mehta", role: "player" },
      { id: 6, team: 101, name: "Karan Joshi", role: "player" },
      {
        id: 11,
        team: 102,
        name: longNames ? "Vikramaditya Narayanan Rao" : "Vikram Rao",
        role: "captain",
      },
      {
        id: 12,
        team: 102,
        name: longNames ? "Siddhartha Krishnamurthy Nair" : "Siddharth Nair",
        role: "vice",
      },
      { id: 13, team: 102, name: "Pranav Kulkarni", role: "player" },
      { id: 14, team: 102, name: "Nikhil Desai", role: "player" },
      { id: 15, team: 102, name: "Harshvardhan Gill", role: "player" },
      { id: 16, team: 102, name: "Raghav Iyer", role: "player" },
    ],
    standings: [
      {
        id: 101,
        name: longNames ? "Mumbai Royal Lightning Strikers XI" : "Royal Strikers",
        played: 3,
        won: 2,
        lost: 1,
        points: 4,
        forRuns: 248,
        against: 215,
        faced: 108,
        bowled: 108,
        nrr: 1.83,
        qualification: "qualified",
      },
      {
        id: 102,
        name: longNames ? "Bangalore Metro Super Thunderbolts XI" : "Metro Thunder",
        played: 3,
        won: 2,
        lost: 1,
        points: 4,
        forRuns: 230,
        against: 210,
        faced: 108,
        bowled: 108,
        nrr: 1.11,
        qualification: "qualified",
      },
      {
        id: 103,
        name: "Coastal Challengers",
        played: 3,
        won: 1,
        lost: 2,
        points: 2,
        forRuns: 198,
        against: 222,
        faced: 108,
        bowled: 108,
        nrr: -1.33,
        qualification: "contending",
      },
      {
        id: 104,
        name: "Deccan Warriors",
        played: 3,
        won: 1,
        lost: 2,
        points: 2,
        forRuns: 190,
        against: 219,
        faced: 108,
        bowled: 108,
        nrr: -1.61,
        qualification: "eliminated",
      },
    ],
  };
}

function buildOverlayBlock(
  meta: OverlayMeta,
  inn: Innings,
  triggers: BroadcastTrigger[],
): NonNullable<Snapshot["overlay"]> {
  const teamName = meta.teams.find((t) => t.id === inn.team)?.name;
  const bowlingTeamName = meta.teams.find((t) => t.id === inn.field)?.name;
  const pName = (id?: number | null) =>
    id ? meta.players.find((p) => p.id === id)?.name : undefined;
  const totalBalls = meta.cup.overs * 6;
  const ballsLeft = Math.max(totalBalls - inn.balls, 0);
  const runRate = inn.balls > 0 ? Math.round(((inn.runs * 6) / inn.balls) * 100) / 100 : 0;
  const requiredRate =
    inn.target > 0 && ballsLeft > 0
      ? Math.round(((Math.max(inn.target - inn.runs, 0) * 6) / ballsLeft) * 100) / 100
      : null;

  return {
    team: inn.team,
    teamName,
    bowlingTeamName,
    runs: inn.runs,
    wickets: inn.wickets,
    overs: `${Math.floor(inn.balls / 6)}.${inn.balls % 6}`,
    runRate,
    requiredRate,
    event: inn.recent.at(-1) ?? null,
    triggers,
    freeHit: inn.freeHit,
    striker: inn.striker,
    strikerName: pName(inn.striker),
    partner: inn.partner,
    partnerName: pName(inn.partner),
    bowler: inn.bowler,
    bowlerName: pName(inn.bowler),
    target: inn.target,
    superOver: inn.superOver,
  };
}

function buildAwards(meta: OverlayMeta, winnerId: number): Awards {
  const p = (id: number) => meta.players.find((x) => x.id === id)?.name ?? "Player";
  return {
    mvp: {
      id: 1,
      name: p(winnerId === 101 ? 1 : 11),
      runs: 56,
      balls: 21,
      wickets: 2,
      conceded: 14,
      fielding: 1,
      reason: "MVP score 104 (56 runs, 2 wkts, 1 dismissal)",
    },
    batter: {
      id: 1,
      name: p(1),
      runs: 56,
      balls: 21,
      wickets: 0,
      conceded: 0,
      fielding: 0,
      reason: "56 runs off 21 balls (SR 266.7)",
    },
    bowler: {
      id: 11,
      name: p(11),
      runs: 0,
      balls: 0,
      wickets: 3,
      conceded: 18,
      fielding: 0,
      reason: "3 wickets for 18 runs",
    },
    fielder: {
      id: 12,
      name: p(12),
      runs: 0,
      balls: 0,
      wickets: 0,
      conceded: 0,
      fielding: 2,
      reason: "2 fielding dismissals",
    },
  };
}

export function createScenarioPayload(
  scenario: "prematch" | "live" | "break" | "postmatch",
  longNames = false,
): OverlayPayload {
  const meta = createDemoMeta(longNames);
  const baseMatch: Snapshot = {
    id: 9001,
    cup: meta.cup.id,
    stage: "final",
    a: 101,
    b: 102,
    time: new Date(Date.now() + 95_000).toISOString(),
    venue: meta.cup.venue,
    video: null,
    status: "scheduled",
    revision: 1,
    state: {
      toss: { type: "toss", winner: 101, choice: "bat" },
    },
  };

  if (scenario === "prematch") {
    return { match: baseMatch, meta };
  }

  const inn1: Innings = {
    team: 101,
    field: 102,
    target: 0,
    superOver: false,
    started: true,
    closed: scenario !== "live",
    runs: scenario === "live" ? 48 : 86,
    balls: scenario === "live" ? 16 : 36,
    wickets: scenario === "live" ? 1 : 3,
    extras: scenario === "live" ? 3 : 6,
    freeHit: false,
    striker: 1,
    partner: 3,
    bowler: 12,
    bat: {
      1: { runs: scenario === "live" ? 28 : 52, balls: scenario === "live" ? 9 : 19, fours: 3, sixes: scenario === "live" ? 2 : 4 },
      2: {
        runs: 11,
        balls: 4,
        fours: 1,
        sixes: 1,
        out: { kind: "caught", bowler: 11, fielder: 12 },
      },
      3: { runs: scenario === "live" ? 6 : 17, balls: scenario === "live" ? 3 : 13, fours: 1, sixes: 0 },
    },
    bowl: {
      11: { runs: 22, balls: 12, wickets: scenario === "live" ? 1 : 2 },
      12: { runs: scenario === "live" ? 23 : 34, balls: scenario === "live" ? 4 : 12, wickets: scenario === "live" ? 0 : 1 },
      13: { runs: 24, balls: 12, wickets: 0 },
    },
    recent:
      scenario === "live"
        ? [
            { total: 0, wicket: "caught", out: 2, fielder: 12, balls: 10 },
            { total: 1, batRuns: 1, balls: 13 },
            { total: 4, batRuns: 4, balls: 14 },
            { total: 0, balls: 15 },
            { total: 6, batRuns: 6, balls: 16 },
          ]
        : [
            { total: 4, batRuns: 4, balls: 18, overCompleted: 3 },
            { total: 6, batRuns: 6, balls: 24, overCompleted: 4 },
            { total: 1, batRuns: 1, balls: 25 },
            { total: 4, batRuns: 4, balls: 26 },
            { total: 2, batRuns: 2, balls: 27 },
            { total: 0, wicket: "caught", out: 2, fielder: 12, balls: 28 },
            { total: 3, batRuns: 3, balls: 30, overCompleted: 5 },
            { total: 1, batRuns: 1, balls: 31 },
            { total: 4, batRuns: 4, balls: 32 },
            { total: 2, batRuns: 2, balls: 33 },
            { total: 0, wicket: "caught", out: 2, fielder: 12, balls: 34 },
            { total: 6, batRuns: 6, balls: 35 },
            { total: 4, batRuns: 4, balls: 36, overCompleted: 6 },
          ],
  };

  if (scenario === "live") {
    const match: Snapshot = {
      ...baseMatch,
      status: "live",
      revision: 20,
      state: {
        toss: baseMatch.state.toss,
        innings: [inn1],
      },
      overlay: buildOverlayBlock(meta, inn1, []),
    };
    return { match, meta };
  }

  const inn2: Innings = {
    team: 102,
    field: 101,
    target: 87,
    superOver: false,
    started: scenario === "postmatch",
    closed: scenario === "postmatch",
    runs: scenario === "postmatch" ? 88 : 0,
    balls: scenario === "postmatch" ? 33 : 0,
    wickets: scenario === "postmatch" ? 2 : 0,
    extras: scenario === "postmatch" ? 4 : 0,
    freeHit: false,
    striker: 11,
    partner: 12,
    bowler: 5,
    bat:
      scenario === "postmatch"
        ? {
            11: { runs: 44, balls: 17, fours: 4, sixes: 3 },
            12: { runs: 28, balls: 12, fours: 3, sixes: 1 },
            13: { runs: 12, balls: 4, fours: 1, sixes: 1 },
          }
        : {},
    bowl:
      scenario === "postmatch"
        ? {
            5: { runs: 32, balls: 15, wickets: 1 },
            6: { runs: 36, balls: 12, wickets: 1 },
          }
        : {},
    recent:
      scenario === "postmatch"
        ? [
            { total: 4, batRuns: 4, balls: 31 },
            { total: 2, batRuns: 2, balls: 32 },
            { total: 6, batRuns: 6, balls: 33 },
          ]
        : [],
  };

  if (scenario === "break") {
    const match: Snapshot = {
      ...baseMatch,
      status: "live",
      revision: 42,
      state: {
        toss: baseMatch.state.toss,
        innings: [inn1, inn2],
      },
      overlay: buildOverlayBlock(meta, inn1, []),
    };
    return { match, meta };
  }

  const awards = buildAwards(meta, 102);
  const match: Snapshot = {
    ...baseMatch,
    status: "finished",
    revision: 88,
    state: {
      toss: baseMatch.state.toss,
      innings: [inn1, inn2],
      winner: 102,
    },
    awards,
    overlay: buildOverlayBlock(meta, inn2, [
      {
        type: "MATCH_COMPLETE",
        winnerId: 102,
        winnerName: meta.teams[1].name,
        mvp: awards.mvp,
      },
    ]),
  };
  return { match, meta };
}

export function applySimAction(
  payload: OverlayPayload,
  action: SimAction,
): OverlayPayload {
  const { meta, match } = payload;
  const inn = match.state.innings?.findLast((x) => x.started) ?? match.state.innings?.[0];
  if (!inn) {
    return createScenarioPayload("live");
  }

  const nextInn: Innings = structuredClone(inn);
  const rev = match.revision + 1;
  const triggers: BroadcastTrigger[] = [];

  if (action === "UNDO") {
    if (nextInn.recent.length > 0 && nextInn.balls > 0) {
      const removed = nextInn.recent.pop()!;
      nextInn.runs = Math.max(0, nextInn.runs - removed.total);
      if (!removed.extra || removed.extra === "bye" || removed.extra === "legBye") {
        nextInn.balls = Math.max(0, nextInn.balls - 1);
      }
      if (removed.wicket) nextInn.wickets = Math.max(0, nextInn.wickets - 1);
    }
    const nextMatch: Snapshot = {
      ...match,
      revision: rev,
      status: "live",
      state: { ...match.state, innings: [nextInn] },
      overlay: buildOverlayBlock(meta, nextInn, []),
    };
    return { match: nextMatch, meta };
  }

  const strikerId = nextInn.striker ?? 1;
  const bowlerId = nextInn.bowler ?? 12;
  nextInn.bat[strikerId] ??= { runs: 0, balls: 0, fours: 0, sixes: 0 };
  nextInn.bowl[bowlerId] ??= { runs: 0, balls: 0, wickets: 0 };

  let delivery: RecentDelivery;
  if (action === "WD") {
    nextInn.runs += 1;
    nextInn.extras += 1;
    nextInn.bowl[bowlerId].runs += 1;
    delivery = { total: 1, extra: "wide", balls: nextInn.balls };
  } else if (action === "NB") {
    nextInn.runs += 1;
    nextInn.extras += 1;
    nextInn.bowl[bowlerId].runs += 1;
    nextInn.freeHit = true;
    delivery = { total: 1, extra: "noBall", balls: nextInn.balls };
  } else if (action === "W") {
    nextInn.balls += 1;
    nextInn.wickets += 1;
    nextInn.freeHit = false;
    nextInn.bat[strikerId].balls += 1;
    nextInn.bat[strikerId].out = { kind: "caught", bowler: bowlerId, fielder: 11 };
    nextInn.bowl[bowlerId].balls += 1;
    nextInn.bowl[bowlerId].wickets += 1;
    const outName = meta.players.find((p) => p.id === strikerId)?.name;
    const fldName = meta.players.find((p) => p.id === 11)?.name;
    delivery = { total: 0, wicket: "caught", out: strikerId, fielder: 11, balls: nextInn.balls };
    triggers.push({
      type: "WICKET",
      kind: "caught",
      dismissedId: strikerId,
      dismissedName: outName,
      fielderId: 11,
      fielderName: fldName,
    });
    // Cycle in next unused batter so demo continues seamlessly
    const teamPlayers = meta.players.filter((p) => p.team === nextInn.team);
    const replacement =
      teamPlayers.find((p) => p.id !== nextInn.partner && !nextInn.bat[p.id]) ??
      teamPlayers.find((p) => p.id !== nextInn.partner) ??
      teamPlayers[0];
    if (replacement) {
      nextInn.striker = replacement.id;
      nextInn.bat[replacement.id] ??= { runs: 0, balls: 0, fours: 0, sixes: 0 };
    }
  } else if (action === "FIFTY") {
    nextInn.runs += 4;
    nextInn.balls += 1;
    nextInn.freeHit = false;
    nextInn.bat[strikerId].runs = Math.max(50, nextInn.bat[strikerId].runs + 4);
    nextInn.bat[strikerId].balls += 1;
    nextInn.bat[strikerId].fours += 1;
    nextInn.bowl[bowlerId].runs += 4;
    nextInn.bowl[bowlerId].balls += 1;
    delivery = { total: 4, batRuns: 4, balls: nextInn.balls, milestone: 50 };
    triggers.push({
      type: "FIFTY",
      playerId: strikerId,
      playerName: meta.players.find((p) => p.id === strikerId)?.name,
    });
  } else {
    const runs = Number(action);
    nextInn.runs += runs;
    nextInn.balls += 1;
    nextInn.freeHit = false;
    nextInn.bat[strikerId].runs += runs;
    nextInn.bat[strikerId].balls += 1;
    if (runs === 4) nextInn.bat[strikerId].fours += 1;
    if (runs === 6) nextInn.bat[strikerId].sixes += 1;
    nextInn.bowl[bowlerId].runs += runs;
    nextInn.bowl[bowlerId].balls += 1;
    delivery = { total: runs, batRuns: runs, balls: nextInn.balls };
    if (runs === 4) triggers.push({ type: "FOUR", runs: 4 });
    if (runs === 6) triggers.push({ type: "SIX", runs: 6 });
    if (runs % 2 === 1) {
      [nextInn.striker, nextInn.partner] = [nextInn.partner, nextInn.striker];
    }
  }

  if (action !== "WD" && action !== "NB" && nextInn.balls % 6 === 0) {
    delivery.overCompleted = nextInn.balls / 6;
    triggers.push({
      type: "OVER_COMPLETE",
      over: delivery.overCompleted,
      runs: nextInn.recent.slice(-5).reduce((s, d) => s + d.total, 0) + delivery.total,
      wickets:
        nextInn.recent.slice(-5).filter((d) => Boolean(d.wicket)).length +
        (delivery.wicket ? 1 : 0),
    });
  }

  nextInn.recent = [...nextInn.recent, delivery].slice(-12);

  const nextMatch: Snapshot = {
    ...match,
    revision: rev,
    status: "live",
    state: { ...match.state, innings: [nextInn] },
    overlay: buildOverlayBlock(meta, nextInn, triggers),
  };
  return { match: nextMatch, meta };
}
