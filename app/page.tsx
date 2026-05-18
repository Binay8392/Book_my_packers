import Link from "next/link";

const highlights = [
  "MongoDB-persisted round-robin state",
  "Atomic quota updates inside transactions",
  "Database-level duplicate lead prevention",
  "Webhook idempotency tracking",
  "Polling-based dashboard refresh every 5 seconds"
];

const routes = [
  {
    href: "/request-service",
    title: "Public lead intake",
    description: "Capture clean service requests with duplicate protection and immediate provider allocation."
  },
  {
    href: "/dashboard",
    title: "Live provider dashboard",
    description: "Track quota balance, lead flow, and provider assignments with reliable polling."
  },
  {
    href: "/test-tools",
    title: "Operational test tools",
    description: "Replay webhook resets and generate concurrent leads to verify distribution safety."
  }
];

export default function HomePage() {
  return (
    <section className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.18fr_0.82fr]">
        <div className="panel fine-grid overflow-hidden p-8 sm:p-10">
          <div className="max-w-3xl">
            <p className="section-kicker">Production-ready demo</p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.05em] text-ink sm:text-5xl lg:text-6xl">
              Fair lead routing with the backend discipline operations teams actually need.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Capture a customer enquiry, assign exactly three providers, preserve round-robin fairness across restarts,
              and keep quota updates transaction-safe from intake through reset.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/request-service" className="button-primary">
              Start a service request
            </Link>
            <Link href="/dashboard" className="button-secondary">
              View live dashboard
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Assignment rule</p>
              <p className="mt-2 text-lg font-bold text-ink">Exactly 3 providers</p>
            </div>
            <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">State storage</p>
              <p className="mt-2 text-lg font-bold text-ink">Persistent in MongoDB</p>
            </div>
            <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Dashboard refresh</p>
              <p className="mt-2 text-lg font-bold text-ink">Every 5 seconds</p>
            </div>
          </div>
        </div>

        <div className="panel p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-ink">Core guarantees</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">The system is designed to stay correct before it tries to look clever.</p>
            </div>
            <span className="pill bg-ink text-white">Backend-first</span>
          </div>

          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            {highlights.map((item, index) => (
              <li key={item} className="flex gap-3 rounded-3xl border border-slate-200/80 bg-canvas/75 px-4 py-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
                  {index + 1}
                </span>
                <span className="leading-6">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {routes.map((route) => (
          <Link key={route.href} href={route.href} className="panel group p-7 transition hover:-translate-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Open module</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink">{route.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{route.description}</p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink">
              Explore
              <span className="transition group-hover:translate-x-1">-&gt;</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
