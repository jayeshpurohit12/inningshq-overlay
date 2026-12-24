import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useOverlaySocket } from "../useOverlaySocket";
import type { OverlayMeta, Snapshot } from "../../types/overlay";

class MockWebSocket {
  static instances: MockWebSocket[] = [];
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  url: string;
  readyState = MockWebSocket.CONNECTING;
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  onclose: (() => void) | null = null;

  constructor(url: string) {
    this.url = url;
    MockWebSocket.instances.push(this);
  }
  close() {
    this.readyState = MockWebSocket.CLOSED;
    this.onclose?.();
  }
  triggerOpen() {
    this.readyState = MockWebSocket.OPEN;
    this.onopen?.();
  }
  triggerMessage(data: unknown) {
    this.onmessage?.({ data: JSON.stringify(data) });
  }
}

const META: OverlayMeta = {
  cup: {
    id: 1,
    name: "Test Cup",
    venue: "Oval",
    logo: null,
    overs: 6,
    size: 6,
    format: "top4",
    ballType: "tennis",
    pointsPerWin: 2,
  },
  teams: [
    { id: 1, name: "Alpha", icon: "" },
    { id: 2, name: "Beta", icon: "" },
  ],
  players: [],
  standings: [],
};

function snap(rev: number, status: Snapshot["status"] = "live"): Snapshot {
  return {
    id: 42,
    cup: 1,
    stage: "league",
    a: 1,
    b: 2,
    time: null,
    venue: "Oval",
    video: null,
    status,
    revision: rev,
    state: {},
  };
}

describe("useOverlaySocket", () => {
  beforeEach(() => {
    MockWebSocket.instances = [];
    vi.stubGlobal("WebSocket", MockWebSocket);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("receives init, applies newer match frames, and drops stale revisions", () => {
    const events: { rev: number; isInitial: boolean }[] = [];
    const { result } = renderHook(() =>
      useOverlaySocket({
        matchId: "42",
        apiBaseUrl: "http://localhost:3000",
        wsBaseUrl: "ws://localhost:3000",
        onSnapshot: (p, isInit) => events.push({ rev: p.match.revision, isInitial: isInit }),
      }),
    );

    const ws = MockWebSocket.instances[0];
    expect(ws.url).toBe("ws://localhost:3000/v1/overlay/matches/42/live");

    act(() => {
      ws.triggerOpen();
      ws.triggerMessage({ type: "init", match: snap(3), meta: META });
    });

    expect(result.current.connection).toBe("live");
    expect(result.current.payload?.match.revision).toBe(3);
    expect(events).toEqual([{ rev: 3, isInitial: true }]);

    act(() => {
      ws.triggerMessage({ type: "match", match: snap(2) }); // stale
      ws.triggerMessage({ type: "match", match: snap(4) }); // fresh
    });

    expect(result.current.payload?.match.revision).toBe(4);
    expect(events).toEqual([
      { rev: 3, isInitial: true },
      { rev: 4, isInitial: false },
    ]);
  });
});
