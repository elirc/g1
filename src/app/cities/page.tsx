import { CityCard } from "@/components/CityCard";
import { getCityDirectory } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function CitiesPage() {
  const cities = await getCityDirectory();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-14 sm:px-8">
      <header className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.35em] text-[color:var(--color-muted-ink)]">
          All cities
        </p>
        <h1 className="mt-4 font-serif text-6xl text-[color:var(--color-ink)]">
          A directory of bagel scenes
        </h1>
        <p className="mt-5 text-lg leading-9 text-[color:var(--color-muted-ink)]">
          Some cities already have published shop profiles. Others are seeded and
          waiting for fresh research.
        </p>
      </header>

      <section className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cities.map((city) => (
          <CityCard key={city.id} city={city} />
        ))}
      </section>
    </main>
  );
}
