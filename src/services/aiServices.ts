// src/services/aiServices.ts  (replaces your current file)
import { FunctionsHttpError } from "@supabase/supabase-js";
import { AITask } from "@/types/aiTask";
import { AIAction } from "@/types/chatTypes";
import { ensureSignedIn, supabase } from "@/lib/supabase";

export type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function askGemini(
  conversationHistory: ConversationMessage[] = [],
  message: string,
  tasks: AITask[],
  today: string,
): Promise<AIAction> {
  // Make sure this phone has its hidden pass before calling the server.
  await ensureSignedIn();

  // The app now sends only the raw ingredients.
  // The server builds the big prompt and talks to Gemini.
  const { data, error } = await supabase.functions.invoke("ask-gemini", {
    body: { message, conversationHistory, tasks, today },
  });

  if (error) {
    if (error instanceof FunctionsHttpError && error.context.status === 429) {
      throw new Error(
        "You've reached the hourly AI limit. Please try again later.",
      );
    }
    throw new Error("The AI service is unavailable right now. Please try again.");
  }

  const text: string | undefined = data?.text;

  if (!text) {
    throw new Error("The AI returned an empty response.");
  }

  // ---- Everything below is your existing checking code, unchanged ----

  let action: AIAction;

  try {
    action = JSON.parse(text) as AIAction;
  } catch {
    throw new Error("The AI returned invalid JSON. Please try again.");
  }

  if (
    !action ||
    !["answer", "clarify", "create_task", "reschedule_task"].includes(
      action.type,
    )
  ) {
    throw new Error("The AI returned an unsupported action.");
  }

  if (typeof action.message !== "string") {
    throw new Error("The AI returned an invalid message.");
  }

  return action;
}