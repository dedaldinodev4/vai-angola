import { LIMITS, MESSAGES } from "../constants";
import type { Itinerary, PersonalError, PersonalState, Result } from "../types";


const fail = (error: PersonalError): Result => ({ ok: false, error });
const ok = (state: PersonalState): Result => ({ ok: true, state });

type ValidateNameResult = { ok: true; name: string } | { ok: false; error: PersonalError }

/** Nome sem espaços nas pontas; erro se vazio ou longo demais. */
export function validateName(name: string): ValidateNameResult {
  const trimmed = name.trim();
  if (trimmed === "")
    return {
      ok: false,
      error: "name-empty"
    };

  if (trimmed.length > LIMITS.nameMax)
    return {
      ok: false,
      error: "name-too-long"
    };

  return {
    ok: true,
    name: trimmed
  };
}

export function isFavorite(state: PersonalState, destinationId: string): boolean {
  return state.favorites.includes(destinationId);
}

export function toggleFavorite(state: PersonalState, destinationId: string): Result {
  if (state.favorites.includes(destinationId)) {
    return ok({ ...state, favorites: state.favorites.filter((id) => id !== destinationId) });
  }

  if (state.favorites.length >= LIMITS.favorites)
    return fail("favorites-limit");

  return ok({ ...state, favorites: [...state.favorites, destinationId] });
}

//* create an itinerary *//
export function createItinerary(
  state: PersonalState,
  input: { id: string; name: string; now: string }): Result {
  const name = validateName(input.name);

  if (!name.ok)
    return fail(name.error);

  if (state.itineraries.length >= LIMITS.itineraries)
    return fail("itineraries-limit");

  const itinerary: Itinerary = {
    id: input.id,
    name: name.name,
    stops: [],
    createdAt: input.now,
    updatedAt: input.now
  };

  return ok({ ...state, itineraries: [...state.itineraries, itinerary] });
}

//* update an itinerary *//
function updateItinerary(
  state: PersonalState,
  id: string,
  update: (itinerary: Itinerary) => Itinerary | PersonalError,
): Result {
  const index = state.itineraries.findIndex((i) => i.id === id);

  if (index === -1) 
    return fail("not-found");

  const result = update(state.itineraries[index]);
  if (typeof result === "string") 
    return fail(result);

  const itineraries = [...state.itineraries];
  itineraries[index] = result;

  return ok({ ...state, itineraries });
}

//* rename an itinerary *//
export function renameItinerary(state: PersonalState, id: string, name: string, now: string): Result {
  const valid = validateName(name);
  if (!valid.ok) 
    return fail(valid.error);

  return updateItinerary(state, id, (i) => ({ ...i, name: valid.name, updatedAt: now }));
}

//* delete an itinerary *//
export function deleteItinerary(state: PersonalState, id: string): Result {
  if (!state.itineraries.some((i) => i.id === id)) 
    return fail("not-found");
  return ok({ ...state, itineraries: state.itineraries.filter((i) => i.id !== id) });
}

//* add a stop *//
export function addStop(state: PersonalState, id: string, destinationId: string, now: string): Result {
  return updateItinerary(state, id, (i) => {
    if (i.stops.includes(destinationId)) 
      return "duplicate-stop";

    if (i.stops.length >= LIMITS.stops) 
      return "stops-limit";

    return { ...i, stops: [...i.stops, destinationId], updatedAt: now };
  });
}

//* remove a stop *//
export function removeStop(state: PersonalState, id: string, destinationId: string, now: string): Result {
  return updateItinerary(state, id, (i) => {
    if (!i.stops.includes(destinationId)) 
      return "not-found";

    return { ...i, stops: i.stops.filter((s) => s !== destinationId), updatedAt: now };
  });
}

/** Move a paragem da posição `from` para `to` (índices base 0). */
export function moveStop(state: PersonalState, id: string, from: number, to: number, now: string): Result {
  return updateItinerary(state, id, (i) => {
    const last = i.stops.length - 1;
    const valid = (n: number) => Number.isInteger(n) && n >= 0 && n <= last;
    if (!valid(from) || !valid(to)) 
      return "invalid-position";

    if (from === to) 
      return i;
    const stops = [...i.stops];
    const [moved] = stops.splice(from, 1);
    stops.splice(to, 0, moved);
    return { ...i, stops, updatedAt: now };
  });
}

export function errorMessage(error: PersonalError): string {
  return MESSAGES[error];
}
