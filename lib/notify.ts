import { business } from "./business";

// Sends the business owner an email for every new booking, using Resend.
// Needs two environment variables on Vercel:
//   RESEND_API_KEY - your Resend API key (keep it secret)
//   ALERT_EMAIL    - where the alerts go (the owner's email)
// If either is missing, no email is sent and the booking still saves.

export type BookingAlert = {
  source: "Website form" | "AI phone call";
  name: string;
  phone: string;
  service: string;
  urgency: string;
  details: string;
};

export async function sendBookingAlert(b: BookingAlert) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL;
  if (!apiKey || !to) return;

  const urgent = b.urgency.toLowerCase().includes("urgent");
  const subject = `${urgent ? "🚨 URGENT " : ""}New booking: ${b.service} for ${b.name}`;

  const text = [
    `New booking for ${business.name} (${b.source})`,
    "",
    `Name: ${b.name}`,
    `Phone: ${b.phone}`,
    `Service: ${b.service}`,
    `Urgency: ${b.urgency}`,
    "",
    b.details,
    "",
    "See all bookings in your admin dashboard.",
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `${business.name} <onboarding@resend.dev>`,
        to: [to],
        subject,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Alert email failed:", res.status, await res.text());
  } catch (err) {
    console.error("Alert email failed:", err);
  }
}

// Sends a new booking to an n8n workflow (Google Sheets + AI follow-up email).
// Needs N8N_WEBHOOK_URL on Vercel (the n8n Webhook's *Production* URL).
// If it's missing or n8n is down, the booking still saves normally.
export type N8nBooking = {
  name: string;
  phone: string;
  email: string;
  service: string;
  problem: string;
  date: string;
};

export async function sendToN8n(b: N8nBooking) {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) return;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(b),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("n8n webhook failed:", res.status);
  } catch (err) {
    console.error("n8n webhook failed:", err);
  }
}
