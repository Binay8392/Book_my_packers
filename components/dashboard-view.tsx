"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { DashboardPayload } from "@/types";

const POLL_INTERVAL_MS = 5000;

export function DashboardView() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setIsRefreshing(true);

    try {
      const response = await fetch("/api/dashboard", {
        cache: "no-store"
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "Unable to load dashboard.";
        throw new Error(message);
      }

      setData(payload as DashboardPayload);
      setError(null);
    } catch (dashboardError) {
      setError(dashboardError instanceof Error ? dashboardError.message : "Unexpected dashboard error.");
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
    const timer = window.setInterval(() => {
      void fetchDashboard();
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [fetchDashboard]);

  const lastUpdatedLabel = useMemo(() => {
    if (!data?.lastUpdatedAt) {
      return "Waiting for data";
    }

    return new Date(data.lastUpdatedAt).toLocaleTimeString();
  }, [data?.lastUpdatedAt]);

  const topProviders = useMemo(() => {
    return [...(data?.providers ?? [])]
      .sort((left, right) => right.leadsAssignedCount - left.leadsAssignedCount)
      .slice(0, 3);
  }, [data?.providers]);

  return (
    <section className="space-y-6">
      <div className="panel p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-kicker">Provider dashboard</p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">Live quota and assignment view</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Reliable polling keeps operations aligned without introducing fragile real-time infrastructure.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="pill bg-emerald-50 text-emerald-800">
              <span className="live-dot bg-emerald-500" />
              {isRefreshing ? "Refreshing" : "Polling active"}
            </span>
            <div className="rounded-2xl border border-border/80 bg-canvas/70 px-4 py-3 text-sm text-slate-700">
              Last updated: <span className="font-semibold text-ink">{lastUpdatedLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {error ? <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}
      {loading && !data ? <div className="panel p-8 text-sm text-slate-600">Loading dashboard...</div> : null}

      {data ? (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="metric-card">
              <p className="text-sm text-slate-500">Providers</p>
              <p className="mt-2 text-3xl font-extrabold text-ink">{data.totals.providerCount}</p>
              <p className="mt-4 text-sm text-slate-600">Active provider records available for allocation.</p>
            </div>
            <div className="metric-card">
              <p className="text-sm text-slate-500">Leads created</p>
              <p className="mt-2 text-3xl font-extrabold text-ink">{data.totals.leadCount}</p>
              <p className="mt-4 text-sm text-slate-600">Unique enquiries stored after duplicate validation.</p>
            </div>
            <div className="metric-card">
              <p className="text-sm text-slate-500">Assignments issued</p>
              <p className="mt-2 text-3xl font-extrabold text-ink">{data.totals.assignmentCount}</p>
              <p className="mt-4 text-sm text-slate-600">Total provider allocations currently counted against quota.</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="panel p-6">
              <h2 className="text-lg font-bold text-ink">Top assigned providers</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">Quick read on where load is concentrating right now.</p>
              <div className="mt-5 space-y-3">
                {topProviders.map((provider) => {
                  const usage = provider.monthlyQuota === 0 ? 0 : Math.min((provider.leadsAssignedCount / provider.monthlyQuota) * 100, 100);

                  return (
                    <div key={provider.id} className="rounded-3xl border border-slate-200/80 bg-canvas/70 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-ink">{provider.name}</p>
                        <span className="pill bg-white text-slate-700">{provider.leadsAssignedCount}/{provider.monthlyQuota}</span>
                      </div>
                      <div className="mt-3 h-2 rounded-full bg-slate-200">
                        <div className="h-2 rounded-full bg-ink" style={{ width: `${usage}%` }} />
                      </div>
                      <p className="mt-3 text-xs uppercase tracking-[0.18em] text-slate-500">{provider.services.join(" | ")}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="panel p-6">
              <h2 className="text-lg font-bold text-ink">Refresh model</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">Simple polling keeps the dashboard reliable and easy to operate on Vercel.</p>
              <div className="mt-5 space-y-3">
                <div className="rounded-3xl border border-slate-200/80 bg-white/75 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Fetch interval</p>
                  <p className="mt-2 text-lg font-bold text-ink">5 seconds</p>
                </div>
                <div className="rounded-3xl border border-slate-200/80 bg-white/75 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Data source</p>
                  <p className="mt-2 text-lg font-bold text-ink">MongoDB-backed route</p>
                </div>
                <div className="rounded-3xl border border-slate-200/80 bg-white/75 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Delivery goal</p>
                  <p className="mt-2 text-lg font-bold text-ink">Operational clarity</p>
                </div>
              </div>
            </div>

            <div className="panel p-6">
              <h2 className="text-lg font-bold text-ink">Provider coverage</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">A quick count of how many providers still have quota available.</p>
              <div className="mt-5 rounded-[1.75rem] bg-ink p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">Remaining capacity</p>
                <p className="mt-2 text-4xl font-extrabold">{data.providers.filter((provider) => provider.remainingQuota > 0).length}</p>
                <p className="mt-3 text-sm text-white/75">providers currently eligible for at least one more assignment.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="panel overflow-hidden">
              <div className="border-b border-border/80 px-6 py-5">
                <h2 className="text-xl font-bold text-ink">Providers</h2>
                <p className="mt-1 text-sm text-slate-600">Remaining quota and recent leads per provider.</p>
              </div>
              <div className="grid gap-4 px-6 py-6 md:hidden">
                {data.providers.map((provider) => {
                  const usage = provider.monthlyQuota === 0 ? 0 : Math.min((provider.leadsAssignedCount / provider.monthlyQuota) * 100, 100);

                  return (
                    <div key={provider.id} className="rounded-[1.5rem] border border-slate-200/80 bg-white/75 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-lg font-bold text-ink">{provider.name}</p>
                          <p className="mt-1 text-sm text-slate-500">{provider.services.join(" | ")}</p>
                        </div>
                        <span className="pill bg-canvas text-slate-700">{provider.remainingQuota} left</span>
                      </div>
                      <div className="mt-4 h-2 rounded-full bg-slate-200">
                        <div className="h-2 rounded-full bg-ink" style={{ width: `${usage}%` }} />
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-2xl bg-canvas/75 p-3">
                          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Assigned</p>
                          <p className="mt-1 font-semibold text-ink">{provider.leadsAssignedCount}</p>
                        </div>
                        <div className="rounded-2xl bg-canvas/75 p-3">
                          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Lead IDs</p>
                          <p className="mt-1 font-semibold text-ink">
                            {provider.assignedLeads.length > 0 ? provider.assignedLeads.map((lead) => lead.shortId).join(", ") : "No leads yet"}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="overflow-x-auto">
                <table className="hidden min-w-full text-left text-sm md:table">
                  <thead className="bg-canvas/80 text-slate-600">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Provider</th>
                      <th className="px-6 py-4 font-semibold">Services</th>
                      <th className="px-6 py-4 font-semibold">Assigned</th>
                      <th className="px-6 py-4 font-semibold">Remaining</th>
                      <th className="px-6 py-4 font-semibold">Lead IDs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.providers.map((provider) => (
                      <tr key={provider.id} className="border-t border-border/70 align-top">
                        <td className="px-6 py-4 font-semibold text-ink">{provider.name}</td>
                        <td className="px-6 py-4 text-slate-600">{provider.services.join(", ")}</td>
                        <td className="px-6 py-4 text-slate-700">{provider.leadsAssignedCount}</td>
                        <td className="px-6 py-4 text-slate-700">{provider.remainingQuota}</td>
                        <td className="px-6 py-4 text-slate-600">
                          {provider.assignedLeads.length > 0
                            ? provider.assignedLeads.map((lead) => lead.shortId).join(", ")
                            : "No leads yet"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-6">
              <div className="panel overflow-hidden">
                <div className="border-b border-border/80 px-6 py-5">
                  <h2 className="text-xl font-bold text-ink">Recent leads</h2>
                  <p className="mt-1 text-sm text-slate-600">Newest requests with assigned providers.</p>
                </div>
                <div className="divide-y divide-border/70">
                  {data.recentLeads.length > 0 ? (
                    data.recentLeads.map((lead) => (
                      <div key={lead.id} className="px-6 py-5 text-sm">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold text-ink">{lead.customerName}</p>
                            <p className="text-slate-500">{lead.city} - {lead.serviceType}</p>
                          </div>
                          <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-slate-700">
                            {lead.shortId}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {lead.assignedProviderNames.map((providerName) => (
                            <span key={`${lead.id}-${providerName}`} className="pill bg-slate-100 text-slate-700">
                              {providerName}
                            </span>
                          ))}
                        </div>
                        <p className="mt-3 text-slate-600">{lead.description}</p>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-8 text-sm text-slate-600">No leads have been created yet.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
