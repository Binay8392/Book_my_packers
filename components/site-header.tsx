"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/request-service", label: "Request Service" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/test-tools", label: "Test Tools" }
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="mb-8 overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 shadow-panel backdrop-blur">
      <div className="grid gap-6 border-b border-slate-200/70 bg-[linear-gradient(120deg,rgba(20,33,61,0.95),rgba(20,33,61,0.88)_46%,rgba(239,131,84,0.82))] px-6 py-7 text-white sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white/90">
            <span className="live-dot bg-emerald-300" />
            System Online
          </div>
          <Link href="/" className="mt-4 block text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
            Book My Packers
          </Link>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80 sm:text-base">
            Reliable lead distribution for operations teams that care about fairness, quota integrity, and visibility.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Allocation</p>
            <p className="mt-2 text-lg font-bold">Persistent round-robin</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Quota</p>
            <p className="mt-2 text-lg font-bold">Atomic transaction-safe</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Reset</p>
            <p className="mt-2 text-lg font-bold">Webhook only</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 px-6 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <nav className="flex flex-wrap gap-2">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white shadow-sm"
                    : "rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-ink/30 hover:text-ink"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="pill bg-emerald-50 text-emerald-800">No in-memory allocation state</span>
          <span className="pill bg-amber-50 text-amber-900">5s dashboard refresh</span>
        </div>
      </div>
    </header>
  );
}
