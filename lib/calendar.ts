import crypto from "crypto";
import { business } from "./business";

// Google Calendar helper for the AI receptionist.
// Uses a Google "service account" (a robot Google user) that the owner
// shares their calendar with. Needs three environment variables:
//   GOOGLE_SERVICE_ACCOUNT_EMAIL - the service account's email
//   GOOGLE_PRIVATE_KEY           - the private key from its JSON key file
//   GOOGLE_CALENDAR_ID           - the calendar to book into (usually the owner's Gmail)

const B = business.booking;

export function calendarConfigured() {
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY && process.env.GOOGLE_CALENDAR_ID
  );
}

// ---------- Google sign-in (signed JWT -> access token) ----------

let cachedToken: { token: string; expires: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expires > Date.now() + 60_000) return cachedToken.token;

  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!;
  const key = process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);

  const b64 = (obj: object) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const unsigned =
    b64({ alg: "RS256", typ: "JWT" }) +
    "." +
    b64({
      iss: email,
      scope: "https://www.googleapis.com/auth/calendar",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    });
  const signature = crypto.createSign("RSA-SHA256").update(unsigned).sign(key).toString("base64url");

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Google sign-in failed: ${res.status} ${await res.text()}`);
  const data = await res.json();
  cachedToken = { token: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

async function google(path: string, body: object) {
  const token = await getAccessToken();
  const res = await fetch(`https://www.googleapis.com/calendar/v3${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Google Calendar error: ${res.status} ${await res.text()}`);
  return res.json();
}

// ---------- Time zone helpers ----------

// Minutes the business's time zone is ahead of UTC at a given moment (e.g. -360 for Central Time)
function tzOffsetMinutes(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: B.timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const v = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUtc = Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"), v("second"));
  return Math.round((asUtc - at.getTime()) / 60000);
}

// "2026-12-19T08:00" (business local time) -> real moment in time
export function localToDate(local: string): Date {
  const [d, t] = local.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [h, min] = t.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, day, h, min);
  const offset = tzOffsetMinutes(new Date(guess));
  return new Date(guess - offset * 60000);
}

// Today's date in the business's time zone, as [year, month, day]
function todayLocal(): [number, number, number] {
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: B.timeZone }).format(new Date()); // YYYY-MM-DD
  const [y, m, d] = s.split("-").map(Number);
  return [y, m, d];
}

const pad = (n: number) => String(n).padStart(2, "0");

function label(local: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: B.timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(localToDate(local));
}

// ---------- Slots ----------

export type Slot = { id: string; label: string };

// Every possible slot in the next `daysAhead` days (ignores what's already booked)
export function candidateSlots(now = new Date()): string[] {
  const [y, m, d] = todayLocal();
  const out: string[] = [];
  for (let i = 0; i <= B.daysAhead; i++) {
    const day = new Date(Date.UTC(y, m - 1, d + i));
    if (!B.days.includes(day.getUTCDay())) continue;
    const date = `${day.getUTCFullYear()}-${pad(day.getUTCMonth() + 1)}-${pad(day.getUTCDate())}`;
    for (let mins = B.startHour * 60; mins + B.slotMinutes <= B.endHour * 60; mins += B.slotMinutes) {
      const id = `${date}T${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
      // Skip slots that start in less than 1 hour
      if (localToDate(id).getTime() > now.getTime() + 60 * 60000) out.push(id);
    }
  }
  return out;
}

// Free slots, checked against the Google Calendar
export async function freeSlots(limit = 6): Promise<Slot[]> {
  const all = candidateSlots();
  if (all.length === 0) return [];
  const timeMin = localToDate(all[0]).toISOString();
  const timeMax = new Date(localToDate(all[all.length - 1]).getTime() + B.slotMinutes * 60000).toISOString();

  const fb = await google("/freeBusy", {
    timeMin,
    timeMax,
    items: [{ id: process.env.GOOGLE_CALENDAR_ID }],
  });
  const busy: { start: string; end: string }[] = fb.calendars?.[process.env.GOOGLE_CALENDAR_ID!]?.busy ?? [];

  return all
    .filter((id) => {
      const s = localToDate(id).getTime();
      const e = s + B.slotMinutes * 60000;
      return !busy.some((b) => new Date(b.start).getTime() < e && new Date(b.end).getTime() > s);
    })
    .slice(0, limit)
    .map((id) => ({ id, label: label(id) }));
}

export function isValidSlotId(id: string) {
  return candidateSlots().includes(id);
}

export function slotLabel(id: string) {
  return label(id);
}

// Create the calendar event for a booking
export async function createEvent(slotId: string, title: string, description: string) {
  const start = localToDate(slotId);
  const end = new Date(start.getTime() + B.slotMinutes * 60000);
  return google(`/calendars/${encodeURIComponent(process.env.GOOGLE_CALENDAR_ID!)}/events`, {
    summary: title,
    description,
    start: { dateTime: start.toISOString(), timeZone: B.timeZone },
    end: { dateTime: end.toISOString(), timeZone: B.timeZone },
  });
}
