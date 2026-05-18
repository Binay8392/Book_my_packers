import { LeadRequestForm } from "@/components/lead-request-form";

const policyCards = [
  {
    service: "Service 1",
    mandatory: "Provider 1",
    rotation: "Providers 2, 3, and 4"
  },
  {
    service: "Service 2",
    mandatory: "Provider 5",
    rotation: "Providers 6, 7, and 8"
  },
  {
    service: "Service 3",
    mandatory: "Providers 1 and 4",
    rotation: "Providers 2, 3, 5, 6, 7, and 8"
  }
];

export default function RequestServicePage() {
  return (
    <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-6">
        <div className="panel p-8 sm:p-10">
          <p className="section-kicker">Public form</p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">Request a packing service</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Capture a clean lead once, store it safely, and route it immediately to quota-eligible providers without
            sacrificing fairness.
          </p>
          <div className="mt-8">
            <LeadRequestForm />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="panel p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Step 1</p>
            <p className="mt-2 text-lg font-bold text-ink">Save lead</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">The enquiry is validated and protected by a database-level duplicate constraint.</p>
          </div>
          <div className="panel p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Step 2</p>
            <p className="mt-2 text-lg font-bold text-ink">Assign providers</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Mandatory providers are considered first, then remaining slots follow persisted rotation.</p>
          </div>
          <div className="panel p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Step 3</p>
            <p className="mt-2 text-lg font-bold text-ink">Refresh dashboard</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Operations users see new assignments appear automatically on the live dashboard.</p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="panel p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-ink">Assignment policy</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">Every accepted lead ends with exactly three assigned providers.</p>
            </div>
            <span className="pill bg-amber-50 text-amber-900">Quota-aware</span>
          </div>

          <div className="mt-6 space-y-4">
            {policyCards.map((card) => (
              <div key={card.service} className="rounded-[1.6rem] border border-slate-200/80 bg-canvas/75 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-lg font-bold text-ink">{card.service}</p>
                  <span className="pill bg-white text-slate-700">3 providers per lead</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-white/80 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Mandatory first</p>
                    <p className="mt-2 text-sm font-semibold text-ink">{card.mandatory}</p>
                  </div>
                  <div className="rounded-2xl bg-white/80 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Rotation pool</p>
                    <p className="mt-2 text-sm font-semibold text-ink">{card.rotation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-8">
          <h2 className="text-xl font-bold text-ink">UX notes for operators</h2>
          <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-600">
            <li className="rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3">Phone numbers are normalized before saving so duplicate checks stay consistent.</li>
            <li className="rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3">If quota is exhausted and three eligible providers are not available, the request fails safely instead of over-assigning.</li>
            <li className="rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3">Webhook resets affect quota counters only; round-robin position is preserved for long-term fairness.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
