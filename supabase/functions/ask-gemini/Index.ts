// supabase/functions/ask-gemini/index.ts
//
// The "waiter" between your app and Gemini.
//  - The Gemini key lives here as a secret (GEMINI_API_KEY), never in the app.
//  - Supabase checks the caller's token before this code runs (verify_jwt is on by default).
//  - Each user is limited to 30 AI requests per hour (see sql/ai_usage.sql).
//  - The big prompt is built here, so it stays private.
import {
  prompt,
  type AITask,
  type ConversationMessage
} from "./temp.ts";


const MODEL = "gemini-3.5-flash-lite";

// Limits so nobody can send huge requests through your function.
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY_MESSAGES = 10;
const MAX_TASKS = 100;
const MAX_FIELD_CHARS = 200;

// CORS is only needed if you run the app on web (expo start --web).
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const clip = (value: unknown, max = MAX_FIELD_CHARS) =>
  typeof value === "string" ? value.slice(0, max) : "";

// Keep only the fields we expect, so the client can't smuggle extra data into the prompt.
function cleanTasks(input: unknown): AITask[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, MAX_TASKS).map((t: any) => ({
    id: Number.isInteger(t?.id) ? t.id : 0,
    title: clip(t?.title),
    time: clip(t?.time, 5),
    endTime: clip(t?.endTime, 5),
    date: clip(t?.date, 10),
    category: clip(t?.category),
    completed: t?.completed === 1 ? 1 : 0,
    isImportant: t?.isImportant === 1 ? 1 : 0,
  }));
}

function cleanHistory(input: unknown): ConversationMessage[] {
  if (!Array.isArray(input)) return [];
  return input.slice(-MAX_HISTORY_MESSAGES).map((m: any) => ({
    role: m?.role === "assistant" ? "assistant" : "user",
    content: clip(m?.content, MAX_MESSAGE_CHARS),
  }));
} 

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  // 1. Read and validate what the app sent.
  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const message = body?.message;
  const today = body?.today;

  if (typeof message !== "string" || !message.trim() || message.length > MAX_MESSAGE_CHARS) {
    return json({ error: "Invalid message" }, 400);
  }
  if (typeof today !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(today)) {
    return json({ error: "Invalid date" }, 400);
  }

  // 2. Rate limit: ask the database "is this user still under 30 requests this hour?"
  //    We forward the caller's own token, so the database knows who is asking.
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const authorization = req.headers.get("Authorization");
  const apikey = req.headers.get("apikey");

  if (!supabaseUrl || !authorization || !apikey) {
    return json({ error: "Unauthorized" }, 401);
  }

  const limitRes = await fetch(`${supabaseUrl}/rest/v1/rpc/consume_ai_request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey,
      Authorization: authorization,
    },
    body: "{}",
  });

  if (!limitRes.ok) {
    console.error("Rate limit check failed:", limitRes.status, await limitRes.text());
    return json({ error: "Could not check usage limit" }, 500);
  }

  const allowed = await limitRes.json();
  if (allowed !== true) {
    return json({ error: "Hourly AI limit reached" }, 429);
  }

  // 3. Call Gemini with the secret key.
  const geminiKey = Deno.env.get("GEMINI_API_KEY");
  if (!geminiKey) {
    console.error("GEMINI_API_KEY secret is missing");
    return json({ error: "Server is not configured" }, 500);
  }

  const geminiRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: prompt({
                  message: message.trim(),
                  conversationHistory: cleanHistory(body?.conversationHistory),
                  tasks: cleanTasks(body?.tasks),
                  today,
                }),
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(25_000),
    },
  ).catch((err) => {
    console.error("Gemini request failed:", err);
    return null;
  });

  if (!geminiRes || !geminiRes.ok) {
    // Log details on the server only. Don't send Google's raw error to the app.
    if (geminiRes) console.error("Gemini error:", geminiRes.status, await geminiRes.text());
    return json({ error: "AI service error" }, 502);
  }

  const data = await geminiRes.json();
  const text: string = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part: { text?: string }) => part.text ?? "")
    .join("");

  if (!text) {
    return json({ error: "Empty AI response" }, 502);
  }

  return json({ text });
});