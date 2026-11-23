import { Destination } from "@/types";

export const makeDestination = (overrides: Partial<Destination> = {}): Destination => {
  return  {
    id: "dst-001",
    slug: "quedas-de-kalandula",
    name: "Quedas de Kalandula",
    shortDescription: "Uma queda de água larga no rio Lucala, rodeada de vegetação.",
    description:
      "Uma cortina de água que cai sobre o rio Lucala, no meio de vegetação densa. É um lugar para chegar sem pressa, ouvir a água e ver a paisagem mudar com a luz do dia.",
    province: "Malanje",
    categories: ["nature", "adventure"],
    activities: ["Fotografia", "Caminhada curta", "Piquenique"],
    art: { scene: "falls", tone: 2 },
    featured: true,
    published: true,
    isDemo: true,
  }
}