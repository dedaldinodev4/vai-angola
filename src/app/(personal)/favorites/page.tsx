import type { Metadata } from "next";
import { Container } from "@/components/layout/container";

import { destinationRepository } from "@/features/destinations/repositories/destination-repository";

import { FavoritesView } from "@/features/personal/components/favorites-view";

export const metadata: Metadata = {
  title: "Favoritos",
  description: "Os destinos que guardaste, guardados apenas neste navegador.",
};

export default async function FavoritesPage() {
  const destinations = await destinationRepository.list();

  return (
    <Container className="py-12 md:py-20">
      <h1 className="max-w-3xl">Favoritos</h1>
      <p className="mt-5 max-w-xl text-lg text-ink/80">
        Os destinos que guardaste ficam apenas neste navegador. Não há conta nem sincronização entre dispositivos.
      </p>
      <FavoritesView destinations={destinations} />
    </Container>
  );
}
