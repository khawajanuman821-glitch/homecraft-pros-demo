import { supabase } from "../../../lib/supabase";
import { sendBookingAlert, sendToN8n } from "../../../lib/notify";

// The website's "Request Service" form sends its data here.
// We save it to Supabase, then email the owner an alert.

export async function POST(request: Request) {
  const f = await request.json().catch(() => null);
  if (!f?.name || !f?.phone || !f?.zip || !f?.details) {
    return Response.json({ error: "Missing fields" }, { status: 400 });
  }

  const row = {
    name: String(f.name).slice(0, 100),
    phone: String(f.phone).slice(0, 30),
    email: f.email ? String(f.email).slice(0, 120) : null,
    zip: String(f.zip).slice(0, 10),
    service: String(f.service ?? "").slice(0, 60),
    urgency: String(f.urgency ?? "").slice(0, 30),
    preferred_date: f.preferred_date || null,
    details: String(f.details).slice(0, 2000),
  };

  const { error } = await supabase.from("service_requests").insert(row);
  if (error) {
    console.error("Request save failed:", error.message);
    return Response.json({ error: "Could not save" }, { status: 500 });
  }

  await sendBookingAlert({
    source: "Website form",
    name: row.name,
    phone: row.phone,
    service: row.service,
    urgency: row.urgency,
    details: [
      `ZIP: ${row.zip}`,
      row.email ? `Email: ${row.email}` : "",
      row.preferred_date ? `Preferred date: ${row.preferred_date}` : "",
      `Details: ${row.details}`,
    ]
      .filter(Boolean)
      .join("\n"),
  });

  // Customer gave an email: start the n8n follow-up (Google Sheet + AI email)
  if (row.email) {
    await sendToN8n({
      name: row.name,
      phone: row.phone,
      email: row.email,
      service: row.service,
      problem: row.details,
      date: row.preferred_date ?? "",
    });
  }

  return Response.json({ ok: true });
}
