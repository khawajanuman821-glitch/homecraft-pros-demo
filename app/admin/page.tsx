"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { business } from "../../lib/business";

type ServiceRequest = {
  id: number;
  created_at: string;
  name: string;
  phone: string;
  email: string | null;
  zip: string;
  service: string;
  urgency: string;
  preferred_date: string | null;
  details: string;
};

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [message, setMessage] = useState("");

  async function loadRequests() {
    const { data, error } = await supabase
      .from("service_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setMessage("Could not load requests.");
    else setRequests(data ?? []);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setLoggedIn(true);
        loadRequests();
      }
    });
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage("Wrong email or password.");
      return;
    }
    setLoggedIn(true);
    loadRequests();
  }

  async function logout() {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setRequests([]);
  }

  if (!loggedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <form onSubmit={login} className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-xl">
          <h1 className="text-2xl font-bold">Admin Login</h1>
          <p className="mt-1 text-sm text-slate-500">{business.name} dashboard</p>
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-6 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-700"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-700"
          />
          <button className="mt-5 w-full rounded-full bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800">
            Log in
          </button>
          {message && <p className="mt-3 text-sm text-red-600">{message}</p>}
        </form>
      </main>
    );
  }

  const urgent = requests.filter((r) => r.urgency.startsWith("Today")).length;

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Service Requests</h1>
            <p className="text-slate-500">{business.name} admin dashboard</p>
          </div>
          <div className="flex gap-3">
            <button onClick={loadRequests} className="rounded-full border border-slate-200 bg-white px-5 py-2 font-semibold hover:border-blue-700">
              Refresh
            </button>
            <button onClick={logout} className="rounded-full bg-slate-900 px-5 py-2 font-semibold text-white">
              Log out
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total requests</p>
            <p className="text-3xl font-bold">{requests.length}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Urgent (today)</p>
            <p className="text-3xl font-bold text-red-600">{urgent}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Most requested</p>
            <p className="text-xl font-bold">
              {requests.length
                ? Object.entries(
                    requests.reduce<Record<string, number>>((acc, r) => {
                      acc[r.service] = (acc[r.service] ?? 0) + 1;
                      return acc;
                    }, {})
                  ).sort((a, b) => b[1] - a[1])[0][0]
                : "-"}
            </p>
          </div>
        </div>

        {message && <p className="mt-4 text-red-600">{message}</p>}

        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-4 py-3">Received</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Preferred date</th>
                <th className="px-4 py-3">Problem</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id} className="border-t border-slate-100 align-top">
                  <td className="px-4 py-3 text-slate-500">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-slate-500">{r.phone}</p>
                    {r.email && <p className="text-slate-500">{r.email}</p>}
                    <p className="text-slate-400">ZIP {r.zip}</p>
                  </td>
                  <td className="px-4 py-3">{r.service}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        r.urgency.startsWith("Today")
                          ? "rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700"
                          : "rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                      }
                    >
                      {r.urgency}
                    </span>
                  </td>
                  <td className="px-4 py-3">{r.preferred_date ?? "-"}</td>
                  <td className="max-w-xs px-4 py-3 text-slate-600">{r.details}</td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">No requests yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
