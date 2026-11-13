import type { PersonalError } from "../types";

export const STORAGE_VERSION = 1 as const;

export const LIMITS = {
  nameMax: 60,
  itineraries: 20,
  stops: 30,
  favorites: 200,
} as const;

export const MESSAGES: Record<PersonalError, string> = {
  "name-empty": "Escreve um nome para o roteiro.",
  "name-too-long": `O nome pode ter no máximo ${LIMITS.nameMax} caracteres.`,
  "itineraries-limit": `Chegaste ao limite de ${LIMITS.itineraries} roteiros. Apaga um para criar outro.`,
  "favorites-limit": `Chegaste ao limite de ${LIMITS.favorites} favoritos.`,
  "not-found": "Este item já não existe.",
  "duplicate-stop": "Este destino já está no roteiro.",
  "stops-limit": `Um roteiro pode ter no máximo ${LIMITS.stops} paragens.`,
  "invalid-position": "Posição inválida.",
};