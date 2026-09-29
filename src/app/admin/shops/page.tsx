"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  AdminPageFrame,
  adminFetchJson,
  useAdminSecret,
} from "@/app/admin/_components/admin-secret";

type ShopRow = {
  id: number;
  name: string;
  neighborhood: string | null;
  address: string | null;
  priceRange: "$" | "$$" | "$$$" | null;
  orderStyle: "counter" | "sit-down" | "both" | null;
  specialties: string[];
  editorialSummary: string | null;
  hours: Record<string, string | null> | null;
  website: string | null;
  instagram: string | null;
  isPublished: boolean;
  bagelScore: number;
  city: {
    name: string;
    state: string;
  } | null;
  sourceMentions: Array<{
    publication: string;
    publicationTier: "major" | "local" | "blogger";
    articleTitle: string | null;
    articleUrl: string | null;
    publishedAt: string | null;
    excerpt: string;
    sentiment: "highly_praised" | "recommended" | "mentioned" | "mixed";
  }>;
};

export default function AdminShopsPage() {
  const { ready, secret, setSecret } = useAdminSecret();
  const [shops, setShops] = useState<ShopRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !secret) {
      return;
    }

    async function loadShops() {
      setLoading(true);
      setError(null);

      try {
        const payload = await adminFetchJson<{ shops: ShopRow[] }>(
          "/api/admin/shops",
          secret,
        );
        setShops(payload.shops);
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : "Unable to load shops.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadShops();
  }, [ready, secret]);

  async function togglePublished(shop: ShopRow) {
    if (!secret) {
      return;
    }

    try {
      await adminFetchJson(`/api/admin/shops/${shop.id}`, secret, {
        method: "PATCH",
        body: JSON.stringify({
          ...shop,
          isPublished: !shop.isPublished,
        }),
      });

      setShops((currentShops) =>
        currentShops.map((item) =>
          item.id === shop.id ? { ...item, isPublished: !item.isPublished } : item,
        ),
      );
    } catch (toggleError) {
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : "Unable to update publish state.",
      );
    }
  }

  return (
    <AdminPageFrame
      title="Shop drafts"
      description="Review every shop in the database, scan source coverage, and flip publication on once the entry feels worthy."
      secret={secret}
      setSecret={setSecret}
    >
      <section className="rounded-[2rem] border border-[color:var(--color-border)] bg-white/90 p-6 shadow-[0_16px_50px_rgba(28,16,8,0.05)]">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-3xl text-[color:var(--color-ink)]">
            All shops
          </h2>
          {loading ? (
            <span className="text-sm text-[color:var(--color-muted-ink)]">
              Loading…
            </span>
          ) : null}
        </div>

        {error ? (
          <p className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            {error}
          </p>
        ) : null}

        {!secret ? (
          <p className="mt-5 text-sm text-[color:var(--color-muted-ink)]">
            Enter the admin secret to load drafts.
          </p>
        ) : null}

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.18em] text-[color:var(--color-muted-ink)]">
              <tr>
                <th className="px-3 py-3">Name</th>
                <th className="px-3 py-3">City</th>
                <th className="px-3 py-3">Bagel Score</th>
                <th className="px-3 py-3">Sources</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shops.map((shop) => (
                <tr
                  key={shop.id}
                  className="border-t border-[color:var(--color-border)] text-[color:var(--color-ink)]"
                >
                  <td className="px-3 py-4 font-medium">{shop.name}</td>
                  <td className="px-3 py-4">
                    {shop.city ? `${shop.city.name}, ${shop.city.state}` : "Unknown"}
                  </td>
                  <td className="px-3 py-4">{shop.bagelScore}</td>
                  <td className="px-3 py-4">{shop.sourceMentions.length}</td>
                  <td className="px-3 py-4">
                    {shop.isPublished ? "Published" : "Draft"}
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex flex-wrap gap-3">
                      <Link
                        href={`/admin/shops/${shop.id}`}
                        className="rounded-full border border-[color:var(--color-border)] px-4 py-2 transition hover:border-[color:var(--color-accent)]"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => void togglePublished(shop)}
                        className="rounded-full bg-[color:var(--color-accent)] px-4 py-2 text-[color:var(--color-accent-ink)] transition hover:opacity-90"
                      >
                        {shop.isPublished ? "Unpublish" : "Publish"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminPageFrame>
  );
}
