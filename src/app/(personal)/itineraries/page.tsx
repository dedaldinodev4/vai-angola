import type { Metadata } from "next";
import { Container } from "@/components/layout/container";

import { destinationRepository } from "@/features/destinations/repositories/destination-repository";

import { ItinerariesView } from "@/features/personal/components/itineraries-view";

export const metadata: Metadata = {
  title: "Roteiros",
  description: "Cria e organiza roteiros com destinos, guardados apenas neste navegador.",
};

export default async function ItinerariesPage() {
  const destinations = await destinationRepository.list();

  return (
    <Container className="py-12 md:py-20">
      <h1 className="max-w-3xl">Roteiros</h1>
      <p className="mt-5 max-w-xl text-lg text-ink/80">
        Junta destinos pela ordem em que os queres visitar. Os roteiros ficam apenas neste navegador: não há conta nem
        sincronização entre dispositivos.
      </p>
      <ItinerariesView destinations={destinations} />
    </Container>
  );
}
