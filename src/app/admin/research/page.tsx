"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  AdminPageFrame,
  adminFetchJson,
  useAdminSecret,
} from "@/app/admin/_components/admin-secret";
import { buildManualResearchPrompt } from "@/lib/manual-research-prompt";

type CityOption = {
  id: number;
  name: string;
  state: string;
};

type ResearchSummary = {
  city: string;
  inserted: number;
  updated: number;
  total: number;
  shops: string[];
};

function AdminResearchPageContent() {
  const searchParams = useSearchParams();
  const { ready, secret, setSecret } = useAdminSecret();
  const [cities, setCities] = useState<CityOption[]>([]);
  const [selectedCityId, setSelectedCityId] = useState("");
  const [cityName, setCityName] = useState("");
  const [loadingCities, setLoadingCities] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<ResearchSummary | null>(null);
  const [rawJson, setRawJson] = useState("");

  useEffect(() => {
    if (!ready || !secret) {
      return;
    }

    async function loadCities() {
      setLoadingCities(true);
      setError(null);

      try {
        const payload = await adminFetchJson<{
          cities: Array<{ id: number; name: string; state: string }>;
        }>("/api/admin/cities", secret);
        setCities(payload.cities);
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : "Unable to load cities.",
        );
      } finally {
        setLoadingCities(false);
      }
    }

    void loadCities();
  }, [ready, secret]);

  useEffect(() => {
    const cityIdFromQuery = searchParams.get("cityId");

    if (!cityIdFromQuery) {
      return;
    }

    setSelectedCityId(cityIdFromQuery);
  }, [searchParams]);

  useEffect(() => {
    const selectedCity = cities.find((city) => city.id === Number(selectedCityId));
    setCityName(selectedCity?.name ?? "");
  }, [cities, selectedCityId]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!secret || !selectedCityId || !cityName || !rawJson.trim()) {
      setError("Choose a city, paste the JSON, and enter the admin secret first.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSummary(null);

    try {
      const result = await adminFetchJson<ResearchSummary>("/api/research", secret, {
        method: "POST",
        body: JSON.stringify({
          cityId: Number(selectedCityId),
          cityName,
          rawJson,
        }),
      });

      setSummary(result);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to run research.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyPrompt() {
    const prompt = buildManualResearchPrompt(cityName || "the selected city");
    await navigator.clipboard.writeText(prompt);
  }

  const importPrompt = buildManualResearchPrompt(cityName || "{cityName}");

  return (
    <AdminPageFrame
      title="Research a city"
      description="Use ChatGPT, Claude web, or Codex to gather critic coverage, then paste the returned JSON here to import draft shops."
      secret={secret}
      setSecret={setSecret}
    >
      <section className="rounded-[2rem] border border-[color:var(--color-border)] bg-white/90 p-6 shadow-[0_16px_50px_rgba(28,16,8,0.05)]">
        <form className="grid gap-5" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-[color:var(--color-ink)]">
              City
            </span>
            <select
              value={selectedCityId}
              onChange={(event) => setSelectedCityId(event.target.value)}
              className="rounded-2xl border border-[color:var(--color-border)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[color:var(--color-accent)]"
            >
              <option value="">
                {loadingCities ? "Loading cities..." : "Select a city"}
              </option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}, {city.state}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-[color:var(--color-ink)]">
              City name for your external LLM prompt
            </span>
            <input
              value={cityName}
              onChange={(event) => setCityName(event.target.value)}
              className="rounded-2xl border border-[color:var(--color-border)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[color:var(--color-accent)]"
              placeholder="New York City"
            />
          </label>

          <div className="rounded-[1.5rem] border border-[color:var(--color-border)] bg-[color:rgb(255_252_247)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium text-[color:var(--color-ink)]">
                Prompt to paste into ChatGPT, Claude web, or Codex
              </span>
              <button
                type="button"
                onClick={() => void handleCopyPrompt()}
                className="rounded-full border border-[color:var(--color-border)] px-4 py-2 text-sm transition hover:border-[color:var(--color-accent)]"
              >
                Copy prompt
              </button>
            </div>
            <textarea
              readOnly
              value={importPrompt}
              rows={15}
              className="mt-4 w-full rounded-2xl border border-[color:var(--color-border)] bg-white px-4 py-3 font-mono text-sm outline-none"
            />
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-[color:var(--color-ink)]">
              Paste returned JSON
            </span>
            <textarea
              value={rawJson}
              onChange={(event) => setRawJson(event.target.value)}
              rows={16}
              className="rounded-2xl border border-[color:var(--color-border)] bg-white px-4 py-3 font-mono text-sm outline-none transition focus:border-[color:var(--color-accent)]"
              placeholder='{"shops":[...]}'
            />
          </label>

          <button
            type="submit"
            disabled={!secret || !selectedCityId || !rawJson.trim() || submitting}
            className="inline-flex w-fit rounded-full bg-[color:var(--color-accent)] px-6 py-3 text-sm font-medium text-[color:var(--color-accent-ink)] transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Importing draft shops..." : "Import JSON"}
          </button>
        </form>

        {error ? (
          <p className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            {error}
          </p>
        ) : null}

        {summary ? (
          <div className="mt-6 rounded-[1.75rem] border border-[color:var(--color-border)] bg-[color:rgb(255_252_247)] p-5">
            <h2 className="font-serif text-3xl text-[color:var(--color-ink)]">
              Research complete for {summary.city}
            </h2>
            <p className="mt-2 text-sm text-[color:var(--color-muted-ink)]">
              {summary.total} shops processed, {summary.inserted} inserted,{" "}
              {summary.updated} updated.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-[color:var(--color-ink)]">
              {summary.shops.map((shop) => (
                <li key={shop}>{shop}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </AdminPageFrame>
  );
}

export default function AdminResearchPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
          <p className="text-sm text-[color:var(--color-muted-ink)]">
            Loading research form…
          </p>
        </main>
      }
    >
      <AdminResearchPageContent />
    </Suspense>
  );
}
