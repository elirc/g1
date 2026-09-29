import { notFound } from "next/navigation";

import { BagelScore } from "@/components/BagelScore";
import { SourceMentionCard } from "@/components/SourceMentionCard";
import { getPublishedShop } from "@/lib/data";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ citySlug: string; shopSlug: string }>;
};

function renderHours(hours: Record<string, string | null> | null) {
  if (!hours) {
    return [];
  }

  return Object.entries(hours);
}

export default async function ShopDetailPage({ params }: PageProps) {
  const { citySlug, shopSlug } = await params;
  const shop = await getPublishedShop(citySlug, shopSlug);

  if (!shop) {
    notFound();
  }

  const hours = renderHours(shop.hours ?? null);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-14 sm:px-8">
      <section className="grid gap-10 lg:grid-cols-[1fr_320px] lg:items-start">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[color:var(--color-muted-ink)]">
            {shop.city?.name}
          </p>
          <h1 className="mt-4 font-serif text-6xl leading-tight text-[color:var(--color-ink)]">
            {shop.name}
          </h1>
          <p className="mt-4 text-lg text-[color:var(--color-muted-ink)]">
            {[shop.neighborhood, shop.address].filter(Boolean).join(" • ")}
          </p>
          <p className="mt-8 max-w-3xl text-lg leading-9 text-[color:var(--color-muted-ink)]">
            {shop.editorialSummary}
          </p>
        </div>

        <aside className="rounded-[2rem] border border-[color:var(--color-border)] bg-[linear-gradient(160deg,rgba(255,248,237,0.98),rgba(246,228,201,0.86))] p-6 shadow-[0_24px_60px_rgba(28,16,8,0.08)]">
          <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--color-muted-ink)]">
            Bagel Score
          </p>
          <div className="mt-5">
            <BagelScore score={shop.bagelScore} large />
          </div>
          <div className="mt-6 space-y-4 text-sm text-[color:var(--color-muted-ink)]">
            <p>
              <span className="font-medium text-[color:var(--color-ink)]">
                Price:
              </span>{" "}
              {shop.priceRange ?? "Unknown"}
            </p>
            <p>
              <span className="font-medium text-[color:var(--color-ink)]">
                Order style:
              </span>{" "}
              {shop.orderStyle ?? "Unknown"}
            </p>
            {shop.website ? (
              <p>
                <a
                  href={shop.website}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[color:var(--color-accent)] hover:text-[color:var(--color-ink)]"
                >
                  Visit website
                </a>
              </p>
            ) : null}
          </div>
        </aside>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="flex flex-wrap gap-2">
            {shop.specialties.map((specialty) => (
              <span
                key={specialty}
                className="rounded-full bg-[color:rgb(233_228_215)] px-4 py-2 text-sm text-[color:var(--color-ink)]"
              >
                {specialty}
              </span>
            ))}
          </div>

          <div className="mt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-[color:var(--color-muted-ink)]">
                  Critics say
                </p>
                <h2 className="mt-3 font-serif text-5xl text-[color:var(--color-ink)]">
                  Coverage and praise
                </h2>
              </div>
              <p className="text-sm text-[color:var(--color-muted-ink)]">
                Score based on {shop.sourceMentions.length} critic sources
              </p>
            </div>

            <div className="mt-8 space-y-4">
              {shop.sourceMentions.map((mention) => (
                <SourceMentionCard key={mention.id} mention={mention} />
              ))}
            </div>
          </div>
        </div>

        <aside className="rounded-[2rem] border border-[color:var(--color-border)] bg-white/90 p-6 shadow-[0_16px_50px_rgba(28,16,8,0.05)]">
          <h2 className="font-serif text-3xl text-[color:var(--color-ink)]">
            Details
          </h2>
          <div className="mt-5 space-y-5 text-sm leading-7 text-[color:var(--color-muted-ink)]">
            {hours.length ? (
              <div>
                <p className="font-medium text-[color:var(--color-ink)]">Hours</p>
                <ul className="mt-2 space-y-1">
                  {hours.map(([day, value]) => (
                    <li key={day}>
                      <span className="capitalize">{day}:</span> {value ?? "Closed"}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {shop.instagram ? (
              <p>
                <span className="font-medium text-[color:var(--color-ink)]">
                  Instagram:
                </span>{" "}
                {shop.instagram}
              </p>
            ) : null}
          </div>
        </aside>
      </section>
    </main>
  );
}
