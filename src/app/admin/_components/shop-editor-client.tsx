"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  AdminPageFrame,
  adminFetchJson,
  useAdminSecret,
} from "@/app/admin/_components/admin-secret";

type EditableMention = {
  publication: string;
  publicationTier: "major" | "local" | "blogger";
  articleTitle: string | null;
  articleUrl: string | null;
  publishedAt: string | null;
  excerpt: string;
  sentiment: "highly_praised" | "recommended" | "mentioned" | "mixed";
};

type EditableShop = {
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
  sourceMentions: EditableMention[];
};

export function ShopEditorClient({ shopId }: { shopId: number }) {
  const { ready, secret, setSecret } = useAdminSecret();
  const [shop, setShop] = useState<EditableShop | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoursText, setHoursText] = useState("{}");

  useEffect(() => {
    if (!ready || !secret) {
      return;
    }

    async function loadShop() {
      setLoading(true);
      setError(null);

      try {
        const payload = await adminFetchJson<{ shop: EditableShop }>(
          `/api/admin/shops/${shopId}`,
          secret,
        );
        setShop(payload.shop);
        setHoursText(JSON.stringify(payload.shop.hours ?? {}, null, 2));
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : "Unable to load shop.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadShop();
  }, [ready, secret, shopId]);

  function updateShop<K extends keyof EditableShop>(key: K, value: EditableShop[K]) {
    setShop((currentShop) =>
      currentShop ? { ...currentShop, [key]: value } : currentShop,
    );
  }

  function updateMention(
    index: number,
    key: keyof EditableMention,
    value: EditableMention[keyof EditableMention],
  ) {
    setShop((currentShop) => {
      if (!currentShop) {
        return currentShop;
      }

      const nextMentions = [...currentShop.sourceMentions];
      nextMentions[index] = {
        ...nextMentions[index],
        [key]: value,
      };

      return {
        ...currentShop,
        sourceMentions: nextMentions,
      };
    });
  }

  function removeMention(index: number) {
    setShop((currentShop) => {
      if (!currentShop) {
        return currentShop;
      }

      return {
        ...currentShop,
        sourceMentions: currentShop.sourceMentions.filter((_, item) => item !== index),
      };
    });
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!shop || !secret) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const parsedHours =
        hoursText.trim().length > 0
          ? (JSON.parse(hoursText) as Record<string, string | null>)
          : null;

      const payload = await adminFetchJson<{ shop: EditableShop }>(
        `/api/admin/shops/${shop.id}`,
        secret,
        {
          method: "PATCH",
          body: JSON.stringify({
            ...shop,
            hours: parsedHours,
          }),
        },
      );

      setShop(payload.shop);
      setHoursText(JSON.stringify(payload.shop.hours ?? {}, null, 2));
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save shop.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminPageFrame
      title="Edit shop"
      description="Refine the editorial summary, correct metadata, and prune source mentions before publishing."
      secret={secret}
      setSecret={setSecret}
    >
      <Link
        href="/admin/shops"
        className="w-fit rounded-full border border-[color:var(--color-border)] px-4 py-2 text-sm transition hover:border-[color:var(--color-accent)]"
      >
        Back to shops
      </Link>

      {loading ? (
        <p className="text-sm text-[color:var(--color-muted-ink)]">Loading shop…</p>
      ) : null}

      {error ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          {error}
        </p>
      ) : null}

      {shop ? (
        <form
          className="grid gap-8 rounded-[2rem] border border-[color:var(--color-border)] bg-white/90 p-6 shadow-[0_16px_50px_rgba(28,16,8,0.05)]"
          onSubmit={handleSave}
        >
          <section className="grid gap-5 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Name</span>
              <input
                value={shop.name}
                onChange={(event) => updateShop("name", event.target.value)}
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Neighborhood</span>
              <input
                value={shop.neighborhood ?? ""}
                onChange={(event) => updateShop("neighborhood", event.target.value || null)}
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
              />
            </label>
            <label className="flex flex-col gap-2 md:col-span-2">
              <span className="text-sm font-medium">Address</span>
              <input
                value={shop.address ?? ""}
                onChange={(event) => updateShop("address", event.target.value || null)}
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Price range</span>
              <select
                value={shop.priceRange ?? ""}
                onChange={(event) =>
                  updateShop(
                    "priceRange",
                    (event.target.value || null) as EditableShop["priceRange"],
                  )
                }
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
              >
                <option value="">Unknown</option>
                <option value="$">$</option>
                <option value="$$">$$</option>
                <option value="$$$">$$$</option>
              </select>
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Order style</span>
              <select
                value={shop.orderStyle ?? ""}
                onChange={(event) =>
                  updateShop(
                    "orderStyle",
                    (event.target.value || null) as EditableShop["orderStyle"],
                  )
                }
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
              >
                <option value="">Unknown</option>
                <option value="counter">Counter</option>
                <option value="sit-down">Sit-down</option>
                <option value="both">Both</option>
              </select>
            </label>
            <label className="flex flex-col gap-2 md:col-span-2">
              <span className="text-sm font-medium">Specialties</span>
              <input
                value={shop.specialties.join(", ")}
                onChange={(event) =>
                  updateShop(
                    "specialties",
                    event.target.value
                      .split(",")
                      .map((value) => value.trim())
                      .filter(Boolean),
                  )
                }
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
              />
            </label>
            <label className="flex flex-col gap-2 md:col-span-2">
              <span className="text-sm font-medium">Editorial summary</span>
              <textarea
                value={shop.editorialSummary ?? ""}
                onChange={(event) => updateShop("editorialSummary", event.target.value || null)}
                rows={5}
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
              />
            </label>
            <label className="flex flex-col gap-2 md:col-span-2">
              <span className="text-sm font-medium">Hours JSON</span>
              <textarea
                value={hoursText}
                onChange={(event) => setHoursText(event.target.value)}
                rows={6}
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 font-mono text-sm outline-none focus:border-[color:var(--color-accent)]"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Website</span>
              <input
                value={shop.website ?? ""}
                onChange={(event) => updateShop("website", event.target.value || null)}
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Instagram</span>
              <input
                value={shop.instagram ?? ""}
                onChange={(event) => updateShop("instagram", event.target.value || null)}
                className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
              />
            </label>
            <label className="flex items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                checked={shop.isPublished}
                onChange={(event) => updateShop("isPublished", event.target.checked)}
                className="h-4 w-4 rounded border-[color:var(--color-border)]"
              />
              Published
            </label>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-3xl text-[color:var(--color-ink)]">
                Source mentions
              </h2>
              <span className="text-sm text-[color:var(--color-muted-ink)]">
                {shop.sourceMentions.length} sources
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {shop.sourceMentions.map((mention, index) => (
                <div
                  key={`${mention.publication}-${index}`}
                  className="grid gap-4 rounded-[1.5rem] border border-[color:var(--color-border)] bg-[color:rgb(255_252_247)] p-4 md:grid-cols-2"
                >
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-medium">Publication</span>
                    <input
                      value={mention.publication}
                      onChange={(event) =>
                        updateMention(index, "publication", event.target.value)
                      }
                      className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
                    />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-medium">Tier</span>
                    <select
                      value={mention.publicationTier}
                      onChange={(event) =>
                        updateMention(
                          index,
                          "publicationTier",
                          event.target.value as EditableMention["publicationTier"],
                        )
                      }
                      className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
                    >
                      <option value="major">Major</option>
                      <option value="local">Local</option>
                      <option value="blogger">Blogger</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-2 md:col-span-2">
                    <span className="text-sm font-medium">Article title</span>
                    <input
                      value={mention.articleTitle ?? ""}
                      onChange={(event) =>
                        updateMention(index, "articleTitle", event.target.value || null)
                      }
                      className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
                    />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-medium">Article URL</span>
                    <input
                      value={mention.articleUrl ?? ""}
                      onChange={(event) =>
                        updateMention(index, "articleUrl", event.target.value || null)
                      }
                      className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
                    />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-medium">Published date</span>
                    <input
                      type="date"
                      value={mention.publishedAt ?? ""}
                      onChange={(event) =>
                        updateMention(index, "publishedAt", event.target.value || null)
                      }
                      className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
                    />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-medium">Sentiment</span>
                    <select
                      value={mention.sentiment}
                      onChange={(event) =>
                        updateMention(
                          index,
                          "sentiment",
                          event.target.value as EditableMention["sentiment"],
                        )
                      }
                      className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
                    >
                      <option value="highly_praised">Highly praised</option>
                      <option value="recommended">Recommended</option>
                      <option value="mentioned">Mentioned</option>
                      <option value="mixed">Mixed</option>
                    </select>
                  </label>
                  <div className="flex items-end justify-end">
                    <button
                      type="button"
                      onClick={() => removeMention(index)}
                      className="rounded-full border border-rose-200 px-4 py-2 text-sm text-rose-900 transition hover:bg-rose-50"
                    >
                      Delete mention
                    </button>
                  </div>
                  <label className="flex flex-col gap-2 md:col-span-2">
                    <span className="text-sm font-medium">Excerpt</span>
                    <textarea
                      value={mention.excerpt}
                      onChange={(event) => updateMention(index, "excerpt", event.target.value)}
                      rows={4}
                      className="rounded-2xl border border-[color:var(--color-border)] px-4 py-3 outline-none focus:border-[color:var(--color-accent)]"
                    />
                  </label>
                </div>
              ))}
            </div>
          </section>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-fit rounded-full bg-[color:var(--color-accent)] px-6 py-3 text-sm font-medium text-[color:var(--color-accent-ink)] transition disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      ) : null}
    </AdminPageFrame>
  );
}
