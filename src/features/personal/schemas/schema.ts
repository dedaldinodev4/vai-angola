import { z } from "zod";
import type { Itinerary, PersonalState } from "../types";
import { LIMITS, STORAGE_VERSION } from "../constants";

const idSchema = z.string().min(1).max(100);

const itinerarySchema = z.object({
  id: idSchema,
  name: z.string().trim().min(1).max(LIMITS.nameMax),
  stops: z.array(idSchema),
  createdAt: z.string().max(40),
  updatedAt: z.string().max(40),
});

type Sanitized = { state: PersonalState; dropped: boolean };


function sanitizeV1(value: Record<string, unknown>): Sanitized {
  let dropped = false;

  const favorites: string[] = [];
  if (Array.isArray(value.favorites)) {
    for (const item of value.favorites) {
      const parsed = idSchema.safeParse(item);
      if (parsed.success && !favorites.includes(parsed.data) && favorites.length < LIMITS.favorites) {
        favorites.push(parsed.data);
      } else {
        dropped = true;
      }
    }
  } else {
    dropped = true;
  }

  const itineraries: Itinerary[] = [];
  if (Array.isArray(value.itineraries)) {
    for (const item of value.itineraries) {
      const parsed = itinerarySchema.safeParse(item);
      if (!parsed.success || itineraries.some((i) => i.id === parsed.data.id) || itineraries.length >= LIMITS.itineraries) {
        dropped = true;
        continue;
      }
      const stops = [...new Set(parsed.data.stops)].slice(0, LIMITS.stops);
      if (stops.length !== parsed.data.stops.length) dropped = true;
      itineraries.push({ ...parsed.data, stops });
    }
  } else {
    dropped = true;
  }

  return { state: { version: STORAGE_VERSION, favorites, itineraries }, dropped };
}

export type ParseOutcome =
  | { kind: "ok"; state: PersonalState }
  | { kind: "partial"; state: PersonalState }
  | { kind: "corrupt" }
  | { kind: "unsupported-version" };


export function parsePersisted(raw: string): ParseOutcome {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { kind: "corrupt" };
  }
  if (typeof json !== "object" || json === null || Array.isArray(json)) return { kind: "corrupt" };

  const record = json as Record<string, unknown>;
  if (record.version === STORAGE_VERSION) {
    const { state, dropped } = sanitizeV1(record);
    return dropped ? { kind: "partial", state } : { kind: "ok", state };
  }
  if (typeof record.version === "number" && record.version > STORAGE_VERSION) return { kind: "unsupported-version" };
  return { kind: "corrupt" };
}

export function serializeState(state: PersonalState): string {
  return JSON.stringify(state);
}
