"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  AdminPageFrame,
  adminFetchJson,
  useAdminSecret,
} from "@/app/admin/_components/admin-secret";

type AdminCity = {
  id: number;
  name: string;
  slug: string;
  state: string;
  description: string | null;
  totalShops: number;
  publishedShops: number;
};

export default function AdminPage() {
  const { ready, secret, setSecret } = useAdminSecret();
  const [cities, setCities] = useState<AdminCity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ready || !secret) {
      return;
    }

    async function loadCities() {
      setLoading(true);
      setError(null);

      try {
        const payload = await adminFetchJson<{ cities: AdminCity[] }>(
          "/api/admin/cities",
          secret,
        );
        setCities(payload.cities);
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : "Unable to load cities.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadCities();
  }, [ready, secret]);

  return (
    <AdminPageFrame
      title="Editor workflow"
      description="Import research from your preferred LLM, inspect draft shops, and publish only the entries you want on the public site."
      secret={secret}
      setSecret={setSecret}
    >
      {!secret ? (
        <p className="rounded-3xl border border-dashed border-[color:var(--color-border)] p-8 text-sm text-[color:var(--color-muted-ink)]">
          Enter the admin secret to load city and shop data.
        </p>
      ) : null}

      {error ? (
        <p className="rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          {error}
        </p>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2">
        <Link
          href="/admin/research"
          className="rounded-[1.75rem] border border-[color:var(--color-border)] bg-white/90 p-6 shadow-[0_16px_40px_rgba(28,16,8,0.05)] transition hover:-translate-y-1 hover:border-[color:var(--color-accent)]"
        >
          <h2 className="font-serif text-3xl text-[color:var(--color-ink)]">
            Run research
          </h2>
          <p className="mt-3 text-sm leading-7 text-[color:var(--color-muted-ink)]">
            Paste structured JSON from ChatGPT, Claude web, or Codex for any seeded city.
          </p>
        </Link>
        <Link
          href="/admin/shops"
          className="rounded-[1.75rem] border border-[color:var(--color-border)] bg-white/90 p-6 shadow-[0_16px_40px_rgba(28,16,8,0.05)] transition hover:-translate-y-1 hover:border-[color:var(--color-accent)]"
        >
          <h2 className="font-serif text-3xl text-[color:var(--color-ink)]">
            Review shops
          </h2>
          <p className="mt-3 text-sm leading-7 text-[color:var(--color-muted-ink)]">
            Edit drafts, remove weak sourcing, and publish the strongest shops.
          </p>
        </Link>
      </section>

      <section className="rounded-[2rem] border border-[color:var(--color-border)] bg-white/90 p-6 shadow-[0_16px_50px_rgba(28,16,8,0.05)]">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-3xl text-[color:var(--color-ink)]">
            Cities
          </h2>
          {loading ? (
            <span className="text-sm text-[color:var(--color-muted-ink)]">
              Loading…
            </span>
          ) : null}
        </div>

        <div className="mt-6 space-y-3">
          {cities.map((city) => (
            <div
              key={city.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[color:var(--color-border)] bg-[color:rgb(255_252_247)] p-4"
            >
              <div>
                <p className="font-medium text-[color:var(--color-ink)]">
                  {city.name}, {city.state}
                </p>
                <p className="text-sm text-[color:var(--color-muted-ink)]">
                  {city.totalShops} total shops, {city.publishedShops} published
                </p>
              </div>
              <div className="flex gap-3 text-sm">
                <Link
                  href={`/admin/research?cityId=${city.id}`}
                  className="rounded-full border border-[color:var(--color-border)] px-4 py-2 transition hover:border-[color:var(--color-accent)]"
                >
                  Research
                </Link>
                <Link
                  href="/admin/shops"
                  className="rounded-full bg-[color:var(--color-accent)] px-4 py-2 text-[color:var(--color-accent-ink)] transition hover:opacity-90"
                >
                  Shops
                </Link>
              </div>
            </div>
          ))}

          {!loading && cities.length === 0 && secret ? (
            <p className="text-sm text-[color:var(--color-muted-ink)]">
              No cities found yet.
            </p>
          ) : null}
        </div>
      </section>
    </AdminPageFrame>
  );
}
