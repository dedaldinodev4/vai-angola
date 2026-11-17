import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { DemoArt } from "@/components/media/demo-art";
import { DestinationCard } from "./destination-card";
import { AddToItinerary } from "@/features/personal/components/add-to-itinerary";
import { DestinationGallery } from "@/features/destinations/components/destination-gallery";

import { getGalleryImages } from "@/features/destinations/utils/images";
import { getRelatedDestinations } from "@/features/destinations/utils/related";
import { destinationRepository } from "@/features/destinations/repositories/destination-repository";
import { buildExploreHref } from "@/features/destinations/utils/search-params";

import { listArticles } from "@/features/editorial/utils/articles-queries";
import { listAllEvents } from "@/features/events/utils/query-events";
import { listExperiences } from "@/features/experiences/utils/queries";

import { categoryLabel } from "@/lib/constants/categories";
import { provinceSlugOf } from "@/lib/constants/provinces";
import { FavoriteButton } from "@/features/personal/components/favorite-button";
import { formatLongDate } from "@/lib/formatters/date";

interface DestinationContentProps {
  params: Promise<{ slug: string }>;
}

export default async function DestinationContent({
  params,
}: DestinationContentProps) {
  const { slug } = await params;
  const destination = await destinationRepository.getBySlug(slug);

  if (!destination) notFound();

  const [all, experiences, articles, events] = await Promise.all([
    destinationRepository.list(),
    listExperiences(),
    listArticles(),
    listAllEvents(),
  ]);
  const related = getRelatedDestinations(all, destination);
  const here = {
    experiences: experiences.filter((x) => x.destinationSlug === destination.slug),
    articles: articles.filter((a) => a.destinationSlug === destination.slug),
    events: events.filter((e) => e.destinationSlug === destination.slug),
  };
  const hasHere = here.experiences.length + here.articles.length + here.events.length > 0;

  return (
    <>
      <Container className="py-12 md:py-20">
        <nav aria-label="Localização">
          <Link
            href="/explore"
            className="font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
          >
            Todos os destinos
          </Link>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-semibold text-olive-deep">
              <Link
                href={buildExploreHref({ province: provinceSlugOf(destination.province) })}
                className="underline-offset-4 hover:underline"
              >
                {destination.province}
              </Link>
            </p>
            <h1 className="mt-2">{destination.name}</h1>
            <p className="mt-6 max-w-[56ch] text-lg text-ink/85">{destination.description}</p>

            <div className="mt-8">
              <FavoriteButton destinationId={destination.id} destinationName={destination.name} variant="text" />
            </div>

            <dl className="mt-10 space-y-6 border-t border-ink/20 pt-6">
              <div>
                <dt className="font-semibold">Categorias</dt>
                <dd className="mt-1 text-ink/85">
                  {destination.categories.map((id, i) => (
                    <span key={id}>
                      {i > 0 && ", "}
                      <Link
                        href={buildExploreHref({ categories: [id] })}
                        className="underline decoration-terracotta decoration-2 underline-offset-4 hover:text-terracotta-deep"
                      >
                        {categoryLabel(id)}
                      </Link>
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="font-semibold">O que fazer</dt>
                <dd className="mt-1">
                  <ul className="space-y-1 text-ink/85">
                    {destination.activities.map((activity) => (
                      <li key={activity}>{activity}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>

            <AddToItinerary destinationId={destination.id} destinationName={destination.name} />

            {hasHere && (
              <section aria-labelledby="neste-destino-title" className="mt-10 border-t border-ink/20 pt-6">
                <h2 id="neste-destino-title" className="text-2xl">
                  Neste destino
                </h2>
                <ul className="mt-4 space-y-3">
                  {here.experiences.map((x) => (
                    <li key={x.id}>
                      <span className="font-semibold">{x.title}</span>
                      <span className="block text-ink/75">Experiência: {x.summary}</span>
                    </li>
                  ))}
                  {here.articles.map((a) => (
                    <li key={a.id}>
                      <Link
                        href={`/stories/${a.slug}`}
                        className="font-semibold underline decoration-terracotta decoration-2 underline-offset-4 hover:text-terracotta-deep"
                      >
                        {a.title}
                      </Link>
                      <span className="block text-ink/75">História</span>
                    </li>
                  ))}
                  {here.events.map((e) => (
                    <li key={e.id}>
                      <Link
                        href={`/events/${e.slug}`}
                        className="font-semibold underline decoration-terracotta decoration-2 underline-offset-4 hover:text-terracotta-deep"
                      >
                        {e.title}
                      </Link>
                      <span className="block text-ink/75">Evento fictício, {formatLongDate(e.date)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <p className="mt-10 max-w-md text-sm text-ink/70">
              Conteúdo de demonstração, ainda não verificado. Horários, preços, acessos e informação prática serão
              adicionados apenas quando confirmados.
            </p>
          </div>

          <DestinationGallery
            images={getGalleryImages(destination)}
            name={destination.name}
            className="lg:col-span-7"
          />
        </div>
      </Container>

      {related.length > 0 && (
        <section aria-labelledby="relacionados-title" className="bg-sand/45 py-20">
          <Container>
            <h2 id="relacionados-title">Para continuar</h2>
            <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id}>
                  <DestinationCard destination={item} imageClassName="aspect-[4/3]" />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}