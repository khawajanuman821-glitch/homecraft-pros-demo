import { supabase } from "../../../lib/supabase";
import { business } from "../../../lib/business";
import { sendBookingAlert } from "../../../lib/notify";
import { calendarConfigured, createEvent, freeSlots, isValidSlotId, slotLabel } from "../../../lib/calendar";

// Vapi calls this route for two tools:
//   check_availability - returns the next free appointment times from Google Calendar
//   book_appointment   - books a chosen time: Google Calendar event + dashboard + email alert

type Args = Record<string, unknown>;

export async function POST(request: Request) {
  const secret = process.env.VAPI_SECRET;
  if (!secret || request.headers.get("x-vapi-secret") !== secret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const message = body?.message ?? {};

  const calls: { id: string; name: string; args: Args }[] = [];
  for (const c of message.toolCallList ?? []) {
    calls.push({ id: c.id, name: c.function?.name ?? c.name, args: parse(c.function?.arguments ?? c.arguments) });
  }
  for (const t of message.toolWithToolCallList ?? []) {
    const c = t.toolCall ?? {};
    calls.push({ id: c.id, name: c.function?.name ?? t.name, args: parse(c.function?.arguments ?? c.arguments) });
  }

  // Vapi can list the same tool call twice (in both lists), so handle each id only once
  const seen = new Set<string>();
  const results = [];
  for (const call of calls) {
    if (seen.has(call.id)) continue;
    seen.add(call.id);
    let result: string;
    try {
      if (!calendarConfigured()) result = "Online booking is not available. Take the caller's details with save_booking instead.";
      else if (call.name === "check_availability") result = await checkAvailability();
      else if (call.name === "book_appointment") result = await bookAppointment(call.args);
      else result = "Unknown tool.";
    } catch (err) {
      console.error("Calendar tool failed:", err);
      result = "The calendar is not reachable right now. Take the caller's details with save_booking and say the team will call to confirm.";
    }
    results.push({ toolCallId: call.id, result });
  }
  return Response.json({ results });
}

function parse(raw: unknown): Args {
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return (raw as Args) ?? {};
}

async function checkAvailability(): Promise<string> {
  const slots = await freeSlots(6);
  if (slots.length === 0) {
    return "No free times in the next week. Take the caller's details with save_booking and say the team will call back.";
  }
  return (
    "Free appointment windows (offer the caller two or three, then use the matching slot_id when booking):\n" +
    slots.map((s) => `- ${s.label} (slot_id: ${s.id})`).join("\n")
  );
}

async function bookAppointment(a: Args): Promise<string> {
  const name = String(a.name ?? "").trim();
  const phone = String(a.phone ?? "").trim();
  const slotId = String(a.slot_id ?? "").trim();
  if (!name || !phone) return "Missing name or phone number. Ask the caller, then try again.";
  if (!isValidSlotId(slotId)) return "That time is not valid. Call check_availability and offer the caller a listed time.";

  // Make sure nobody booked it in the meantime
  const stillFree = (await freeSlots(100)).some((s) => s.id === slotId);
  if (!stillFree) return "That time was just taken. Call check_availability and offer another time.";

  const service =
    business.services.find((s) =>
      String(a.service ?? "").toLowerCase().includes(s.title.split(" ")[0].toLowerCase())
    )?.title ?? business.services[0].title;
  const when = slotLabel(slotId);
  const urgent = Boolean(a.urgent);
  const details = [
    "📞 Booked by AI phone receptionist (Google Calendar)",
    `Appointment: ${when}`,
    `Problem: ${a.problem ?? "-"}`,
    `Address: ${a.address ?? "-"}`,
  ].join("\n");

  await createEvent(slotId, `${service}: ${name}`, `Phone: ${phone}\n${details}`);

  const { error } = await supabase.from("service_requests").insert({
    name,
    phone,
    email: null,
    zip: String(a.address ?? "").match(/\b\d{5}\b/)?.[0] ?? "",
    service,
    urgency: urgent ? "Today (urgent)" : "This week",
    preferred_date: slotId.slice(0, 10),
    details,
  });
  if (error) console.error("Dashboard save failed:", error.message);

  await sendBookingAlert({
    source: "AI phone call",
    name,
    phone,
    service,
    urgency: urgent ? "Today (urgent)" : "This week",
    details,
  });

  return `Booked for ${when}. Confirm the time with the caller and say the technician will arrive within that window.`;
}
