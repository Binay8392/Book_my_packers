"use client";

import { useMemo, useState } from "react";

import { SERVICE_TYPES } from "@/lib/constants";
import type { LeadCreateResponse, ServiceType } from "@/types";

const initialForm = {
  customerName: "",
  phone: "",
  city: "",
  serviceType: SERVICE_TYPES[0] as ServiceType,
  description: ""
};

export function LeadRequestForm() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LeadCreateResponse | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const isDisabled = useMemo(() => {
    return loading || Object.values(form).some((value) => value.toString().trim().length === 0);
  }, [form, loading]);

  const serviceHint = useMemo(() => {
    if (form.serviceType === "Service 1") {
      return "Provider 1 is mandatory, then the remaining slots rotate across Providers 2, 3, and 4.";
    }

    if (form.serviceType === "Service 2") {
      return "Provider 5 is mandatory, then the remaining slots rotate across Providers 6, 7, and 8.";
    }

    return "Providers 1 and 4 are mandatory, then the remaining slot rotates across the shared Service 3 pool.";
  }, [form.serviceType]);

  const descriptionLength = form.description.trim().length;
  const phoneDigits = form.phone.replace(/\D/g, "").length;

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const clearForm = () => {
    setForm(initialForm);
    setTouched({});
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const payload: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "Unable to create lead right now.";
        setError(message);
        return;
      }

      setResult(payload as LeadCreateResponse);
      setForm(initialForm);
      setTouched({});
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Unexpected error while creating lead.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="rounded-[1.75rem] border border-slate-200/80 bg-canvas/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">Lead details</p>
            <p className="mt-1 text-sm text-slate-600">Complete each field once and the backend handles allocation immediately after save.</p>
          </div>
          <span className="pill bg-white text-slate-700">Exactly 3 providers assigned</span>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label className="label" htmlFor="customerName">
            Name
          </label>
          <input
            id="customerName"
            className="input"
            value={form.customerName}
            onChange={(event) => updateField("customerName", event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, customerName: true }))}
            placeholder="Aarav Sharma"
            autoComplete="name"
          />
          <p className="text-xs text-slate-500">Use the customer name you want operators to see in the dashboard.</p>
        </div>
        <div className="space-y-2">
          <label className="label" htmlFor="phone">
            Phone Number
          </label>
          <input
            id="phone"
            className="input"
            value={form.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, phone: true }))}
            placeholder="9876543210"
            autoComplete="tel"
            inputMode="tel"
          />
          <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
            <span>Stored after digit normalization.</span>
            <span>{phoneDigits} digits entered</span>
          </div>
        </div>
        <div className="space-y-2">
          <label className="label" htmlFor="city">
            City
          </label>
          <input
            id="city"
            className="input"
            value={form.city}
            onChange={(event) => updateField("city", event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, city: true }))}
            placeholder="Bengaluru"
            autoComplete="address-level2"
          />
          <p className="text-xs text-slate-500">Used by operators to quickly understand where service is required.</p>
        </div>
        <div className="space-y-2">
          <label className="label" htmlFor="serviceType">
            Service Type
          </label>
          <select
            id="serviceType"
            className="input"
            value={form.serviceType}
            onChange={(event) => updateField("serviceType", event.target.value)}
          >
            {SERVICE_TYPES.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </select>
          <p className="text-xs leading-5 text-slate-500">{serviceHint}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label className="label mb-0" htmlFor="description">
            Description
          </label>
          <span className="text-xs text-slate-500">{descriptionLength} characters</span>
        </div>
        <textarea
          id="description"
          rows={6}
          className="input resize-none"
          value={form.description}
          onChange={(event) => updateField("description", event.target.value)}
          onBlur={() => setTouched((current) => ({ ...current, description: true }))}
          placeholder="Describe the move, home size, timing, destination details, access constraints, and anything the provider should know before calling."
        />
        <p className="text-xs text-slate-500">Clear context improves assignment quality and reduces back-and-forth with the customer.</p>
      </div>

      <div className="rounded-[1.75rem] border border-slate-200/80 bg-white/70 p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Before you submit</p>
            <p className="mt-1 text-sm text-slate-600">The system will reject duplicate phone plus service-type combinations and prevent quota overflow.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="button-ghost" onClick={clearForm} disabled={loading}>
              Clear form
            </button>
            <button type="submit" className="button-primary min-w-44" disabled={isDisabled}>
              {loading ? "Submitting..." : "Submit lead"}
            </button>
          </div>
        </div>
      </div>

      {Object.keys(touched).length > 0 && !error && !result ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Review the details once more before submit. Assignment happens immediately after the lead is saved.
        </div>
      ) : null}

      {error ? <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p> : null}

      {result ? (
        <div className="rounded-[1.75rem] border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-semibold">Lead created successfully.</p>
              <p className="mt-1">Lead ID: {result.lead.id}</p>
            </div>
            <span className="pill bg-white text-emerald-800">{result.lead.serviceType}</span>
          </div>
          <div className="mt-4 rounded-2xl bg-white/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">Assigned providers</p>
            <p className="mt-2 text-sm font-semibold text-emerald-950">{result.lead.assignedProviderNames.join(", ")}</p>
          </div>
        </div>
      ) : null}
    </form>
  );
}
