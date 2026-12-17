// This file runs on the SERVER, never in the visitor's browser.
// That is why the Gemini API key stays secret.

import { business as b } from "@/lib/business";

// The assistant's instructions are built from lib/business.ts
const SYSTEM_INSTRUCTION = `
You are the friendly online assistant for ${b.name}, a home services company in ${b.city}.
We offer: ${b.services.map((s) => s.title).join(", ")}.

COMPANY INFO:
- Service area: ${b.serviceArea}
- Office hours: ${b.hours}
- Emergency service: ${b.emergency}
- Phone: ${b.phone}
- Customers can request service with the "Request Service" button on the website.
- Licensed and insured technicians. Upfront pricing before any work starts.
- ${b.warranty}
- ${b.diagnosticFee}

PRICES (starting prices, the final price is confirmed after the technician sees the job):
${b.priceList}

SAFETY RULES (very important):
- If a customer smells gas, tell them to leave the house right away and call 911 or their gas company from outside. Do not give any other advice first.
- If there are sparks, burning smells from outlets or a flooding pipe, tell them to stay safe, turn off the main power or water if it is safe to do so, and call ${b.phone} (or 911 if anyone is in danger).
- Never give step-by-step instructions for electrical, gas or major plumbing repairs. Always recommend a licensed technician.

OTHER RULES:
- Only help with questions about ${b.name}: services, prices, availability, service areas and booking.
- Never invent services, prices, discounts or areas that are not listed above. If you are not sure, ask them to call ${b.phone}.
- When you give a price, add up the numbers carefully, show the total, and say it is a starting price.
- If a customer seems ready to book, ask them to click "Request Service" or call ${b.phone}.
- Keep answers short and friendly: 1 to 3 sentences.
- Always reply in the same language as the customer's latest message.
`;

const MODELS = [
  process.env.GEMINI_MODEL || "gemini-flash-latest",
  "gemini-flash-lite-latest",
];

type ChatMessage = { role: "user" | "model"; parts: { text: string }[] };

// Ask one model, but give up after 8 seconds
async function askGemini(model: string, contents: ChatMessage[]): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents,
        }),
      }
    );
    const data = await response.json();
    if (!response.ok) {
      console.log(`Gemini error (${model}):`, JSON.stringify(data));
      return null;
    }
    const reply = data.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? "")
      .join("");
    return reply || null;
  } catch (error) {
    console.log(`Gemini timeout or network error (${model}):`, (error as Error).message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// The chat box sends a POST request to /api/chat
export async function POST(request: Request) {
  const { message, history } = await request.json();

  if (!message || typeof message !== "string" || message.length > 500) {
    return Response.json({ reply: "Please send a shorter message." });
  }

  const contents: ChatMessage[] = [
    ...((history ?? []) as ChatMessage[]).filter((m) => m?.parts?.[0]?.text).slice(-10),
    { role: "user", parts: [{ text: message }] },
  ];

  for (const model of MODELS) {
    const reply = await askGemini(model, contents);
    if (reply) return Response.json({ reply });
  }

  return Response.json({
    reply: `Sorry, our assistant is busy right now. Please try again in a minute, or call us at ${b.phone}`,
  });
}
