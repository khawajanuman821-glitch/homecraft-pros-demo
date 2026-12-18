"use client";

import { useState } from "react";
import Link from "next/link";
import { business } from "../../lib/business";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";

export default function QuotePage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    zip: "",
    service: business.services[0].title,
    urgency: "This week",
    preferred_date: "",
    details: "",
  });
  const [status, setStatus] = useState<"idle" | "saving" | "sent" | "error">("idle");

  function update(field: string, value: string) {
    setForm({ ...form, [field]: value });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("saving");

    // Saves the request and emails the owner (see app/api/request/route.ts)
    const res = await fetch("/api/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).catch(() => null);

    setStatus(res?.ok ? "sent" : "error");
  }

  if (status === "sent") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="max-w-md rounded-3xl bg-white p-10 text-center shadow-xl">
          <div className="text-5xl">✅</div>
          <h1 className="mt-4 text-2xl font-bold">Thanks, {form.name}!</h1>
          <p className="mt-3 text-slate-600">
            We received your {form.service.toLowerCase()} request. A team member will call you at {form.phone} to
            confirm your upfront price and time.
          </p>
          <Link href="/" className="mt-8 inline-block rounded-full bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800">
            Back to home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-sm font-semibold text-blue-700">← Back to home</Link>

        <div className="mt-6 rounded-3xl bg-white p-8 shadow-xl md:p-10">
          <h1 className="text-3xl font-bold">Request Service</h1>
          <p className="mt-2 text-slate-600">
            Tell us what you need. We&apos;ll call you back with an upfront price.
          </p>
          <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
            🚨 <b>Emergency?</b> Don&apos;t wait for a callback. Call us now at{" "}
            <a href={`tel:${business.phoneLink}`} className="font-semibold underline">{business.phone}</a>. If you smell gas, leave
            the house and call 911.
          </p>

          <form onSubmit={submit} className="mt-8 grid gap-5 md:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Full name *
              <input required value={form.name} onChange={(e) => update("name", e.target.value)} className={inputClass} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Phone *
              <input required type="tel" placeholder="(512) 555-1234" value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Email
              <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className={inputClass} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              ZIP code *
              <input required inputMode="numeric" maxLength={5} placeholder="78701" value={form.zip} onChange={(e) => update("zip", e.target.value)} className={inputClass} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Service needed *
              <select value={form.service} onChange={(e) => update("service", e.target.value)} className={inputClass}>
                {business.services.map((s) => (
                  <option key={s.title}>{s.title}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              How soon? *
              <select value={form.urgency} onChange={(e) => update("urgency", e.target.value)} className={inputClass}>
                <option>Today (urgent)</option>
                <option>This week</option>
                <option>Flexible</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700 md:col-span-2">
              Preferred date
              <input type="date" value={form.preferred_date} onChange={(e) => update("preferred_date", e.target.value)} className={inputClass} />
            </label>
            <label className="text-sm font-medium text-slate-700 md:col-span-2">
              Describe the problem *
              <textarea
                required
                rows={4}
                placeholder="e.g. Kitchen sink is draining very slowly"
                value={form.details}
                onChange={(e) => update("details", e.target.value)}
                className={inputClass}
              />
            </label>

            <button
              disabled={status === "saving"}
              className="rounded-full bg-blue-700 py-4 font-semibold text-white hover:bg-blue-800 disabled:opacity-60 md:col-span-2"
            >
              {status === "saving" ? "Sending..." : "Request Service"}
            </button>
            {status === "error" && (
              <p className="text-sm text-red-600 md:col-span-2">
                Sorry, something went wrong. Please try again or call {business.phone}.
              </p>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}
