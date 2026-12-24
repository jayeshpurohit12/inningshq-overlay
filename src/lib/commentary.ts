import type { Snapshot } from "../types/overlay";
import type { OverlayBannerKind } from "./eventQueue";

const PHRASES: Record<OverlayBannerKind, string[]> = {
  FOUR: [
    "Four runs! Cracking shot through the gap!",
    "Timed to perfection, racing away for four!",
    "Superb boundary! That beats the fielder clean.",
    "Shot! Straight to the fence for four.",
    "Brilliant placement, four more on the board!",
  ],
  SIX: [
    "Six! Massive hit, clears the rope comfortably!",
    "Maximum! Sent soaring into the stands!",
    "What a strike! That is a huge six!",
    "Out of the park! Six all the way!",
    "Clean swing, flat six over the boundary!",
  ],
  WICKET: [
    "Wicket! Big breakthrough for the bowling side!",
    "Gone! The batter has to walk back!",
    "Out! Crucial strike at just the right moment!",
    "What a delivery! That picks up a big wicket!",
  ],
  FIFTY: [
    "Half century! Fantastic fifty under pressure!",
    "Fifty up! A brilliant innings so far!",
  ],
  HUNDRED: [
    "Century! What an extraordinary hundred!",
    "One hundred runs! Raise the bat for a sensational knock!",
  ],
  DOT: [
    "Dot ball, kept quiet by the bowler.",
    "No run, tight line and length.",
  ],
  NEW_BATTER: [
    "New batter walking out to the middle.",
  ],
  UNDO: [
    "Score updated. Umpire has corrected the previous ball.",
  ],
};

function pickPhrase(kind: OverlayBannerKind, seed: number): string {
  const pool = PHRASES[kind];
  return pool[Math.abs(seed) % pool.length] ?? pool[0];
}

export function buildCommentaryLine(
  kind: OverlayBannerKind,
  match: Snapshot,
  playerName?: string,
): string {
  const base = pickPhrase(kind, match.revision + (match.overlay?.runs ?? 0));
  const ov = match.overlay;
  if (!ov) return base;
  const scorePart = `${ov.teamName ?? "Batting team"} are ${ov.runs} for ${ov.wickets} after ${ov.overs} overs.`;
  if (kind === "WICKET" && playerName) {
    return `${playerName} is out! ${base} ${scorePart}`;
  }
  if ((kind === "FIFTY" || kind === "HUNDRED") && playerName) {
    return `${base} Well played ${playerName}. ${scorePart}`;
  }
  if (kind === "FOUR" || kind === "SIX") {
    return `${base} ${scorePart}`;
  }
  return base;
}

export function speakCommentary(text: string, enabled: boolean): void {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore TTS errors in restricted browser contexts
  }
}

export type StingerKind = "FOUR" | "SIX" | "WICKET" | "MILESTONE" | "OVER_COMPLETE";

export function playBroadcastStinger(kind: StingerKind, enabled: boolean): void {
  if (!enabled || typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes =
      kind === "SIX"
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === "FOUR"
          ? [440, 554.37, 659.25]
          : kind === "WICKET"
            ? [329.63, 246.94, 196.0]
            : kind === "MILESTONE"
              ? [523.25, 659.25, 783.99, 987.77, 1046.5]
              : [392.0, 493.88];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "WICKET" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.0001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.3);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Autoplay policy or audio disabled
  }
}
