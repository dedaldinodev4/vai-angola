import type { CategoryId } from "@/lib/constants/categories";
import type { ProvinceName } from "@/lib/constants/provinces";

export type DemoScene = "falls" | "cliffs" | "moon" | "coast" | "fort" | "rocks";
export type DemoTone = 0 | 1 | 2;
export type DemoImage = { kind: "demo"; scene: DemoScene; tone: DemoTone };
export type PhotoImage = {
  kind: "photo";
  src: string;
  alt: string;
  credit: string;
  license: string;
  sourceUrl?: string;
};

//* Destinations *//
export type DestinationCategory = CategoryId;
export type DestinationImage = DemoImage | PhotoImage;

export type Destination = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  province: ProvinceName;
  categories: DestinationCategory[];
  activities: string[];
  art: { scene: DemoScene; tone: DemoTone };
  photos?: PhotoImage[];
  featured: boolean;
  published: boolean;
  isDemo: true;
};


//* Events *//
export type AppEvent = {
  id: string;
  slug: string;
  title: string;
  date: string;
  province: ProvinceName;
  summary: string;
  description: string;
  destinationSlug?: string;
  isDemo: true;
};

export type EventStatus = "upcoming" | "today" | "past";

//* Experiences *//
export type Experience = {
  id: string;
  title: string;
  summary: string;
  destinationSlug: string;
  art: { scene: DemoScene; tone: DemoTone };
  isDemo: true;
};

//* Articles *//
export type Article = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  publishedAt: string;
  author: string;
  destinationSlug: string;
  art: { scene: DemoScene; tone: DemoTone };
  isDemo: true;
};


