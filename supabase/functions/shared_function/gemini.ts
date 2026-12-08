const MODEL = "gemini-3.5-flash-lite";

export async function callGemini(promptText: string): Promise<string | null> {
    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiKey) {
        console.error("GEMINI_API_KEY secret is missing");
        return null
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
                    text: promptText,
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

        if (geminiRes) console.error("Gemini error:", geminiRes.status, await geminiRes.text());
        return null
    }

    const data = await geminiRes.json();
    const text: string = (data.candidates?.[0]?.content?.parts ?? [])
        .map((part: { text?: string }) => part.text ?? "")
        .join("");
        return text || null;
}