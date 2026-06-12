import type { AvailabilityState } from "./cartier-check";

export type MonitorState = {
  lastKnownState: AvailabilityState;
  lastCheckedAt: string | null;
  lastReason: string | null;
  lastAlertAt: string | null;
  lastChangeAt: string | null;
  lastError: string | null;
};

let memoryState: MonitorState = {
  lastKnownState: "unknown",
  lastCheckedAt: null,
  lastReason: null,
  lastAlertAt: null,
  lastChangeAt: null,
  lastError: null,
};

export function getMonitorState(): MonitorState {
  return memoryState;
}

export function setMonitorState(next: MonitorState): void {
  memoryState = next;
}
