import { json } from "./http.ts";

export async function limiter(req: Request): Promise<Response | null> {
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
      
      return null;
}