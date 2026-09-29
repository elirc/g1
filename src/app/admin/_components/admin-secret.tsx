"use client";

import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const STORAGE_KEY = "bagel-atlas-admin-secret";
const STORAGE_EVENT = "bagel-atlas-admin-secret-change";

function subscribe(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleChange = () => callback();

  window.addEventListener("storage", handleChange);
  window.addEventListener(STORAGE_EVENT, handleChange);

  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener(STORAGE_EVENT, handleChange);
  };
}

function getSecretSnapshot() {
  if (typeof window === "undefined") {
    return "";
  }

  return window.localStorage.getItem(STORAGE_KEY) ?? "";
}

export function useAdminSecret() {
  const secret = useSyncExternalStore(subscribe, getSecretSnapshot, () => "");

  function setSecret(value: string) {
    window.localStorage.setItem(STORAGE_KEY, value);
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }

  return {
    secret,
    setSecret,
    ready: true,
  };
}

export function AdminSecretField({
  secret,
  setSecret,
  className,
}: {
  secret: string;
  setSecret: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm font-medium text-[color:var(--color-ink)]">
        Admin secret
      </span>
      <input
        type="password"
        value={secret}
        onChange={(event) => setSecret(event.target.value)}
        placeholder="Paste ADMIN_SECRET"
        className="rounded-2xl border border-[color:var(--color-border)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[color:var(--color-accent)]"
      />
    </label>
  );
}

export function AdminPageFrame({
  title,
  description,
  secret,
  setSecret,
  children,
}: {
  title: string;
  description: string;
  secret: string;
  setSecret: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 py-10 sm:px-8">
      <section className="rounded-[2rem] border border-[color:var(--color-border)] bg-[linear-gradient(135deg,rgba(255,251,245,0.96),rgba(247,237,220,0.92))] p-8 shadow-[0_24px_80px_rgba(28,16,8,0.07)]">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_360px] lg:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[color:var(--color-muted-ink)]">
              Admin
            </p>
            <h1 className="mt-3 font-serif text-5xl leading-tight text-[color:var(--color-ink)]">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[color:var(--color-muted-ink)]">
              {description}
            </p>
          </div>
          <AdminSecretField secret={secret} setSecret={setSecret} />
        </div>
      </section>
      {children}
    </main>
  );
}

export async function adminFetchJson<T>(
  input: RequestInfo | URL,
  secret: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
      Authorization: `Bearer ${secret}`,
    },
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error ?? "Request failed.");
  }

  return payload as T;
}
