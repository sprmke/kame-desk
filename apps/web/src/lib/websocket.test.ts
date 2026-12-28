import { QueryClient } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ClinicRealtimeClient,
  nextBackoffMs,
  shouldUsePolling,
  type WsConnectionState,
} from "./websocket";

describe("websocket helpers", () => {
  it("exponential backoff caps at max", () => {
    expect(nextBackoffMs(0)).toBe(1000);
    expect(nextBackoffMs(3)).toBe(8000);
    expect(nextBackoffMs(10)).toBe(30000);
  });

  it("switches to polling after repeated failures", () => {
    expect(shouldUsePolling("connected", 0)).toBe(false);
    expect(shouldUsePolling("connecting", 2)).toBe(true);
    expect(shouldUsePolling("polling", 0)).toBe(true);
  });
});

class FakeWebSocket {
  static opened: FakeWebSocket[] = [];
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  close = vi.fn();

  constructor() {
    FakeWebSocket.opened.push(this);
  }
}

describe("ClinicRealtimeClient", () => {
  let states: WsConnectionState[];
  let client: ClinicRealtimeClient;

  beforeEach(() => {
    vi.useFakeTimers();
    FakeWebSocket.opened = [];
    vi.stubGlobal("WebSocket", FakeWebSocket);
    vi.stubGlobal("localStorage", {
      getItem: (key: string) =>
        ({ dd_access_token: "test-access", dd_clinic_id: "clinic-1" })[key],
    });
    states = [];
    client = new ClinicRealtimeClient({
      queryClient: new QueryClient(),
      onStateChange: (state) => states.push(state),
    });
  });

  afterEach(() => {
    client.stop();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("stays stopped when its socket closes after stop()", () => {
    client.start();
    const [socket] = FakeWebSocket.opened;
    socket.onopen?.();
    client.stop();
    expect(socket.close).toHaveBeenCalled();
    const statesAtStop = [...states];

    socket.onclose?.();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(60_000);

    expect(FakeWebSocket.opened).toHaveLength(1);
    expect(states).toEqual(statesAtStop);
    expect(client.getState()).toBe("disconnected");
  });

  it("does not start polling when stopped after a failed attempt", () => {
    client.start();
    FakeWebSocket.opened[0].onclose?.();
    vi.advanceTimersByTime(2000);
    expect(FakeWebSocket.opened).toHaveLength(2);
    client.stop();
    const statesAtStop = [...states];

    FakeWebSocket.opened[1].onclose?.();
    vi.advanceTimersByTime(60_000);

    expect(vi.getTimerCount()).toBe(0);
    expect(FakeWebSocket.opened).toHaveLength(2);
    expect(states).toEqual(statesAtStop);
  });

  it("reconnects with backoff, polls while down and recovers after an unexpected close", () => {
    client.start();
    FakeWebSocket.opened[0].onopen?.();

    FakeWebSocket.opened[0].onclose?.();
    vi.advanceTimersByTime(1999);
    expect(FakeWebSocket.opened).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(FakeWebSocket.opened).toHaveLength(2);

    FakeWebSocket.opened[1].onclose?.();
    expect(client.getState()).toBe("polling");
    vi.advanceTimersByTime(4000);
    expect(FakeWebSocket.opened).toHaveLength(3);

    FakeWebSocket.opened[2].onopen?.();
    expect(client.getState()).toBe("connected");
    expect(vi.getTimerCount()).toBe(0);
  });
});
