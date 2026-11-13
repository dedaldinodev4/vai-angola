import { STORAGE_VERSION } from "../constants";

export type Itinerary = {
  id: string;
  name: string;
  stops: string[];
  createdAt: string;
  updatedAt: string;
};

export type PersonalState = {
  version: typeof STORAGE_VERSION;
  favorites: string[];
  itineraries: Itinerary[];
};

export const EMPTY_STATE: PersonalState = Object.freeze({
  version: STORAGE_VERSION,
  favorites: [],
  itineraries: [],
}) as PersonalState;


export type StorageIssue = "corrupt" | "unsupported-version" | "unavailable" | "write-failed";

export type PersonalError =
  | "name-empty"
  | "name-too-long"
  | "itineraries-limit"
  | "favorites-limit"
  | "not-found"
  | "duplicate-stop"
  | "stops-limit"
  | "invalid-position";

export type Result = { ok: true; state: PersonalState } | { ok: false; error: PersonalError };
