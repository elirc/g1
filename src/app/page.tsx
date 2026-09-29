import Link from "next/link";

import { CityCard } from "@/components/CityCard";
import { getCityDirectory, getPublishedCities } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const cities = await getPublishedCities();
  const fallbackCities = cities.length ? [] : await getCityDirectory();
  const visibleCities: Array<{
    id: number;
    name: string;
    slug: string;
    state: string;
    description: string | null;
    publishedShopCount: number;
  }> = cities.length
    ? cities.map((city) => ({
        id: city.id,
        name: city.name,
        slug: city.slug,
        state: city.state,
        description: city.description,
        publishedShopCount: city.shopCount,
      }))
    : fallbackCities.map((city) => ({
        id: city.id,
        name: city.name,
        slug: city.slug,
        state: city.state,
        description: city.description,
        publishedShopCount: city.publishedShopCount,
      }));

  return (
    <main className="flex flex-1 flex-col">
      <section className="relative overflow-hidden border-b border-[color:var(--color-border)]">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:py-28">
          <div>
            <p className="text-xs uppercase tracking-[0.38em] text-[color:var(--color-muted-ink)]">
              Critic-sourced. Editor-curated. Bagel-obsessed.
            </p>
            <h1 className="mt-5 font-serif text-6xl leading-none text-[color:var(--color-ink)] sm:text-7xl lg:text-[6.5rem]">
              The Bagel Atlas
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-9 text-[color:var(--color-muted-ink)]">
              Every profile is built from food journalism, city magazines, and
              respected bagel obsessives, then refined by an editor before it
              earns a place in the atlas.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/cities"
                className="rounded-full bg-[color:var(--color-accent)] px-6 py-3 text-sm font-medium text-[color:var(--color-accent-ink)] transition hover:opacity-90"
              >
                Browse cities
              </Link>
              <Link
                href="/admin"
                className="rounded-full border border-[color:var(--color-border)] px-6 py-3 text-sm font-medium transition hover:border-[color:var(--color-accent)]"
              >
                Open admin
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-[color:rgba(28,16,8,0.12)] bg-[linear-gradient(160deg,rgba(255,248,237,0.98),rgba(246,228,201,0.86))] p-8 shadow-[0_30px_90px_rgba(28,16,8,0.08)]">
            <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--color-muted-ink)]">
              The Bagel Score
            </p>
            <div className="mt-4 flex items-end gap-4">
              <div className="flex h-28 w-28 items-center justify-center rounded-[1.75rem] border border-amber-500 bg-amber-400 text-4xl font-semibold text-amber-950 shadow-[0_18px_40px_rgba(212,135,42,0.25)]">
                92
              </div>
              <div className="pb-2">
                <p className="font-serif text-3xl text-[color:var(--color-ink)]">
                  Built from critic mentions
                </p>
                <p className="mt-2 text-sm leading-7 text-[color:var(--color-muted-ink)]">
                  Major publications carry the most weight, local coverage keeps
                  the score honest, and sentiment shapes the final number.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-[color:var(--color-muted-ink)]">
              City chapters
            </p>
            <h2 className="mt-3 font-serif text-5xl text-[color:var(--color-ink)]">
              Where the bagel hunt begins
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-[color:var(--color-muted-ink)]">
            {cities.length
              ? "Only cities with at least one published shop appear here. The atlas grows after the editor reviews fresh research."
              : "The atlas has seeded cities ready for manual import. Publish shops from the admin and this grid will become the live public index."}
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleCities.map((city) => (
            <CityCard key={city.id} city={city} />
          ))}
        </div>
      </section>
    </main>
  );
}
