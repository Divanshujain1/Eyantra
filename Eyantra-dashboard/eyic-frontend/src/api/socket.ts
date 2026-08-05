// src/api/socket.ts
/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import socketIoClientDefault from "socket.io-client";
import type { SensorReading } from "../types/reading";
import { API_BASE } from "./apiClient";

/**
 * Small helpers and narrow types (avoids `any`).
 * We handle different module interop shapes of socket.io-client:
 *  - ESM: export { io, Socket }
 *  - CommonJS default export
 *
 * We avoid `any` by using `unknown` and small local types.
 */
type IoFn = (url: string, opts?: Record<string, unknown>) => unknown;
type MaybeSocketModule = {
  io?: unknown;
  default?: unknown;
};

/** Resolve `io` function from whatever shape the imported module has. */
const _rawModule = socketIoClientDefault as unknown as MaybeSocketModule | IoFn;
const resolvedIoFn =
  (typeof _rawModule === "function"
    ? (_rawModule as IoFn)
    : ((_rawModule as MaybeSocketModule).io ?? ((_rawModule as MaybeSocketModule).default ?? undefined)) as unknown) as
  | IoFn
  | undefined;

if (!resolvedIoFn) {
  // If we don't have a callable `io`, throw a clear error so devs can fix package/version mismatch.
  throw new Error(
    "[socket] could not resolve `io` from socket.io-client import. Check your installed socket.io-client version and tsconfig interop settings."
  );
}

/** Minimal socket type alias (we cast the runtime socket to this).
 *  We keep it intentionally small to avoid depending on full socket.io-client types.
 */
type EventHandler = (...args: unknown[]) => void;
type MinimalSocket = {
  on: (ev: string, handler: EventHandler) => void;
  off: (ev?: string, handler?: EventHandler) => void;
  emit: (ev: string, ...args: unknown[]) => void;
  connected?: boolean;
  disconnect?: () => void;
};

/** Create the socket (cast runtime result to MinimalSocket). */
console.log("[socket] connecting to", API_BASE);
const socket = resolvedIoFn(API_BASE, {
  autoConnect: true,
  transports: ["websocket", "polling"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  timeout: 20000,
}) as unknown as MinimalSocket;

/**
 * Runtime guards and normalizer (no `any`).
 */
function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

function normalizeReading(payload: unknown): SensorReading | null {
  if (!isObject(payload)) return null;

  // clone shallowly to avoid mutating original
  const p: Record<string, unknown> = { ...payload };

  // map id -> _id if present
  if (typeof p.id === "string" && typeof p._id === "undefined") {
    p._id = p.id;
  }

  // normalize timestamp if it's a Date object (convert to ISO string)
  // or if it's numeric make it a string (optional — adjust to your SensorReading)
  const ts = p.timestamp ?? p.ts ?? p.time;
  if (ts instanceof Date) {
    p.timestamp = ts.toISOString();
  } else if (typeof ts === "number") {
    p.timestamp = String(ts);
  }

  // Cast to SensorReading only after shallow normalization.
  // This relies on your SensorReading definition; it is still a runtime cast.
  return p as unknown as SensorReading;
}

/**
 * Public API: subscribe/unsubscribe helpers and typed on/off for 'reading:new'.
 * We avoid attaching arbitrary properties to functions (no `(fn as any).__handler`).
 * Instead we keep a WeakMap from original callback -> handler so offReading works cleanly.
 */
const readingHandlers = new WeakMap<(r: SensorReading) => void, EventHandler>();

export function onReading(fn: (r: SensorReading) => void): void {
  if (readingHandlers.has(fn)) return; // already registered

  const handler: EventHandler = (payload: unknown) => {
    try {
      const r = normalizeReading(payload);
      if (r) fn(r);
    } catch (e) {
      // keep safe: don't propagate malformed payloads
      // eslint-disable-next-line no-console
      console.error("[socket] onReading handler error:", e);
    }
  };

  readingHandlers.set(fn, handler);
  socket.on("reading:new", handler);
}

export function offReading(fn?: (r: SensorReading) => void): void {
  if (!fn) {
    // remove all handlers for this event
    socket.off("reading:new");
    return;
  }
  const handler = readingHandlers.get(fn);
  if (handler) {
    socket.off("reading:new", handler);
    readingHandlers.delete(fn);
  } else {
    // nothing known — safe fallback
    socket.off("reading:new");
  }
}

/** Optional convenience: emit subscribe/unsubscribe events (if your server supports them) */
export function subscribeDevice(deviceId: string): void {
  socket.emit("subscribe", { deviceId });
}
export function unsubscribeDevice(deviceId: string): void {
  socket.emit("unsubscribe", { deviceId });
}

/** Full fruit detection data from Raspberry Pi */
export interface FruitUpdateData {
  label: string;
  confidence: number;
  grade: string;
  freshness_index: number;
  sensors: {
    temperature?: number | null;
    humidity?: number | null;
    pressure?: number | null;
    gas_resistance?: number | null;
  };
  image?: string | null; // base64 JPEG
  timestamp: number;
  deviceId: string;
}

const fruitHandlers = new WeakMap<(data: FruitUpdateData) => void, EventHandler>();

export function onFruitUpdate(fn: (data: FruitUpdateData) => void): void {
  if (fruitHandlers.has(fn)) return;

  const handler: EventHandler = (payload: unknown) => {
    try {
      if (isObject(payload)) {
        fn(payload as unknown as FruitUpdateData);
      }
    } catch (e) {
      console.error("[socket] onFruitUpdate handler error:", e);
    }
  };

  fruitHandlers.set(fn, handler);
  socket.on("fruit_update", handler);
}

export function offFruitUpdate(fn?: (data: FruitUpdateData) => void): void {
  if (!fn) {
    socket.off("fruit_update");
    return;
  }
  const handler = fruitHandlers.get(fn);
  if (handler) {
    socket.off("fruit_update", handler);
    fruitHandlers.delete(fn);
  } else {
    socket.off("fruit_update");
  }
}

export default socket;
