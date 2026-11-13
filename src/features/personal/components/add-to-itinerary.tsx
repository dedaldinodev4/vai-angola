"use client";

import Link from "next/link";
import { useId, useState } from "react";

import {
  primaryButtonClass,
  secondaryButtonClass,
  fieldClass
} from "@/components/ui/styles";

import {
  addStop, createItinerary,
  errorMessage, removeStop
} from "../utils/state";
import { apply, newId, usePersonal } from "../store/personal-store";


type AddToItineraryProps = {
  destinationId: string;
  destinationName: string;
};

export function AddToItinerary({ destinationId, destinationName }: AddToItineraryProps) {
  const { ready, data } = usePersonal();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const nameId = useId();
  const errorId = useId();

  if (!ready) {
    return (
      <section aria-labelledby="add-roteiro-title" aria-busy="true" className="mt-10 border-t border-ink/20 pt-6">
        <h2 id="add-roteiro-title" className="text-2xl">
          Adicionar a um roteiro
        </h2>
        <p className="mt-3 text-ink/70">A carregar os teus roteiros...</p>
      </section>
    );
  }

  const toggle = (itineraryId: string, itineraryName: string, included: boolean) => {
    const now = new Date().toISOString();
    const result = apply((s) =>
      included ? removeStop(s, itineraryId, destinationId, now) : addStop(s, itineraryId, destinationId, now),
    );
    setMessage(
      result.ok
        ? included
          ? `${destinationName} removido de ${itineraryName}.`
          : `${destinationName} adicionado a ${itineraryName}.`
        : errorMessage(result.error),
    );
  };

  const createAndAdd = (event: React.FormEvent) => {
    event.preventDefault();
    const now = new Date().toISOString();
    const id = newId();
    const result = apply((s) => {
      const created = createItinerary(s, { id, name, now });
      return created.ok ? addStop(created.state, id, destinationId, now) : created;
    });
    if (!result.ok) {
      setError(errorMessage(result.error));
      return;
    }
    setError(null);
    setMessage(`Roteiro criado e ${destinationName} adicionado.`);
    setName("");
  };

  return (
    <section aria-labelledby="add-roteiro-title" className="mt-10 border-t border-ink/20 pt-6">
      <h2 id="add-roteiro-title" className="text-2xl">
        Adicionar a um roteiro
      </h2>

      {data.itineraries.length > 0 && (
        <ul className="mt-4 space-y-3">
          {data.itineraries.map((itinerary) => {
            const included = itinerary.stops.includes(destinationId);
            return (
              <li key={itinerary.id} className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  <span className="font-semibold">{itinerary.name}</span>
                  <span className="block text-sm text-ink/75">
                    {itinerary.stops.length} {itinerary.stops.length === 1 ? "paragem" : "paragens"}
                    {included ? ", inclui este destino" : ""}
                  </span>
                </span>
                <button
                  type="button"
                  className={secondaryButtonClass}
                  aria-label={`${included ? "Remover" : "Adicionar"} ${destinationName} ${included ? "de" : "a"} ${itinerary.name}`}
                  onClick={() => toggle(itinerary.id, itinerary.name, included)}
                >
                  {included ? "Remover" : "Adicionar"}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <form onSubmit={createAndAdd} className="mt-6" noValidate>
        <label htmlFor={nameId} className="font-semibold">
          {data.itineraries.length > 0 ? "Ou cria um novo roteiro" : "Cria o teu primeiro roteiro"}
        </label>
        <div className="mt-1 flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1 basis-56">
            <input
              id={nameId}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              maxLength={60}
              placeholder="Ex.: Fim de semana no litoral"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className={`${fieldClass} mt-0`}
            />
          </div>
          <button type="submit" className={primaryButtonClass}>
            Criar e adicionar
          </button>
        </div>
        {error && (
          <p id={errorId} role="alert" className="mt-2 text-sm font-semibold text-terracotta-deep">
            {error}
          </p>
        )}
      </form>

      <p role="status" className="mt-4 min-h-6 text-sm text-ink/80">
        {message}
      </p>
      <Link href="/itineraries" className="font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink">
        Ver os meus roteiros
      </Link>
    </section>
  );
}
