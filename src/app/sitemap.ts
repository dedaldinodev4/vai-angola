import type { MetadataRoute } from "next";
import { destinationRepository } from "@/features/destinations/repositories/destination-repository";
import { listArticles } from "@/features/editorial/utils/articles-queries";
import { listAllEvents } from "@/features/events/utils/query-events";
import { site } from "@/lib/site";

const STATIC_ROUTES = ["", "/explore", "/experiences", "/events", "/stories"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinations, events, articles] = await Promise.all([
    destinationRepository.list(),
    listAllEvents(),
    listArticles(),
  ]);
  const paths = [
    ...STATIC_ROUTES,
    ...destinations.map((d) => `/destinations/${d.slug}`),
    ...events.map((e) => `/events/${e.slug}`),
    ...articles.map((a) => `/stories/${a.slug}`),
  ];
  // /favorites e /itineraries são pessoais (localStorage): ficam fora do sitemap.
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
