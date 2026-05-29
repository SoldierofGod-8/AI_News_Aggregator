// services/aiSummaryCache.ts

import { auth, db } from "../../lib/firebase";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import type { AiSummaryResult } from "./aiSummaries";

function requireUser() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return user;
}

function docIdFromUrl(url: string) {
  return encodeURIComponent(url);
}

export async function getCachedAiSummary(url: string): Promise<AiSummaryResult | null> {
  const user = requireUser();
  if (!url) return null;

  const ref = doc(db, "users", user.uid, "aiSummaries", docIdFromUrl(url));
  const snap = await getDoc(ref);

  if (!snap.exists()) return null;

  const data = snap.data() as any;

  // shape validation (light)
  if (!data?.summary) return null;

  return {
    summary: String(data.summary),
    sentiment:
      data.sentiment === "positive" || data.sentiment === "negative"
        ? data.sentiment
        : "neutral",
    keyPoints: Array.isArray(data.keyPoints)
      ? data.keyPoints.map((x: any) => String(x)).filter(Boolean)
      : [],
  };
}

export async function saveCachedAiSummary(input: {
  url: string;
  title?: string;
  source?: string;
  ai: AiSummaryResult;
  provider?: string; // e.g. "groq"
  model?: string;    // optional
}) {
  const user = requireUser();
  if (!input.url) throw new Error("Missing url");

  const ref = doc(db, "users", user.uid, "aiSummaries", docIdFromUrl(input.url));

  await setDoc(
    ref,
    {
      url: input.url,
      title: input.title ?? "",
      source: input.source ?? "",
      summary: input.ai.summary,
      sentiment: input.ai.sentiment,
      keyPoints: input.ai.keyPoints ?? [],
      provider: input.provider ?? "unknown",
      model: input.model ?? "",
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
}