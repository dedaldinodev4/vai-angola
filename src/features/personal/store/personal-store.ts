"use client";

import { useSyncExternalStore } from "react";
import { loadState, saveState, STORAGE_KEY, type StorageLike } from "./storage";
import { EMPTY_STATE, type PersonalState, type Result, type StorageIssue } from "../types";

export type PersonalSnapshot = {
  ready: boolean;
  data: PersonalState;
  issue: StorageIssue | null;
};


const SERVER_SNAPSHOT: PersonalSnapshot = { ready: false, data: EMPTY_STATE, issue: null };

let snapshot: PersonalSnapshot | null = null;
const listeners = new Set<() => void>();

function getStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null; // acesso bloqueado (modo privado, políticas do navegador)
  }
}

function read(): PersonalSnapshot {
  const storage = getStorage();
  if (!storage) return { ready: true, data: EMPTY_STATE, issue: "unavailable" };
  const { state, issue } = loadState(storage);
  return { ready: true, data: state, issue };
}

function emit() {
  for (const listener of listeners) listener();
}

function onStorageEvent(event: StorageEvent) {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  snapshot = read();
  emit();
}

export function subscribe(listener: () => void): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") window.addEventListener("storage", onStorageEvent);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorageEvent);
  };
}

export function getSnapshot(): PersonalSnapshot {
  if (snapshot === null) snapshot = read();
  return snapshot;
}

export function getServerSnapshot(): PersonalSnapshot {
  return SERVER_SNAPSHOT;
}

/**
 * Aplica uma transição pura. Só grava se for válida; devolve o resultado para a interface mostrar erros.
 * Se o armazenamento falhar, o estado fica em memória e `issue` passa a "write-failed" ou "unavailable".
 */
export function apply(transition: (state: PersonalState) => Result): Result {
  const current = getSnapshot();
  const result = transition(current.data);
  if (!result.ok) return result;

  const storage = getStorage();
  let issue = current.issue;
  if (!storage) {
    issue = "unavailable";
  } else if (!saveState(storage, result.state).ok) {
    issue = "write-failed";
  } else if (issue === "write-failed") {
    issue = null;
  }
  snapshot = { ready: true, data: result.state, issue };
  emit();
  return result;
}

export function usePersonal(): PersonalSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** ID curto e suficientemente único para dados locais. Não exige contexto seguro. */
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
