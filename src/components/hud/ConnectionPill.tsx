import type { ConnectionState } from "../../types/overlay";

interface ConnectionPillProps {
  state: ConnectionState;
  error?: string | null;
}

export function ConnectionPill({ state, error }: ConnectionPillProps) {
  if (state === "live" && !error) return null;

  const label = error
    ? error
    : state === "connecting"
      ? "CONNECTING FEED..."
      : state === "reconnecting"
        ? "RECONNECTING..."
        : "OFFLINE";

  return (
    <div
      className={`hud-conn hud-conn--${error ? "offline" : state}`}
      data-testid="hud-connection"
    >
      <span className="hud-conn__dot" />
      <span className="truncate">{label}</span>
    </div>
  );
}
