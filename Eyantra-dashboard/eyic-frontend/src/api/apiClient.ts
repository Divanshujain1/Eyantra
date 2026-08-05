// src/api/apiClient.ts
import axios from "axios";
import type { SensorReading } from "../types/reading";
import type { AxiosResponse } from "axios";

/**
 * Small runtime-shim types (no `any` anywhere).
 */
type ViteEnv = { VITE_API_BASE?: string };
type ImportMetaShim = { env?: ViteEnv };
type ProcessEnvShim = { REACT_APP_API_BASE?: string };
type ProcessShim = { env?: ProcessEnvShim };
type WindowWithApiBase = Window & { __API_BASE?: string };

/**
 * Runtime type guards for server responses — avoid using `any`.
 */
function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

function isSensorReadingArray(x: unknown): x is SensorReading[] {
  return Array.isArray(x) && x.every((el) => isSensorReading(el));
}

function isSensorReading(x: unknown): x is SensorReading {
  if (!isObject(x)) return false;
  // Minimal duck-typing: check for common reading fields (adjust to your real type)
  // Example SensorReading shape: { id?: string; deviceId?: string; ts?: string | number; values?: Record<string, number> }
  // Be permissive here; strengthen if you know exact schema.
  const possibleTs = "ts" in x;
  const possibleDevice = "deviceId" in x;
  return Boolean(possibleTs || possibleDevice);
}

function isReadingsResponse(x: unknown): x is { readings: SensorReading[]; count?: number } {
  if (!isObject(x)) return false;
  const r = (x as Record<string, unknown>)["readings"];
  return Array.isArray(r) && (r as unknown[]).every((i) => isSensorReading(i));
}

function isDataArrayResponse(x: unknown): x is { data: SensorReading[] } {
  if (!isObject(x)) return false;
  const d = (x as Record<string, unknown>)["data"];
  return Array.isArray(d) && (d as unknown[]).every((i) => isSensorReading(i));
}

/**
 * Resolve API base URL robustly.
 *
 * Priority:
 *  1. import.meta.env.VITE_API_BASE (Vite)
 *  2. process.env.REACT_APP_API_BASE (CRA / webpack)
 *  3. window.__API_BASE (explicit dev override)
 *  4. fallback http://localhost:4000
 */
function resolveApiBase(): string {
  // Vite (narrow typed access without `any`)
  const vite =
    typeof import.meta !== "undefined"
      ? ((import.meta as unknown) as ImportMetaShim).env?.VITE_API_BASE
      : undefined;

  // CRA / Node env (narrow typed access)
  const cra =
    typeof process !== "undefined" ? ((process as unknown) as ProcessShim).env?.REACT_APP_API_BASE : undefined;

  // Optional window override (narrow typed)
  const win = typeof window !== "undefined" ? (window as WindowWithApiBase).__API_BASE : undefined;

  const fallback = "http://localhost:4000";
  const base = vite ?? cra ?? win ?? fallback;
  return String(base).replace(/\/$/, "");
}

export const API_BASE = resolveApiBase();
console.log("[apiClient] API_BASE =", API_BASE);

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

/**
 * fetchReadings - Normalizes a few common server shapes
 *  - SensorReading[]
 *  - { readings: SensorReading[], count?: number }
 *  - { data: SensorReading[] }
 *
 * Returns null when shape is unrecognized.
 */
export async function fetchReadings(params?: {
  deviceId?: string;
  limit?: number;
  page?: number;
}): Promise<SensorReading[] | { readings: SensorReading[]; count?: number } | null> {
  try {
    const res: AxiosResponse<unknown> = await api.get("/api/readings", { params });

    const d = res?.data;
    if (!d) return null;

    // direct array
    if (isSensorReadingArray(d)) return d;

    // { readings: [...] }
    if (isReadingsResponse(d)) return { readings: d.readings, count: d.count };

    // { data: [...] }
    if (isDataArrayResponse(d)) return d.data;

    // unknown shape
    return null;
  } catch (err) {
    // keep original error behavior
    console.error("[apiClient] fetchReadings error:", err);
    throw err;
  }
}

export function fetchImageUrl(imageFileId?: string | null): string | null {
  if (!imageFileId) return null;
  return `${API_BASE}/api/images/${imageFileId}`;
}

export default api;
