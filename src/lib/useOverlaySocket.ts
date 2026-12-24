import { useEffect, useRef, useState } from "react";
import type {
  ConnectionState,
  OverlayPayload,
  OverlayWsMessage,
} from "../types/overlay";

export interface UseOverlaySocketOptions {
  matchId: string | null;
  apiBaseUrl: string;
  wsBaseUrl: string;
  enabled?: boolean;
  onSnapshot?: (payload: OverlayPayload, isInitial: boolean) => void;
}

export interface UseOverlaySocketResult {
  payload: OverlayPayload | null;
  connection: ConnectionState;
  error: string | null;
  lastUpdateAt: number | null;
}

export function useOverlaySocket({
  matchId,
  apiBaseUrl,
  wsBaseUrl,
  enabled = true,
  onSnapshot,
}: UseOverlaySocketOptions): UseOverlaySocketResult {
  const [payload, setPayload] = useState<OverlayPayload | null>(null);
  const [connection, setConnection] = useState<ConnectionState>("offline");
  const [error, setError] = useState<string | null>(null);
  const [lastUpdateAt, setLastUpdateAt] = useState<number | null>(null);

  const onSnapshotRef = useRef(onSnapshot);
  onSnapshotRef.current = onSnapshot;
  const payloadRef = useRef<OverlayPayload | null>(null);
  const maxRevRef = useRef(-1);
  const hasSeededRef = useRef(false);

  useEffect(() => {
    payloadRef.current = null;
    maxRevRef.current = -1;
    hasSeededRef.current = false;
    setPayload(null);
    setError(null);

    if (!enabled || !matchId || !wsBaseUrl) {
      setConnection("offline");
      return;
    }

    let closed = false;
    let attempt = 0;
    let socket: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const clearRetry = () => {
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
    };

    const detach = (ws: WebSocket | null) => {
      if (!ws) return;
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      if (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };

    const applyPayload = (next: OverlayPayload, isInitial: boolean) => {
      if (closed) return;
      maxRevRef.current = next.match.revision;
      hasSeededRef.current = true;
      payloadRef.current = next;
      setPayload(next);
      setLastUpdateAt(Date.now());
      setError(null);
      onSnapshotRef.current?.(next, isInitial);
    };

    const fetchRestSnapshot = async (isInitial: boolean) => {
      try {
        const res = await fetch(`${apiBaseUrl}/v1/overlay/matches/${matchId}`, {
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          if (res.status === 404) {
            setError("Match not found or not published yet.");
          }
          return;
        }
        const data = (await res.json()) as OverlayPayload;
        if (data?.match && typeof data.match.revision === "number") {
          if (data.match.revision >= maxRevRef.current) {
            applyPayload(data, isInitial || !hasSeededRef.current);
          }
        }
      } catch {
        // WS reconnect handles recovery
      }
    };

    const scheduleReconnect = () => {
      if (closed) return;
      clearRetry();
      setConnection("reconnecting");
      const delay = Math.min(1000 * 2 ** attempt, 10_000);
      attempt += 1;
      retryTimer = setTimeout(() => {
        retryTimer = null;
        connect();
      }, delay);
    };

    const connect = () => {
      if (closed) return;
      setConnection(attempt === 0 ? "connecting" : "reconnecting");
      detach(socket);
      socket = null;

      let nextSocket: WebSocket;
      try {
        nextSocket = new WebSocket(`${wsBaseUrl}/v1/overlay/matches/${matchId}/live`);
      } catch {
        scheduleReconnect();
        return;
      }

      socket = nextSocket;

      nextSocket.onopen = () => {
        if (closed || socket !== nextSocket) return;
        attempt = 0;
        setConnection("live");
      };

      nextSocket.onmessage = (event) => {
        if (closed || socket !== nextSocket) return;
        try {
          const msg = JSON.parse(String(event.data)) as OverlayWsMessage;
          if (!msg || !msg.match || typeof msg.match.revision !== "number") return;
          if (msg.match.revision <= maxRevRef.current) return;

          if (msg.type === "init" && msg.meta) {
            applyPayload({ match: msg.match, meta: msg.meta }, true);
            return;
          }

          if (msg.type === "match") {
            const currentMeta = payloadRef.current?.meta;
            if (!currentMeta) {
              void fetchRestSnapshot(true);
              return;
            }
            const transitionedToFinished =
              msg.match.status === "finished" &&
              payloadRef.current?.match.status !== "finished";
            applyPayload(
              { match: msg.match, meta: currentMeta },
              !hasSeededRef.current,
            );
            // Refresh once on match finish to pull final server-computed standings
            if (transitionedToFinished) {
              void fetchRestSnapshot(false);
            }
          }
        } catch {
          // Ignore malformed WS frames
        }
      };

      nextSocket.onerror = () => {
        // onclose fires immediately after
      };

      nextSocket.onclose = () => {
        if (closed || socket !== nextSocket) return;
        detach(nextSocket);
        socket = null;
        scheduleReconnect();
      };
    };

    connect();

    return () => {
      closed = true;
      clearRetry();
      detach(socket);
      socket = null;
    };
  }, [matchId, apiBaseUrl, wsBaseUrl, enabled]);

  return { payload, connection, error, lastUpdateAt };
}
