import Link from "next/link";

export function NavBar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[color:var(--color-border)] bg-[color:rgb(250_247_242_/_0.9)] backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link
          href="/"
          className="font-serif text-2xl font-semibold tracking-tight text-[color:var(--color-ink)]"
        >
          The Bagel Atlas
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium text-[color:var(--color-muted-ink)]">
          <Link href="/cities" className="transition hover:text-[color:var(--color-ink)]">
            Cities
          </Link>
          <Link href="/admin" className="transition hover:text-[color:var(--color-ink)]">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
