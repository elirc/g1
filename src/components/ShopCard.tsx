import Link from "next/link";

import { BagelScore } from "@/components/BagelScore";
import { firstSentence } from "@/lib/utils";

type ShopCardProps = {
  citySlug: string;
  shop: {
    slug: string;
    name: string;
    neighborhood: string | null;
    bagelScore: number;
    priceRange: string | null;
    specialties: string[];
    sourceMentions: Array<{
      excerpt: string | null;
      publication: string;
      publicationTier: string;
      sentiment: string;
    }>;
  };
};

function pickTopMention(mentions: ShopCardProps["shop"]["sourceMentions"]) {
  const tierRank = {
    major: 3,
    local: 2,
    blogger: 1,
  } as const;

  const sentimentRank = {
    highly_praised: 4,
    recommended: 3,
    mentioned: 2,
    mixed: 1,
  } as const;

  return [...mentions].sort((left, right) => {
    const leftTier = tierRank[left.publicationTier as keyof typeof tierRank] ?? 0;
    const rightTier =
      tierRank[right.publicationTier as keyof typeof tierRank] ?? 0;

    if (leftTier !== rightTier) {
      return rightTier - leftTier;
    }

    const leftSentiment =
      sentimentRank[left.sentiment as keyof typeof sentimentRank] ?? 0;
    const rightSentiment =
      sentimentRank[right.sentiment as keyof typeof sentimentRank] ?? 0;

    return rightSentiment - leftSentiment;
  })[0];
}

export function ShopCard({ citySlug, shop }: ShopCardProps) {
  const topMention = pickTopMention(shop.sourceMentions);
  const excerpt = firstSentence(topMention?.excerpt);

  return (
    <Link
      href={`/cities/${citySlug}/${shop.slug}`}
      className="group flex h-full flex-col rounded-[2rem] border border-[color:var(--color-border)] bg-white/85 p-6 shadow-[0_18px_50px_rgba(28,16,8,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[color:var(--color-accent)] hover:bg-[color:rgb(249_241_229)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-3xl leading-tight text-[color:var(--color-ink)]">
            {shop.name}
          </h3>
          <p className="mt-2 text-sm text-[color:var(--color-muted-ink)]">
            {shop.neighborhood ?? "Neighborhood not listed"}
          </p>
        </div>
        <BagelScore score={shop.bagelScore} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-[color:var(--color-muted-ink)]">
        {shop.priceRange ? <span>{shop.priceRange}</span> : null}
        {shop.specialties.slice(0, 3).map((specialty) => (
          <span
            key={specialty}
            className="rounded-full bg-[color:rgb(233_228_215)] px-3 py-1 normal-case tracking-normal text-[color:var(--color-ink)]"
          >
            {specialty}
          </span>
        ))}
      </div>

      <p className="mt-5 text-sm leading-7 text-[color:var(--color-muted-ink)]">
        {excerpt ??
          "Critic coverage has been gathered for this shop, with details available on the full profile."}
      </p>

      {topMention ? (
        <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[color:var(--color-accent)]">
          Source: {topMention.publication}
        </p>
      ) : null}
    </Link>
  );
}
