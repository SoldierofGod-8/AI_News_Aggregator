// services/aiSummary.ts

export type AiSummaryResult = {
  summary: string;
  sentiment: "positive" | "neutral" | "negative";
  keyPoints: string[];
};

function getGroqKey() {
  const key = process.env.EXPO_PUBLIC_GROQ_API_KEY;
  if (!key) throw new Error("Missing EXPO_PUBLIC_GROQ_API_KEY in .env");
  return key;
}

function getGroqModel() {
  return process.env.EXPO_PUBLIC_GROQ_MODEL ?? "llama-3.1-8b-instant";
}

function buildArticleText(input: {
  title?: string;
  description?: string;
  content?: string;
  source?: string;
}) {
  const text = [
    input.title ? `TITLE: ${input.title}` : "",
    input.source ? `SOURCE: ${input.source}` : "",
    input.description ? `DESCRIPTION: ${input.description}` : "",
    input.content ? `CONTENT: ${input.content}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")
    .trim();

  // keep within safe prompt size
  const MAX_CHARS = 3500;
  return text.length > MAX_CHARS ? text.slice(0, MAX_CHARS) : text;
}

function stripCodeFences(s: string) {
  // some models wrap json in ```json ... ```
  return s.replace(/```json\s*/gi, "```").replace(/```/g, "").trim();
}

export async function generateAiSummary(input: {
  title?: string;
  description?: string;
  content?: string;
  source?: string;
}): Promise<AiSummaryResult> {
  const apiKey = getGroqKey();
  const model = getGroqModel();

  const text = buildArticleText(input);
  if (!text || text.length < 80) {
    throw new Error("Not enough article text to summarize.");
  }

  const prompt = `
Return ONLY valid JSON in this exact shape:
{
  "summary": "3-5 sentences max",
  "sentiment": "positive|neutral|negative",
  "keyPoints": ["point 1", "point 2", "point 3"]
}

Rules:
- summary must be concise for a mobile news app
- keyPoints must be short bullet-like points
- sentiment must be exactly: positive, neutral, or negative

Article:
${text}
`.trim();

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      messages: [
        { role: "system", content: "You output only JSON. No markdown, no extra text." },
        { role: "user", content: prompt },
      ],
    }),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const msg =
      (json as any)?.error?.message ||
      (json as any)?.message ||
      `Groq request failed (${res.status})`;
    throw new Error(msg);
  }

  const raw = (json as any)?.choices?.[0]?.message?.content;
  if (!raw) throw new Error("Empty AI response");

  const cleaned = stripCodeFences(String(raw));

  try {
    const parsed = JSON.parse(cleaned);

    const summary = String(parsed.summary ?? "").trim();
    const sentimentRaw = String(parsed.sentiment ?? "neutral").trim().toLowerCase();
    const keyPoints = Array.isArray(parsed.keyPoints)
      ? parsed.keyPoints.map((x: any) => String(x).trim()).filter(Boolean)
      : [];

    if (!summary) throw new Error("Invalid summary");

    const sentiment: AiSummaryResult["sentiment"] =
      sentimentRaw === "positive" || sentimentRaw === "negative"
        ? sentimentRaw
        : "neutral";

    return {
      summary,
      sentiment,
      keyPoints: keyPoints.slice(0, 5),
    };
  } catch {
    // fallback if JSON parsing fails
    return {
      summary: cleaned.trim(),
      sentiment: "neutral",
      keyPoints: [],
    };
  }
}