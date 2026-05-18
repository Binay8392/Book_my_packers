"use client";

import { useState } from "react";

const toolCards = [
  {
    key: "reset",
    title: "Reset provider quota",
    description: "Calls the webhook endpoint once with a new event id and restores every provider to 10 available slots.",
    idleLabel: "Reset provider quota to 10",
    loadingLabel: "Resetting..."
  },
  {
    key: "webhook",
    title: "Replay one webhook event",
    description: "Sends the same event id three times so you can verify idempotent processing behavior.",
    idleLabel: "Trigger webhook multiple times",
    loadingLabel: "Triggering..."
  },
  {
    key: "generate",
    title: "Generate concurrent leads",
    description: "Creates ten leads simultaneously to stress-test transaction safety and fair assignment logic.",
    idleLabel: "Generate 10 leads simultaneously",
    loadingLabel: "Generating..."
  }
];

export function TestToolsPanel() {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [details, setDetails] = useState<string | null>(null);

  const runAction = async (action: string, requestFactory: () => Promise<Response>) => {
    setLoadingAction(action);
    setMessage(null);
    setDetails(null);

    try {
      const response = await requestFactory();
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Action failed.");
      }

      setMessage(payload.message ?? "Action completed.");
      setDetails(JSON.stringify(payload, null, 2));
    } catch (actionError) {
      setMessage(actionError instanceof Error ? actionError.message : "Unexpected error.");
      setDetails(null);
    } finally {
      setLoadingAction(null);
    }
  };

  const resetQuota = async () => {
    const eventId = `quota-reset-${Date.now()}`;
    await runAction("reset", () =>
      fetch("/api/webhook/reset-quota", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId })
      })
    );
  };

  const triggerWebhookMultipleTimes = async () => {
    const eventId = `idempotency-demo-${Date.now()}`;

    await runAction("webhook", async () => {
      const responses = await Promise.all(
        Array.from({ length: 3 }, () =>
          fetch("/api/webhook/reset-quota", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ eventId })
          })
        )
      );

      const payloads = await Promise.all(responses.map((response) => response.json()));
      const last = payloads[payloads.length - 1];

      return new Response(
        JSON.stringify({
          message: `Webhook called ${responses.length} times with eventId ${eventId}.`,
          responses: payloads,
          duplicateCount: payloads.filter((payload) => payload.alreadyProcessed).length,
          finalResponse: last
        }),
        {
          status: responses.some((response) => !response.ok) ? 500 : 200,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    });
  };

  const generateSimultaneousLeads = async () => {
    await runAction("generate", () =>
      fetch("/api/test/generate-leads", {
        method: "POST"
      })
    );
  };

  return (
    <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <div className="space-y-6">
        <div className="panel p-8">
          <p className="section-kicker">Operational testing</p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">Webhook and concurrency tools</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Test the parts of the system where production incidents usually hide: resets, duplicate event delivery, and
            simultaneous lead creation.
          </p>
        </div>

        <div className="space-y-4">
          {toolCards.map((tool) => {
            const isActive = loadingAction === tool.key;
            const isBusy = loadingAction !== null;

            return (
              <div key={tool.key} className="panel p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-bold text-ink">{tool.title}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{tool.description}</p>
                  </div>
                  {isActive ? <span className="pill bg-amber-50 text-amber-900">Running</span> : null}
                </div>

                <div className="mt-5">
                  {tool.key === "reset" ? (
                    <button className="button-primary w-full" onClick={resetQuota} disabled={isBusy}>
                      {isActive ? tool.loadingLabel : tool.idleLabel}
                    </button>
                  ) : (
                    <button
                      className="button-secondary w-full"
                      onClick={tool.key === "webhook" ? triggerWebhookMultipleTimes : generateSimultaneousLeads}
                      disabled={isBusy}
                    >
                      {isActive ? tool.loadingLabel : tool.idleLabel}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-ink">Latest result</h2>
            <p className="mt-2 text-sm text-slate-600">Every action returns the latest API response so you can inspect behavior quickly.</p>
          </div>
          <span className={loadingAction ? "pill bg-amber-50 text-amber-900" : "pill bg-emerald-50 text-emerald-800"}>
            {loadingAction ? "Action running" : "Idle"}
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[1.5rem] border border-slate-200/80 bg-canvas/75 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Status</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">{message ?? "No test action has been executed yet."}</p>
          </div>
          <div className="rounded-[1.5rem] border border-slate-200/80 bg-canvas/75 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Recommended checks</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              Confirm idempotent responses, no quota overflow, and successful provider assignment totals after each run.
            </p>
          </div>
        </div>

        <pre className="mt-5 overflow-x-auto rounded-[1.75rem] bg-slate-950 p-5 text-xs leading-6 text-slate-100">
          {details ?? "{}"}
        </pre>
      </div>
    </section>
  );
}
