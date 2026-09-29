import { notFound } from "next/navigation";

import { ShopCard } from "@/components/ShopCard";
import { getCityWithPublishedShops } from "@/lib/data";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ citySlug: string }>;
};

export default async function CityDetailPage({ params }: PageProps) {
  const { citySlug } = await params;
  const city = await getCityWithPublishedShops(citySlug);

  if (!city) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-14 sm:px-8">
      <header className="max-w-4xl">
        <p className="text-xs uppercase tracking-[0.35em] text-[color:var(--color-muted-ink)]">
          {city.state}
        </p>
        <h1 className="mt-4 font-serif text-6xl text-[color:var(--color-ink)]">
          {city.name}
        </h1>
        <p className="mt-5 text-lg leading-9 text-[color:var(--color-muted-ink)]">
          {city.description ??
            `A living critic-sourced guide to standout bagel shops in ${city.name}.`}
        </p>
      </header>

      {city.shops.length ? (
        <section className="mt-10 grid gap-5 lg:grid-cols-2">
          {city.shops.map((shop) => (
            <ShopCard key={shop.id} citySlug={citySlug} shop={shop} />
          ))}
        </section>
      ) : (
        <section className="mt-10 rounded-[2rem] border border-dashed border-[color:var(--color-border)] p-8 text-sm text-[color:var(--color-muted-ink)]">
          No published shops yet. The city is seeded, but the editor has not
          published research results yet.
        </section>
      )}
    </main>
  );
}
