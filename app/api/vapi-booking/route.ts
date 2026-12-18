import { supabase } from "../../../lib/supabase";
import { business } from "../../../lib/business";
import { sendBookingAlert } from "../../../lib/notify";

// Vapi calls this route when the voice agent uses the "save_booking" tool.
// It saves the caller's booking into the same "service_requests" table
// that the website form uses, so it shows up in the admin dashboard.

type BookingArgs = {
  name?: string;
  phone?: string;
  address?: string;
  service?: string;
  problem?: string;
  preferred_time?: string;
  urgent?: boolean;
};

export async function POST(request: Request) {
  // Only accept calls that carry our secret (set the same value in Vapi and Netlify)
  const secret = process.env.VAPI_SECRET;
  if (!secret || request.headers.get("x-vapi-secret") !== secret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const message = body?.message ?? {};

  // Vapi sends tool calls as "toolCallList" (newer) or "toolWithToolCallList" (older)
  const calls: { id: string; args: BookingArgs }[] = [];
  for (const c of message.toolCallList ?? []) {
    calls.push({ id: c.id, args: parseArgs(c.arguments ?? c.function?.arguments) });
  }
  for (const t of message.toolWithToolCallList ?? []) {
    const c = t.toolCall ?? {};
    calls.push({ id: c.id, args: parseArgs(c.function?.arguments ?? c.arguments) });
  }

  // Vapi can list the same tool call twice (in both lists), so handle each id only once
  const seen = new Set<string>();
  const results = [];
  for (const call of calls) {
    if (seen.has(call.id)) continue;
    seen.add(call.id);
    results.push({ toolCallId: call.id, result: await saveBooking(call.args) });
  }

  return Response.json({ results });
}

function parseArgs(raw: unknown): BookingArgs {
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return (raw as BookingArgs) ?? {};
}

async function saveBooking(a: BookingArgs): Promise<string> {
  if (!a.name || !a.phone) {
    return "Missing name or phone number. Ask the caller for them, then try again.";
  }

  // Match the caller's words to one of our service names
  const service =
    business.services.find((s) =>
      (a.service ?? "").toLowerCase().includes(s.title.split(" ")[0].toLowerCase())
    )?.title ?? business.services[0].title;

  const zip = (a.address ?? "").match(/\b\d{5}\b/)?.[0] ?? "";

  const urgency = a.urgent ? "Today (urgent)" : "This week";
  const details = [
    "📞 Booked by AI phone receptionist",
    `Problem: ${a.problem ?? "-"}`,
    `Address: ${a.address ?? "-"}`,
    `Preferred time: ${a.preferred_time ?? "-"}`,
  ].join("\n");

  const { error } = await supabase.from("service_requests").insert({
    name: a.name,
    phone: a.phone,
    email: null,
    zip,
    service,
    urgency,
    preferred_date: null,
    details,
  });

  if (error) {
    console.error("Vapi booking save failed:", error.message);
    return "The booking could not be saved. Tell the caller a team member will call them back.";
  }
  await sendBookingAlert({ source: "AI phone call", name: a.name, phone: a.phone, service, urgency, details });
  return "Booking saved. Tell the caller the team will call to confirm the appointment.";
}
