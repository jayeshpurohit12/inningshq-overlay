export type PlayoffFormat = "top3" | "top4" | "standard" | "custom";
export type BallType = "tennis" | "leather";
export type ExtraKind = "wide" | "noBall" | "bye" | "legBye" | "penalty";
export type WicketKind =
  | "bowled"
  | "caught"
  | "lbw"
  | "stumped"
  | "runOut"
  | "hitWicket";
export type DismissalKind = WicketKind | "retiredOut";

export interface BattingLine {
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  retiredHurt?: boolean;
  retiredAbsent?: boolean;
  out?: { kind: DismissalKind; bowler?: number; fielder?: number };
}

export interface BowlingLine {
  runs: number;
  balls: number;
  wickets: number;
}

export interface RecentDelivery {
  total: number;
  batRuns?: number;
  extra?: ExtraKind;
  wicket?: WicketKind;
  balls: number;
  out?: number;
  fielder?: number;
  milestone?: 50 | 100;
  overCompleted?: number;
}

export interface Innings {
  team: number;
  field: number;
  target: number;
  superOver: boolean;
  started?: boolean;
  closed?: boolean;
  allOut?: boolean;
  runs: number;
  balls: number;
  wickets: number;
  extras: number;
  freeHit: boolean;
  striker?: number | null;
  partner?: number | null;
  bowler?: number | null;
  lastBowler?: number;
  lastBatterIn?: number | null;
  bat: Record<number, BattingLine>;
  bowl: Record<number, BowlingLine>;
  recent: RecentDelivery[];
}

export interface TossInfo {
  type: "toss";
  winner: number;
  choice: "bat" | "bowl";
}

export interface MatchState {
  toss?: TossInfo;
  innings?: Innings[];
  winner?: number;
}

export interface AwardEntry {
  id: number;
  name?: string;
  runs: number;
  balls: number;
  wickets: number;
  conceded: number;
  fielding: number;
  reason: string;
}

export interface Awards {
  batter: AwardEntry | null;
  bowler: AwardEntry | null;
  fielder: AwardEntry | null;
  mvp: AwardEntry | null;
}

export type BroadcastTrigger =
  | { type: "FOUR"; runs: 4 }
  | { type: "SIX"; runs: 6 }
  | {
      type: "WICKET";
      kind: WicketKind;
      dismissedId?: number;
      dismissedName?: string;
      fielderId?: number;
      fielderName?: string;
    }
  | { type: "FIFTY" | "HUNDRED"; playerId?: number; playerName?: string }
  | { type: "OVER_COMPLETE"; over: number; runs: number; wickets: number }
  | { type: "NEW_BATTER"; playerId: number; playerName?: string }
  | {
      type: "MATCH_COMPLETE";
      winnerId: number;
      winnerName?: string;
      mvp: AwardEntry | null;
    };

export interface SnapshotOverlay {
  team: number;
  teamName?: string;
  bowlingTeamName?: string;
  runs: number;
  wickets: number;
  overs: string;
  runRate: number;
  requiredRate: number | null;
  event: RecentDelivery | null;
  triggers: BroadcastTrigger[];
  freeHit: boolean;
  striker?: number | null;
  strikerName?: string;
  partner?: number | null;
  partnerName?: string;
  bowler?: number | null;
  bowlerName?: string;
  target: number;
  superOver: boolean;
}

export interface Snapshot {
  id: number;
  cup: number;
  stage: "league" | "semi" | "final";
  a: number;
  b: number;
  time: string | null;
  venue: string;
  video: string | null;
  overs?: number | null;
  status: "scheduled" | "live" | "finished";
  revision: number;
  state: MatchState;
  awards?: Awards;
  overlay?: SnapshotOverlay;
}

export interface OverlayCupMeta {
  id: number;
  name: string;
  venue: string;
  logo: string | null;
  overs: number;
  size: number;
  format: PlayoffFormat;
  ballType: BallType;
  pointsPerWin: number;
}

export interface OverlayTeamMeta {
  id: number;
  name: string;
  icon: string;
}

export interface OverlayPlayerMeta {
  id: number;
  team: number;
  name: string;
  role: "captain" | "vice" | "player";
}

export type QualificationStatus =
  | "clinched_final"
  | "qualified"
  | "contending"
  | "eliminated"
  | "pending_selection";

export interface StandingRow {
  id: number;
  name: string;
  played: number;
  won: number;
  lost: number;
  points: number;
  forRuns: number;
  against: number;
  faced: number;
  bowled: number;
  nrr: number;
  qualification: QualificationStatus;
}

export interface OverlayMeta {
  cup: OverlayCupMeta;
  teams: OverlayTeamMeta[];
  players: OverlayPlayerMeta[];
  standings: StandingRow[];
}

export interface OverlayPayload {
  match: Snapshot;
  meta: OverlayMeta;
}

export type OverlayWsMessage =
  | { type: "init"; match: Snapshot; meta: OverlayMeta }
  | { type: "match"; match: Snapshot };

export type MatchPhase =
  | "PRE_MATCH"
  | "LIVE_INN1"
  | "INNINGS_BREAK"
  | "LIVE_INN2"
  | "POST_MATCH";

export type OverlayTheme =
  | "innings-hq"
  | "pro-dark"
  | "royal-blue"
  | "emerald-gold";

export type StageFit = "contain" | "cover" | "stretch";

export type ConnectionState =
  | "connecting"
  | "live"
  | "reconnecting"
  | "offline";

export interface OverlayConfig {
  matchId: string | null;
  apiBaseUrl: string;
  wsBaseUrl: string;
  theme: OverlayTheme;
  fit: StageFit;
  audio: boolean;
  sfx: boolean;
  weather: boolean;
  lat?: number;
  lon?: number;
  ticker?: string;
  bg: "transparent" | "demo";
  popups: boolean;
  paused?: boolean;
  forcedStage?: string;
}

export interface WeatherInfo {
  tempC: number;
  tempF: number;
  condition: string;
  icon: string;
  location: string;
}
