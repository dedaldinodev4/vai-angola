"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import {
  fieldClass,
  primaryButtonClass,
  secondaryButtonClass
} from "@/components/ui/styles";

import type { Destination } from "@/types";
import {
  addStop, deleteItinerary,
  errorMessage, moveStop,
  removeStop, renameItinerary
} from "../utils/state";
import { apply } from "../store/personal-store";
import type { Itinerary } from "../types";

type ItineraryEditorProps = {
  itinerary: Itinerary;
  destinations: Destination[];
  onDeleted: (name: string) => void;
};

const now = () => new Date().toISOString();

export function ItineraryEditor({ itinerary, destinations, onDeleted }: ItineraryEditorProps) {
  const byId = new Map(destinations.map((d) => [d.id, d]));
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(itinerary.name);
  const [nameError, setNameError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [addId, setAddId] = useState("");
  const [message, setMessage] = useState("");
  const listRef = useRef<HTMLOListElement>(null);
  const pendingFocus = useRef<{ id: string; dir: "up" | "down" } | null>(null);
  const renameId = useId();
  const renameErrorId = useId();
  const addSelectId = useId();

  const { stops } = itinerary;
  const available = destinations.filter((d) => !stops.includes(d.id));

  // Depois de mover, o elemento é reposicionado no DOM: devolvemos o foco ao mesmo botão.
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    const find = (dir: string) => listRef.current?.querySelector<HTMLButtonElement>(`[data-move="${target.id}:${dir}"]`);
    const primary = find(target.dir);
    const fallback = find(target.dir === "up" ? "down" : "up");
    (primary && !primary.disabled ? primary : fallback)?.focus();
  }, [stops]);

  const move = (index: number, delta: -1 | 1) => {
    const id = stops[index];
    const result = apply((s) => moveStop(s, itinerary.id, index, index + delta, now()));
    if (!result.ok) return setMessage(errorMessage(result.error));
    pendingFocus.current = { id, dir: delta === -1 ? "up" : "down" };
    setMessage(`${byId.get(id)?.name ?? "Paragem"} movida para a posição ${index + delta + 1} de ${stops.length}.`);
  };

  const remove = (id: string) => {
    const result = apply((s) => removeStop(s, itinerary.id, id, now()));
    setMessage(result.ok ? `${byId.get(id)?.name ?? "Paragem"} removida do roteiro.` : errorMessage(result.error));
  };

  const add = (event: React.FormEvent) => {
    event.preventDefault();
    if (!addId) return;
    const result = apply((s) => addStop(s, itinerary.id, addId, now()));
    if (result.ok) {
      setMessage(`${byId.get(addId)?.name ?? "Destino"} adicionado ao roteiro.`);
      setAddId("");
    } else {
      setMessage(errorMessage(result.error));
    }
  };

  const rename = (event: React.FormEvent) => {
    event.preventDefault();
    const result = apply((s) => renameItinerary(s, itinerary.id, draft, now()));
    if (!result.ok) return setNameError(errorMessage(result.error));
    setNameError(null);
    setRenaming(false);
    setMessage("Roteiro renomeado.");
  };

  const confirmedDelete = () => {
    const result = apply((s) => deleteItinerary(s, itinerary.id));
    if (result.ok) onDeleted(itinerary.name);
    else setMessage(errorMessage(result.error));
  };

  return (
    <section aria-labelledby={`roteiro-${itinerary.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        {renaming ? (
          <form onSubmit={rename} noValidate className="min-w-0 flex-1 basis-72">
            <label htmlFor={renameId} className="font-semibold">
              Nome do roteiro
            </label>
            <div className="mt-1 flex flex-wrap items-start gap-3">
              <input
                id={renameId}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setNameError(null);
                }}
                maxLength={60}
                autoFocus
                aria-invalid={nameError ? true : undefined}
                aria-describedby={nameError ? renameErrorId : undefined}
                className={`${fieldClass} mt-0 min-w-0 flex-1 basis-48`}
              />
              <button type="submit" className={primaryButtonClass}>
                Guardar nome
              </button>
              <button
                type="button"
                className={`${secondaryButtonClass} min-h-12`}
                onClick={() => {
                  setRenaming(false);
                  setDraft(itinerary.name);
                  setNameError(null);
                }}
              >
                Cancelar
              </button>
            </div>
            {nameError && (
              <p id={renameErrorId} role="alert" className="mt-2 text-sm font-semibold text-terracotta-deep">
                {nameError}
              </p>
            )}
          </form>
        ) : (
          <>
            <h2 id={`roteiro-${itinerary.id}`} className="text-[clamp(1.75rem,1.2rem+2vw,2.75rem)]">
              {itinerary.name}
            </h2>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() => {
                setDraft(itinerary.name);
                setRenaming(true);
              }}
            >
              Renomear
            </button>
          </>
        )}
      </div>

      <p className="mt-2 text-sm text-ink/75">
        {stops.length} {stops.length === 1 ? "paragem" : "paragens"}. Guardado apenas neste navegador.
      </p>

      {stops.length === 0 ? (
        <p className="mt-8 max-w-xl text-lg text-ink/80">
          Este roteiro ainda não tem paragens. Escolhe um destino abaixo ou adiciona-o na ficha de cada destino.
        </p>
      ) : (
        <ol ref={listRef} className="mt-8">
          {stops.map((id, index) => {
            const destination = byId.get(id);
            return (
              <li
                key={id}
                className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-3 border-t border-ink/25 py-5 last:border-b sm:grid-cols-[3rem_1fr_auto]"
              >
                <span className="font-display text-3xl leading-none" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  {destination ? (
                    <>
                      <p className="text-sm font-semibold text-olive-deep">{destination.province}</p>
                      <Link
                        href={`/destinations/${destination.slug}`}
                        className="font-display text-2xl underline-offset-4 hover:underline"
                      >
                        {destination.name}
                      </Link>
                    </>
                  ) : (
                    <p className="font-semibold">Destino indisponível</p>
                  )}
                </div>
                <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1 sm:justify-end">
                  <button
                    type="button"
                    data-move={`${id}:up`}
                    disabled={index === 0}
                    className={secondaryButtonClass}
                    aria-label={`Subir ${destination?.name ?? "paragem"} (posição ${index + 1} de ${stops.length})`}
                    onClick={() => move(index, -1)}
                  >
                    Subir
                  </button>
                  <button
                    type="button"
                    data-move={`${id}:down`}
                    disabled={index === stops.length - 1}
                    className={secondaryButtonClass}
                    aria-label={`Descer ${destination?.name ?? "paragem"} (posição ${index + 1} de ${stops.length})`}
                    onClick={() => move(index, 1)}
                  >
                    Descer
                  </button>
                  <button
                    type="button"
                    className={secondaryButtonClass}
                    aria-label={`Remover ${destination?.name ?? "paragem"} do roteiro`}
                    onClick={() => remove(id)}
                  >
                    Remover
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <form onSubmit={add} className="mt-8">
        <label htmlFor={addSelectId} className="font-semibold">
          Adicionar paragem
        </label>
        {available.length === 0 ? (
          <p className="mt-2 text-ink/75">Todos os destinos disponíveis já estão neste roteiro.</p>
        ) : (
          <div className="mt-1 flex flex-wrap items-start gap-3">
            <select
              id={addSelectId}
              value={addId}
              onChange={(e) => setAddId(e.target.value)}
              className={`${fieldClass} mt-0 min-w-0 flex-1 basis-56`}
            >
              <option value="">Escolhe um destino</option>
              {available.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.province})
                </option>
              ))}
            </select>
            <button type="submit" disabled={!addId} className={`${primaryButtonClass} disabled:cursor-not-allowed disabled:bg-ink/30`}>
              Adicionar
            </button>
          </div>
        )}
      </form>

      <p role="status" className="mt-4 min-h-6 text-sm text-ink/80">
        {message}
      </p>

      <div className="mt-10 border-t border-ink/20 pt-6">
        {confirmDelete ? (
          <div role="group" aria-label="Confirmar apagar roteiro">
            <p className="font-semibold">
              Apagar o roteiro “{itinerary.name}”? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" className={primaryButtonClass} onClick={confirmedDelete}>
                Sim, apagar
              </button>
              <button
                type="button"
                className={`${secondaryButtonClass} min-h-12`}
                onClick={() => setConfirmDelete(false)}
                autoFocus
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={secondaryButtonClass} onClick={() => setConfirmDelete(true)}>
            Apagar roteiro
          </button>
        )}
      </div>
    </section>
  );
}
