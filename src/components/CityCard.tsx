import Link from "next/link";

type CityCardProps = {
  city: {
    name: string;
    slug: string;
    state: string;
    description: string | null;
    publishedShopCount: number;
  };
};

export function CityCard({ city }: CityCardProps) {
  return (
    <Link
      href={`/cities/${city.slug}`}
      className="group flex h-full flex-col justify-between rounded-[2rem] border border-[color:var(--color-border)] bg-white/80 p-6 shadow-[0_20px_60px_rgba(28,16,8,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[color:var(--color-accent)] hover:bg-[color:rgb(249_241_229)]"
    >
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--color-muted-ink)]">
          {city.state}
        </p>
        <h3 className="font-serif text-3xl leading-tight text-[color:var(--color-ink)]">
          {city.name}
        </h3>
        <p className="text-sm leading-7 text-[color:var(--color-muted-ink)]">
          {city.description ??
            "A city chapter waiting for its bagel canon to take shape."}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="font-medium text-[color:var(--color-ink)]">
          {city.publishedShopCount} published shops
        </span>
        <span className="text-[color:var(--color-accent)] transition group-hover:translate-x-1">
          Explore
        </span>
      </div>
    </Link>
  );
}
