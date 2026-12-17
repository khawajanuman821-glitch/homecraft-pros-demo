"use client";

import { useState } from "react";
import { business } from "@/lib/business";

type ChatMessage = { role: "user" | "model"; parts: { text: string }[] };

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  async function sendMessage(event: React.FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const history = messages;
    setMessages([...history, { role: "user", parts: [{ text }] }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });
      const data = await res.json();
      setMessages((current) => [...current, { role: "model", parts: [{ text: data.reply }] }]);
    } catch {
      setMessages((current) => [
        ...current,
        { role: "model", parts: [{ text: `Sorry, I can't connect right now. Please call us at ${business.phone}.` }] },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Floating chat button (placed above the Netlify badge) */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Open chat"
        className="fixed bottom-20 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-blue-700 text-3xl text-white shadow-xl hover:bg-blue-800"
      >
        {open ? "✕" : "💬"}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-40 right-6 z-50 flex h-[460px] w-[350px] max-w-[90vw] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200">
          <div className="bg-blue-700 px-5 py-4 text-white">
            <p className="font-bold">{business.name} Assistant</p>
            <p className="text-xs text-blue-100">{business.tagline}</p>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 text-sm">
            <div className="max-w-[85%] rounded-2xl bg-white p-3 text-slate-700 shadow-sm">
              Hi there! 👋 What can we help you fix today? Ask me about prices or availability.
            </div>
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl bg-blue-700 p-3 text-white"
                    : "max-w-[85%] whitespace-pre-line rounded-2xl bg-white p-3 text-slate-700 shadow-sm"
                }
              >
                {m.parts[0].text}
              </div>
            ))}
            {loading && <div className="max-w-[85%] rounded-2xl bg-white p-3 text-slate-400 shadow-sm">Typing...</div>}
          </div>

          <form onSubmit={sendMessage} className="flex border-t border-slate-200">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              className="flex-1 px-4 py-3 text-sm outline-none"
            />
            <button disabled={loading} className="bg-blue-700 px-5 text-sm font-semibold text-white disabled:opacity-60">
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
