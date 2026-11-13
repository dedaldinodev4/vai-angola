import { parsePersisted, serializeState } from "../schemas/schema";
import { EMPTY_STATE, type PersonalState, type StorageIssue } from "../types";


export const STORAGE_KEY = "vai-angola:personal";
export const BACKUP_KEY = "vai-angola:personal:backup";


export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type LoadResult = { state: PersonalState; issue: StorageIssue | null };

function backup(storage: StorageLike, raw: string) {
  try {
    storage.setItem(BACKUP_KEY, raw);
  } catch {
    // Sem espaço ou bloqueado: não há mais nada a fazer.
  }
}


export function loadState(storage: StorageLike): LoadResult {
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { state: EMPTY_STATE, issue: "unavailable" };
  }
  if (raw === null) return { state: EMPTY_STATE, issue: null };

  const outcome = parsePersisted(raw);
  switch (outcome.kind) {
    case "ok":
      return { state: outcome.state, issue: null };
    case "partial":
      backup(storage, raw);
      return { state: outcome.state, issue: "corrupt" };
    case "corrupt":
      backup(storage, raw);
      return { state: EMPTY_STATE, issue: "corrupt" };
    case "unsupported-version":
      backup(storage, raw);
      return { state: EMPTY_STATE, issue: "unsupported-version" };
  }
}

export function saveState(storage: StorageLike, state: PersonalState): { ok: boolean } {
  try {
    storage.setItem(STORAGE_KEY, serializeState(state));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
