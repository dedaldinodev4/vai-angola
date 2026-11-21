"use client";

import Link from "next/link";

import { DestinationCard } from "@/features/destinations/components/destination-card";
import { primaryButtonClass } from "@/components/ui/styles";

import type { Destination } from "@/types";

import { usePersonal } from "../store/personal-store";
import { StorageNotice } from "./storage-notice";

export function FavoritesView({ destinations }: { destinations: Destination[] }) {
  const { ready, data, issue } = usePersonal();

  if (!ready) {
    return (
      <p role="status" className="mt-10 text-ink/70">
        A carregar os teus favoritos...
      </p>
    );
  }

  const byId = new Map(destinations.map((d) => [d.id, d]));
  const saved = [...data.favorites]
    .reverse()
    .map((id) => byId.get(id))
    .filter((d): d is Destination => d !== undefined);
  const missing = data.favorites.length - saved.length;

  return (
    <div className="mt-10">
      <StorageNotice issue={issue} />

      {saved.length === 0 ? (
        <div className="max-w-xl">
          <h2 className="text-3xl">Ainda não guardaste nenhum destino</h2>
          <p className="mt-3 text-lg text-ink/80">
            Usa o coração nos cartões ou na ficha de cada destino para os guardares aqui.
          </p>
          <Link href="/explore" className={`${primaryButtonClass} mt-6`}>
            Explorar destinos
          </Link>
        </div>
      ) : (
        <>
          <p role="status" className="text-ink/80">
            {saved.length} {saved.length === 1 ? "destino guardado" : "destinos guardados"}.
          </p>
          <ul className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((destination) => (
              <li key={destination.id}>
                <DestinationCard destination={destination} imageClassName="aspect-[4/5]" headingLevel={2} />
              </li>
            ))}
          </ul>
        </>
      )}

      {missing > 0 && (
        <p className="mt-10 text-sm text-ink/70">
          {missing} {missing === 1 ? "item guardado já não existe" : "itens guardados já não existem"} e não{" "}
          {missing === 1 ? "é mostrado" : "são mostrados"}.
        </p>
      )}
    </div>
  );
}
