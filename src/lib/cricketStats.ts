import type {
  Innings,
  MatchPhase,
  OverlayMeta,
  OverlayPlayerMeta,
  OverlayTeamMeta,
  RecentDelivery,
  Snapshot,
} from "../types/overlay";

export interface BatterRowView {
  id: number;
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  isStriker: boolean;
  isPartner: boolean;
  isOut: boolean;
  retiredHurt: boolean;
  dismissalText: string;
}

export interface BowlerRowView {
  id: number;
  name: string;
  balls: number;
  overs: string;
  runs: number;
  wickets: number;
  economy: number;
  isCurrent: boolean;
}

export interface BallPillView {
  key: string;
  label: string;
  kind:
    | "dot"
    | "run"
    | "four"
    | "six"
    | "wicket"
    | "wide"
    | "noball"
    | "bye"
    | "penalty";
  total: number;
}

export interface OverFlowItem {
  over: number;
  runs: number;
  wickets: number;
  cumulativeRuns: number;
}

export interface FallOfWicketItem {
  wicketNumber: number;
  playerName: string;
  scoreAtFall: number;
  oversAtFall: string;
  kind: string;
}

export interface ImpactPlayerView {
  id: number;
  name: string;
  teamName: string;
  runs: number;
  balls: number;
  wickets: number;
  conceded: number;
  fielding: number;
  points: number;
}

export interface ChaseView {
  target: number;
  runsNeeded: number;
  ballsLeft: number;
  rrr: number;
  summary: string;
}

export interface DerivedMatchView {
  phase: MatchPhase;
  teamA: OverlayTeamMeta;
  teamB: OverlayTeamMeta;
  battingTeam: OverlayTeamMeta;
  bowlingTeam: OverlayTeamMeta;
  firstInnings: Innings | null;
  secondInnings: Innings | null;
  activeInnings: Innings | null;
  maxOvers: number;
  totalBalls: number;
  ballsBowled: number;
  ballsLeft: number;
  oversText: string;
  runs: number;
  wickets: number;
  extras: number;
  crr: number;
  projectedScore: number;
  freeHit: boolean;
  superOver: boolean;
  striker: BatterRowView | null;
  partner: BatterRowView | null;
  currentBowler: BowlerRowView | null;
  currentOverNumber: number;
  currentOverBalls: BallPillView[];
  thisOverRuns: number;
  thisOverWickets: number;
  thisOverBallsLeft: number;
  battingRows: BatterRowView[];
  bowlingRows: BowlerRowView[];
  fallOfWickets: FallOfWicketItem[];
  overFlow: OverFlowItem[];
  boundaries: {
    innFours: number;
    innSixes: number;
    totalFours: number;
    totalSixes: number;
  };
  partnership: { runs: number; balls: number } | null;
  chase: ChaseView | null;
  tossText: string | null;
  victoryText: string | null;
  winnerTeam: OverlayTeamMeta | null;
  impactLeaderboard: ImpactPlayerView[];
  tickerItems: string[];
  playerNames: Map<number, string>;
  teamASquad: OverlayPlayerMeta[];
  teamBSquad: OverlayPlayerMeta[];
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function formatOvers(balls: number): string {
  const safe = Math.max(0, Math.floor(balls));
  return `${Math.floor(safe / 6)}.${safe % 6}`;
}

export function shortTeamCode(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("");
  }
  return name.slice(0, 3).toUpperCase();
}

export function formatDismissal(
  kind: string,
  bowlerName?: string,
  fielderName?: string,
): string {
  switch (kind) {
    case "bowled":
      return bowlerName ? `b ${bowlerName}` : "bowled";
    case "lbw":
      return bowlerName ? `lbw b ${bowlerName}` : "lbw";
    case "caught":
      if (fielderName && bowlerName) return `c ${fielderName} b ${bowlerName}`;
      return bowlerName ? `c & b ${bowlerName}` : "caught";
    case "stumped":
      return fielderName && bowlerName
        ? `st ${fielderName} b ${bowlerName}`
        : "stumped";
    case "runOut":
      return fielderName ? `run out (${fielderName})` : "run out";
    case "hitWicket":
      return bowlerName ? `hit wkt b ${bowlerName}` : "hit wicket";
    case "retiredOut":
      return "retired out";
    default:
      return kind;
  }
}

export function classifyDeliveryPill(
  d: RecentDelivery,
  idx: number,
): BallPillView {
  const batRuns = d.batRuns ?? (!d.extra ? d.total : 0);
  if (d.wicket) {
    return {
      key: `${d.balls}-${idx}-w`,
      label: d.extra === "wide" ? "W+WD" : d.total > 0 ? `W+${d.total}` : "W",
      kind: "wicket",
      total: d.total,
    };
  }
  if (d.extra === "wide") {
    return {
      key: `${d.balls}-${idx}-wd`,
      label: d.total > 1 ? `${d.total}WD` : "WD",
      kind: "wide",
      total: d.total,
    };
  }
  if (d.extra === "noBall") {
    return {
      key: `${d.balls}-${idx}-nb`,
      label: d.total > 1 ? `${d.total}NB` : "NB",
      kind: "noball",
      total: d.total,
    };
  }
  if (d.extra === "bye") {
    return {
      key: `${d.balls}-${idx}-b`,
      label: `${d.total}B`,
      kind: "bye",
      total: d.total,
    };
  }
  if (d.extra === "legBye") {
    return {
      key: `${d.balls}-${idx}-lb`,
      label: `${d.total}LB`,
      kind: "bye",
      total: d.total,
    };
  }
  if (d.extra === "penalty") {
    return {
      key: `${d.balls}-${idx}-pen`,
      label: `${d.total}P`,
      kind: "penalty",
      total: d.total,
    };
  }
  if (batRuns === 6) {
    return { key: `${d.balls}-${idx}-6`, label: "6", kind: "six", total: 6 };
  }
  if (batRuns === 4) {
    return { key: `${d.balls}-${idx}-4`, label: "4", kind: "four", total: 4 };
  }
  if (d.total === 0) {
    return { key: `${d.balls}-${idx}-0`, label: "•", kind: "dot", total: 0 };
  }
  return {
    key: `${d.balls}-${idx}-${d.total}`,
    label: String(d.total),
    kind: "run",
    total: d.total,
  };
}

export function resolveMatchPhase(match: Snapshot): MatchPhase {
  if (match.status === "finished" || match.state.winner) return "POST_MATCH";
  const inningsList = match.state.innings ?? [];
  if (!inningsList.length) return "PRE_MATCH";
  const first = inningsList[0];
  if (!first?.started) return "PRE_MATCH";
  if (inningsList.length === 1) return "LIVE_INN1";
  const latest = inningsList[inningsList.length - 1];
  if (latest && !latest.started) return "INNINGS_BREAK";
  return "LIVE_INN2";
}

function getCurrentOverDeliveries(inn: Innings): {
  overNumber: number;
  deliveries: RecentDelivery[];
  legalBallsInOver: number;
} {
  const legalInOver = inn.balls % 6;
  if (inn.recent.length === 0) {
    return {
      overNumber: Math.floor(inn.balls / 6) + 1,
      deliveries: [],
      legalBallsInOver: legalInOver,
    };
  }

  // When an over just completed (balls % 6 === 0 and last delivery completed the over)
  // keep displaying that completed over until the next legal/extra delivery arrives.
  const last = inn.recent[inn.recent.length - 1];
  if (legalInOver === 0 && last?.overCompleted && !inn.closed) {
    const startBall = (last.overCompleted - 1) * 6;
    const deliveries = inn.recent.filter(
      (d) => d.balls > startBall && d.balls <= last.overCompleted! * 6,
    );
    return {
      overNumber: last.overCompleted,
      deliveries,
      legalBallsInOver: 6,
    };
  }

  const completedOvers = Math.floor(inn.balls / 6);
  const startBall = completedOvers * 6;
  const deliveries = inn.recent.filter((d) => {
    if (d.balls > startBall) return true;
    // Wides/no-balls at the very start of the new over share balls === startBall,
    // so only include them if they came AFTER an overCompleted marker (or if startBall === 0).
    return false;
  });
  // Handle leading wides/no-balls bowled right after over completion
  const lastCompletedIdx = inn.recent.findLastIndex((d) =>
    Boolean(d.overCompleted),
  );
  const merged =
    lastCompletedIdx >= 0 && lastCompletedIdx < inn.recent.length - 1
      ? inn.recent.slice(lastCompletedIdx + 1)
      : deliveries;

  return {
    overNumber: completedOvers + 1,
    deliveries: merged,
    legalBallsInOver: legalInOver,
  };
}

function buildOverFlow(inn: Innings): OverFlowItem[] {
  const map = new Map<number, { runs: number; wickets: number }>();
  for (const d of inn.recent) {
    const overNum =
      d.overCompleted ??
      Math.max(1, Math.floor(Math.max(d.balls - 1, 0) / 6) + 1);
    const cur = map.get(overNum) ?? { runs: 0, wickets: 0 };
    cur.runs += d.total;
    if (d.wicket) cur.wickets += 1;
    map.set(overNum, cur);
  }
  const sorted = [...map.entries()].sort((a, b) => a[0] - b[0]);
  let cum = 0;
  return sorted.map(([over, stats]) => {
    cum += stats.runs;
    return {
      over,
      runs: stats.runs,
      wickets: stats.wickets,
      cumulativeRuns: cum,
    };
  });
}

function buildFallOfWickets(
  inn: Innings,
  playerNames: Map<number, string>,
): FallOfWicketItem[] {
  const items: FallOfWicketItem[] = [];
  // Reconstruct approximate running score using recent deliveries
  const totalRecentRuns = inn.recent.reduce((s, d) => s + d.total, 0);
  let running = Math.max(0, inn.runs - totalRecentRuns);
  let wicketOffset =
    inn.wickets - inn.recent.filter((d) => Boolean(d.wicket)).length;

  for (const d of inn.recent) {
    running += d.total;
    if (d.wicket) {
      wicketOffset += 1;
      items.push({
        wicketNumber: wicketOffset,
        playerName: (d.out ? playerNames.get(d.out) : undefined) ?? "Batter",
        scoreAtFall: running,
        oversAtFall: formatOvers(d.balls),
        kind: d.wicket,
      });
    }
  }
  return items;
}

export function deriveMatchView(
  match: Snapshot,
  meta: OverlayMeta,
  customTicker?: string,
): DerivedMatchView {
  const fallbackTeam = (id: number, label: string): OverlayTeamMeta => ({
    id,
    name: label,
    icon: "",
  });

  const teamA =
    meta.teams.find((t) => t.id === match.a) ?? fallbackTeam(match.a, "Team A");
  const teamB =
    meta.teams.find((t) => t.id === match.b) ?? fallbackTeam(match.b, "Team B");
  const teamById = new Map<number, OverlayTeamMeta>([
    [teamA.id, teamA],
    [teamB.id, teamB],
  ]);

  const playerNames = new Map<number, string>();
  for (const p of meta.players) playerNames.set(p.id, p.name);
  if (match.overlay?.striker && match.overlay.strikerName)
    playerNames.set(match.overlay.striker, match.overlay.strikerName);
  if (match.overlay?.partner && match.overlay.partnerName)
    playerNames.set(match.overlay.partner, match.overlay.partnerName);
  if (match.overlay?.bowler && match.overlay.bowlerName)
    playerNames.set(match.overlay.bowler, match.overlay.bowlerName);

  const inningsList = match.state.innings ?? [];
  const firstInnings = inningsList[0] ?? null;
  const secondInnings = inningsList.length > 1 ? inningsList[1] : null;
  const phase = resolveMatchPhase(match);

  const activeInnings =
    phase === "INNINGS_BREAK"
      ? firstInnings
      : (inningsList.findLast((x) => x.started) ?? firstInnings);

  const battingTeam = activeInnings
    ? (teamById.get(activeInnings.team) ?? teamA)
    : teamA;
  const bowlingTeam = activeInnings
    ? (teamById.get(activeInnings.field) ?? teamB)
    : teamB;

  const superOver = Boolean(activeInnings?.superOver);
  const matchOvers = match.overs ?? meta.cup.overs;
  const maxOvers = superOver ? 1 : matchOvers;
  const totalBalls = maxOvers * 6;
  const ballsBowled = activeInnings?.balls ?? 0;
  const ballsLeft = Math.max(totalBalls - ballsBowled, 0);
  const runs = activeInnings?.runs ?? 0;
  const wickets = activeInnings?.wickets ?? 0;
  const extras = activeInnings?.extras ?? 0;
  const crr = ballsBowled > 0 ? round2((runs * 6) / ballsBowled) : 0;
  const projectedScore =
    ballsBowled > 0 ? Math.round((runs * totalBalls) / ballsBowled) : 0;

  const battingRows: BatterRowView[] = activeInnings
    ? Object.entries(activeInnings.bat).map(([idStr, line]) => {
        const id = Number(idStr);
        const dismissalText = line.out
          ? formatDismissal(
              line.out.kind,
              line.out.bowler ? playerNames.get(line.out.bowler) : undefined,
              line.out.fielder ? playerNames.get(line.out.fielder) : undefined,
            )
          : line.retiredHurt
            ? "retired hurt"
            : "not out";
        return {
          id,
          name: playerNames.get(id) ?? `Player ${id}`,
          runs: line.runs,
          balls: line.balls,
          fours: line.fours,
          sixes: line.sixes,
          strikeRate:
            line.balls > 0 ? round1((line.runs * 100) / line.balls) : 0,
          isStriker: activeInnings.striker === id,
          isPartner: activeInnings.partner === id,
          isOut: Boolean(line.out),
          retiredHurt: Boolean(line.retiredHurt),
          dismissalText,
        };
      })
    : [];

  const bowlingRows: BowlerRowView[] = activeInnings
    ? Object.entries(activeInnings.bowl).map(([idStr, line]) => {
        const id = Number(idStr);
        return {
          id,
          name: playerNames.get(id) ?? `Bowler ${id}`,
          balls: line.balls,
          overs: formatOvers(line.balls),
          runs: line.runs,
          wickets: line.wickets,
          economy: line.balls > 0 ? round2((line.runs * 6) / line.balls) : 0,
          isCurrent: activeInnings.bowler === id,
        };
      })
    : [];

  const striker = battingRows.find((b) => b.isStriker) ?? null;
  const partner = battingRows.find((b) => b.isPartner) ?? null;
  const currentBowler = bowlingRows.find((b) => b.isCurrent) ?? null;

  const overInfo = activeInnings
    ? getCurrentOverDeliveries(activeInnings)
    : { overNumber: 1, deliveries: [], legalBallsInOver: 0 };

  const currentOverBalls = overInfo.deliveries.map((d, i) =>
    classifyDeliveryPill(d, i),
  );
  const thisOverRuns = overInfo.deliveries.reduce((s, d) => s + d.total, 0);
  const thisOverWickets = overInfo.deliveries.filter((d) =>
    Boolean(d.wicket),
  ).length;
  const thisOverBallsLeft = Math.max(6 - overInfo.legalBallsInOver, 0);

  const countBoundaries = (inn: Innings | null) => {
    if (!inn) return { fours: 0, sixes: 0 };
    return Object.values(inn.bat).reduce(
      (acc, b) => ({ fours: acc.fours + b.fours, sixes: acc.sixes + b.sixes }),
      { fours: 0, sixes: 0 },
    );
  };
  const activeB = countBoundaries(activeInnings);
  const totalB = inningsList.reduce(
    (acc, inn) => {
      const x = countBoundaries(inn);
      return { fours: acc.fours + x.fours, sixes: acc.sixes + x.sixes };
    },
    { fours: 0, sixes: 0 },
  );

  // Target & Chase
  const target =
    phase === "INNINGS_BREAK"
      ? (firstInnings?.runs ?? 0) + 1
      : (activeInnings?.target ?? 0);
  let chase: ChaseView | null = null;
  if (target > 0) {
    const runsNeeded =
      phase === "INNINGS_BREAK" ? target : Math.max(target - runs, 0);
    const chaseBallsLeft =
      phase === "INNINGS_BREAK" ? matchOvers * 6 : ballsLeft;
    const rrr =
      chaseBallsLeft > 0 ? round2((runsNeeded * 6) / chaseBallsLeft) : 0;
    chase = {
      target,
      runsNeeded,
      ballsLeft: chaseBallsLeft,
      rrr,
      summary:
        runsNeeded === 0
          ? "TARGET REACHED"
          : `NEED ${runsNeeded} FROM ${chaseBallsLeft} BALL${chaseBallsLeft === 1 ? "" : "S"}`,
    };
  }

  // Partnership approximation from active batters
  const partnership =
    striker && partner
      ? {
          runs: striker.runs + partner.runs,
          balls: striker.balls + partner.balls,
        }
      : null;

  // Toss text
  const tossText = match.state.toss
    ? `${teamById.get(match.state.toss.winner)?.name ?? "Toss Winner"} won the toss & elected to ${match.state.toss.choice} first`
    : null;

  // Victory text
  const winnerTeam = match.state.winner
    ? (teamById.get(match.state.winner) ?? null)
    : null;
  let victoryText: string | null = null;
  if (winnerTeam && firstInnings && secondInnings) {
    if (winnerTeam.id === secondInnings.team) {
      const maxWkts = Math.max(meta.cup.size - 1, 1);
      const wktsLeft = Math.max(maxWkts - secondInnings.wickets, 1);
      victoryText = `${winnerTeam.name} won by ${wktsLeft} wicket${wktsLeft === 1 ? "" : "s"}`;
    } else {
      const margin = Math.max(firstInnings.runs - secondInnings.runs, 0);
      victoryText = `${winnerTeam.name} won by ${margin} run${margin === 1 ? "" : "s"}`;
    }
  } else if (winnerTeam) {
    victoryText = `${winnerTeam.name} won the match`;
  }

  // Impact leaderboard across innings played so far
  const impactMap = new Map<number, ImpactPlayerView>();
  const ensureImpact = (id: number, teamId: number) => {
    let row = impactMap.get(id);
    if (!row) {
      row = {
        id,
        name: playerNames.get(id) ?? `Player ${id}`,
        teamName: teamById.get(teamId)?.name ?? "",
        runs: 0,
        balls: 0,
        wickets: 0,
        conceded: 0,
        fielding: 0,
        points: 0,
      };
      impactMap.set(id, row);
    }
    return row;
  };
  for (const inn of inningsList.slice(0, 2)) {
    for (const [idStr, b] of Object.entries(inn.bat)) {
      const p = ensureImpact(Number(idStr), inn.team);
      p.runs += b.runs;
      p.balls += b.balls;
      if (b.out?.fielder) {
        ensureImpact(b.out.fielder, inn.field).fielding += 1;
      }
    }
    for (const [idStr, bw] of Object.entries(inn.bowl)) {
      const p = ensureImpact(Number(idStr), inn.field);
      p.wickets += bw.wickets;
      p.conceded += bw.runs;
    }
  }
  const impactLeaderboard = [...impactMap.values()]
    .map((p) => ({ ...p, points: p.runs + p.wickets * 20 + p.fielding * 8 }))
    .sort((a, b) => b.points - a.points || b.runs - a.runs)
    .slice(0, 8);

  const tickerItems: string[] = [
    `${meta.cup.name.toUpperCase()} • ${teamA.name.toUpperCase()} VS ${teamB.name.toUpperCase()}`,
  ];
  if (tossText) tickerItems.push(tossText.toUpperCase());
  if (chase && phase === "LIVE_INN2") {
    tickerItems.push(`${chase.summary} • RRR ${chase.rrr.toFixed(2)}`);
  }
  if (activeInnings) {
    tickerItems.push(
      `BOUNDARIES: ${activeB.fours} FOURS • ${activeB.sixes} SIXES • EXTRAS ${extras}`,
    );
  }
  if (victoryText) tickerItems.push(`RESULT: ${victoryText.toUpperCase()}`);
  if (customTicker?.trim()) tickerItems.push(customTicker.trim().toUpperCase());

  return {
    phase,
    teamA,
    teamB,
    battingTeam,
    bowlingTeam,
    firstInnings,
    secondInnings,
    activeInnings,
    maxOvers,
    totalBalls,
    ballsBowled,
    ballsLeft,
    oversText: formatOvers(ballsBowled),
    runs,
    wickets,
    extras,
    crr,
    projectedScore,
    freeHit: Boolean(activeInnings?.freeHit),
    superOver,
    striker,
    partner,
    currentBowler,
    currentOverNumber: overInfo.overNumber,
    currentOverBalls,
    thisOverRuns,
    thisOverWickets,
    thisOverBallsLeft,
    battingRows,
    bowlingRows,
    fallOfWickets: activeInnings
      ? buildFallOfWickets(activeInnings, playerNames)
      : [],
    overFlow: activeInnings ? buildOverFlow(activeInnings) : [],
    boundaries: {
      innFours: activeB.fours,
      innSixes: activeB.sixes,
      totalFours: totalB.fours,
      totalSixes: totalB.sixes,
    },
    partnership,
    chase,
    tossText,
    victoryText,
    winnerTeam,
    impactLeaderboard,
    tickerItems,
    playerNames,
    teamASquad: meta.players.filter((p) => p.team === teamA.id),
    teamBSquad: meta.players.filter((p) => p.team === teamB.id),
  };
}
