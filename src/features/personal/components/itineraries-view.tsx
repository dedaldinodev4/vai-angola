"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";

import { fieldClass, primaryButtonClass } from "@/components/ui/styles";
import type { Destination } from "@/types";

import { createItinerary, errorMessage } from "../utils/state";
import { apply, newId, usePersonal } from "../store/personal-store";

import { ItineraryEditor } from "./itinerary-editor";
import { StorageNotice } from "./storage-notice";


export function ItinerariesView({ destinations }: { destinations: Destination[] }) {
  const { ready, data, issue } = usePersonal();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameId = useId();
  const errorId = useId();

  if (!ready) {
    return (
      <p role="status" className="mt-10 text-ink/70">
        A carregar os teus roteiros...
      </p>
    );
  }

  const { itineraries } = data;
  const selected = itineraries.find((i) => i.id === selectedId) ?? itineraries[0];

  const create = (event: React.FormEvent) => {
    event.preventDefault();
    const id = newId();
    const result = apply((s) => createItinerary(s, { id, name, now: new Date().toISOString() }));
    if (!result.ok) return setError(errorMessage(result.error));
    setError(null);
    setName("");
    setSelectedId(id);
    setNotice("");
  };

  return (
    <div className="mt-10">
      <StorageNotice issue={issue} />
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none">
            Os teus roteiros
          </h2>

          <form onSubmit={create} noValidate className="mt-6">
            <label htmlFor={nameId} className="font-semibold">
              Nome do novo roteiro
            </label>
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
              className={fieldClass}
            />
            {error && (
              <p id={errorId} role="alert" className="mt-2 text-sm font-semibold text-terracotta-deep">
                {error}
              </p>
            )}
            <button type="submit" className={`${primaryButtonClass} mt-3`}>
              Criar roteiro
            </button>
          </form>

          {notice && (
            <p role="status" className="mt-6 text-sm text-ink/80">
              {notice}
            </p>
          )}

          {itineraries.length > 0 && (
            <ul className="mt-8">
              {itineraries.map((itinerary) => {
                const active = itinerary.id === selected?.id;
                return (
                  <li key={itinerary.id} className="border-t border-ink/25 last:border-b">
                    <button
                      type="button"
                      aria-current={active ? "true" : undefined}
                      onClick={() => setSelectedId(itinerary.id)}
                      className={`flex w-full min-h-14 items-baseline justify-between gap-4 px-1 py-3 text-left transition-colors duration-(--duration-fast) hover:bg-sand/50 ${active ? "bg-sand/60" : ""
                        }`}
                    >
                      <span className={`font-display text-xl ${active ? "font-semibold" : ""}`}>{itinerary.name}</span>
                      <span className="shrink-0 text-sm text-ink/75">
                        {itinerary.stops.length} {itinerary.stops.length === 1 ? "paragem" : "paragens"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="lg:col-span-8">
          {selected ? (
            <ItineraryEditor
              key={selected.id}
              itinerary={selected}
              destinations={destinations}
              onDeleted={(deletedName) => {
                setSelectedId(null);
                setNotice(`Roteiro “${deletedName}” apagado.`);
                headingRef.current?.focus();
              }}
            />
          ) : (
            <div className="max-w-xl">
              <h2 className="text-3xl">Ainda não tens roteiros</h2>
              <p className="mt-3 text-lg text-ink/80">
                Dá um nome ao primeiro e junta destinos pela ordem em que os queres visitar. Podes também adicionar
                destinos a partir da ficha de cada um.
              </p>
              <Link
                href="/explore"
                className="mt-6 inline-block font-semibold text-terracotta-deep underline decoration-2 underline-offset-4 hover:text-ink"
              >
                Explorar destinos
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
