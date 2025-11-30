// src/hooks/useReadings.ts
import { useEffect, useRef, useState } from "react";
import type { SensorReading } from "../types/reading";
import socket, { onReading, offReading } from "../api/socket";
import { fetchReadings } from "../api/apiClient";

/**
 * Runtime guards (no `any`) to normalize various server response shapes.
 */
function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

function isSensorReading(x: unknown): x is SensorReading {
  if (!isObject(x)) return false;
  // Minimal duck-typing: check for at least one expected property
  return "deviceId" in x || "ts" in x || "timestamp" in x || "_id" in x || "id" in x;
}

function isSensorReadingArray(x: unknown): x is SensorReading[] {
  return Array.isArray(x) && (x as unknown[]).every((el) => isSensorReading(el));
}

function isReadingsEnvelope(x: unknown): x is { readings: SensorReading[]; count?: number } {
  if (!isObject(x)) return false;
  const maybe = x["readings"];
  return Array.isArray(maybe) && (maybe as unknown[]).every((el) => isSensorReading(el));
}

function isDataArrayEnvelope(x: unknown): x is { data: SensorReading[] } {
  if (!isObject(x)) return false;
  const maybe = x["data"];
  return Array.isArray(maybe) && (maybe as unknown[]).every((el) => isSensorReading(el));
}

/**
 * useReadings hook (backend-compatible)
 */
export function useReadings(opts?: {
  deviceId?: string | null;
  limit?: number;
  autoRefresh?: boolean; // re-sync on socket connect
}) {
  const { deviceId = null, limit = 200, autoRefresh = true } = opts ?? {};
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const latestRef = useRef<SensorReading[]>([]);
  const mountedRef = useRef(true);
  const pageRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Normalize fetchReadings response to SensorReading[]
  async function loadInitial(page = 0, l = limit) {
    try {
      // treat server response as unknown and narrow with guards
      const respUnknown: unknown = await fetchReadings({ deviceId: deviceId ?? undefined, limit: l, page });

      let data: SensorReading[] = [];

      if (!respUnknown) {
        data = [];
      } else if (isSensorReadingArray(respUnknown)) {
        data = respUnknown;
      } else if (isReadingsEnvelope(respUnknown)) {
        data = respUnknown.readings;
      } else if (isDataArrayEnvelope(respUnknown)) {
        data = respUnknown.data;
      } else {
        data = [];
      }

      if (!mountedRef.current) return;
      latestRef.current = data;
      setReadings(data);
      pageRef.current = page;
    } catch (err) {
      console.error("useReadings: fetchReadings error:", err);
    }
  }

  useEffect(() => {
    // initial load
    loadInitial(0, limit);

    // handler for incoming reading events (onReading from socket exports SensorReading)
    const handleReading = (r: SensorReading) => {
      // treat incoming as unknown, then narrow
      const payload: unknown = r as unknown;
      if (!isObject(payload)) return;

      // operate on a shallow copy as Record<string, unknown>
      const rec = { ...payload } as Record<string, unknown>;

      // normalize id -> _id if needed (use index access to avoid TS 'never' issues)
      if (!("_id" in rec) && "id" in rec && typeof rec["id"] === "string") {
        rec["_id"] = rec["id"];
      }

      // enforce deviceId filter if present
      if (deviceId && typeof rec["deviceId"] === "string" && rec["deviceId"] !== deviceId) return;

      const readingTyped = rec as unknown as SensorReading;

      // update refs/state
      latestRef.current = [readingTyped, ...latestRef.current].slice(0, limit);
      setReadings((prev) => {
        if (prev[0]?._id && readingTyped._id && prev[0]._id === readingTyped._id) return prev; // dedupe
        return [readingTyped, ...prev].slice(0, limit);
      });
    };

    // Try using exported wrapper functions if available
    let subscribedViaWrapper = false;
    try {
      if (typeof onReading === "function") {
        onReading(handleReading);
        subscribedViaWrapper = true;
      }
    } catch (e) {
      subscribedViaWrapper = false;
    }

    // Always add raw listener as fallback (socket is typed minimally)
    socket.on("reading:new", handleReading);

    // Re-sync on connect if enabled
    function handleConnect() {
      if (!autoRefresh) return;
      loadInitial(0, limit);
    }
    socket.on("connect", handleConnect);

    // cleanup
    return () => {
      try {
        if (subscribedViaWrapper && typeof offReading === "function") {
          offReading(handleReading);
        }
      } catch {
        // ignore
      }
      socket.off("reading:new", handleReading);
      socket.off("connect", handleConnect);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId, limit, autoRefresh]);

  // fetch older pages (page 1,2...) - appends to list
  async function fetchMore(page = pageRef.current + 1, l = limit) {
    try {
      const respUnknown: unknown = await fetchReadings({ deviceId: deviceId ?? undefined, limit: l, page });

      let data: SensorReading[] = [];
      if (!respUnknown) data = [];
      else if (isSensorReadingArray(respUnknown)) data = respUnknown;
      else if (isReadingsEnvelope(respUnknown)) data = respUnknown.readings;
      else if (isDataArrayEnvelope(respUnknown)) data = respUnknown.data;
      else data = [];

      if (!mountedRef.current) return;

      setReadings((prev) => {
        const seen = new Set(prev.map((r) => r._id));
        const toAdd = data.filter((r) => !seen.has(r._id));
        return [...prev, ...toAdd].slice(0, 2000);
      });
      pageRef.current = page;
    } catch (err) {
      console.error("useReadings.fetchMore error:", err);
    }
  }

  // full reload (reset page)
  async function reload() {
    pageRef.current = 0;
    await loadInitial(0, limit);
  }

  return {
    readings,
    latestReading: readings[0] ?? null,
    socket,
    fetchMore,
    reload,
  };
}

export default useReadings;
