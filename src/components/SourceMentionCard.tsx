import { format } from "date-fns";

type SourceMentionCardProps = {
  mention: {
    publication: string;
    publicationTier: string;
    articleTitle: string | null;
    articleUrl: string | null;
    publishedAt: string | Date | null;
    excerpt: string | null;
    sentiment: string;
  };
};

const tierLabels: Record<string, string> = {
  major: "Major",
  local: "Local",
  blogger: "Blogger",
};

const sentimentLabels: Record<string, string> = {
  highly_praised: "Highly praised",
  recommended: "Recommended",
  mentioned: "Mentioned",
  mixed: "Mixed",
};

const sentimentClasses: Record<string, string> = {
  highly_praised: "bg-emerald-100 text-emerald-900",
  recommended: "bg-amber-100 text-amber-900",
  mentioned: "bg-stone-200 text-stone-900",
  mixed: "bg-rose-100 text-rose-900",
};

export function SourceMentionCard({ mention }: SourceMentionCardProps) {
  const publishedAt = mention.publishedAt
    ? format(new Date(mention.publishedAt), "MMM d, yyyy")
    : null;

  return (
    <article className="rounded-[1.5rem] border border-[color:var(--color-border)] bg-white/85 p-5 shadow-[0_14px_40px_rgba(28,16,8,0.06)]">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-semibold text-[color:var(--color-ink)]">
          {mention.publication}
        </span>
        <span className="rounded-full bg-[color:rgb(233_228_215)] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted-ink)]">
          {tierLabels[mention.publicationTier] ?? mention.publicationTier}
        </span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${sentimentClasses[mention.sentiment] ?? sentimentClasses.mentioned}`}
        >
          {sentimentLabels[mention.sentiment] ?? mention.sentiment}
        </span>
        {publishedAt ? (
          <span className="text-xs text-[color:var(--color-muted-ink)]">
            {publishedAt}
          </span>
        ) : null}
      </div>

      {mention.articleTitle ? (
        <h3 className="mt-4 font-serif text-2xl text-[color:var(--color-ink)]">
          {mention.articleTitle}
        </h3>
      ) : null}

      {mention.excerpt ? (
        <p className="mt-3 text-sm leading-7 text-[color:var(--color-muted-ink)]">
          “{mention.excerpt}”
        </p>
      ) : null}

      {mention.articleUrl ? (
        <a
          href={mention.articleUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex text-sm font-medium text-[color:var(--color-accent)] transition hover:text-[color:var(--color-ink)]"
        >
          Read original article
        </a>
      ) : null}
    </article>
  );
}
