import {
  prompt,
  type AITask,
  type ConversationMessage
} from "./prompt.ts";
import {corsHeaders, json, clip} from "../shared_function/http.ts";
import { limiter } from "../shared_function/limmiter.ts";
import { callGemini } from "../shared_function/gemini.ts";

const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY_MESSAGES = 10;
const MAX_TASKS = 100;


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

  const limitResult = await limiter(req);

  if (limitResult) {
    return limitResult;
  }

  const text = await callGemini(prompt({
    message: message.trim(),
    conversationHistory: cleanHistory(body?.conversationHistory),
    tasks: cleanTasks(body?.tasks),
    today,
  }));

  if (!text) {
    return json({ error: "Empty AI response" }, 502);
  }

  return json({ text });
});