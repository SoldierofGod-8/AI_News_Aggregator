// services/personalization.ts

import { auth, db } from "../../lib/firebase";
import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

export type PreferenceItem = { key: string; count: number };

export type PersonalizationProfile = {
  topCategories: PreferenceItem[];
  topSources: PreferenceItem[];
  topKeywords: PreferenceItem[];
};

function requireUser() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return user;
}

function cleanWord(w: string) {
  return w
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

function extractKeywords(title?: string) {
  if (!title) return [];
  const stop = new Set([
    "the","a","an","and","or","but","to","of","in","on","for","with","as","at",
    "is","are","was","were","be","been","being","from","by","about","this","that",
    "it","its","you","your","we","our","they","their","new","after","over"
  ]);

  const words = title
    .split(/\s+/)
    .map(cleanWord)
    .filter((w) => w.length >= 4 && !stop.has(w));

  return Array.from(new Set(words)).slice(0, 4);
}

/**
 * Stores signals in valid collections:
 * users/{uid}/signals_categories/{key}
 * users/{uid}/signals_sources/{key}
 * users/{uid}/signals_keywords/{key}
 */
async function bumpSignal(
  collectionName: "signals_categories" | "signals_sources" | "signals_keywords",
  key: string,
  displayKey?: string
) {
  const user = requireUser();
  const ref = doc(db, "users", user.uid, collectionName, key);

  await setDoc(
    ref,
    {
      key: displayKey ?? key,
      count: increment(1),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function trackArticleOpen(input: {
  title?: string;
  source?: string;
  category?: string;
}) {
  const title = input.title ?? "";
  const source = (input.source ?? "Unknown").trim();
  const category = (input.category ?? "").trim().toLowerCase();

  // category
  if (category) {
    await bumpSignal("signals_categories", category, category);
  }

  // source (encode for safe doc id)
  if (source) {
    const id = encodeURIComponent(source);
    await bumpSignal("signals_sources", id, source);
  }

  // keywords
  const keywords = extractKeywords(title);
  for (const k of keywords) {
    await bumpSignal("signals_keywords", k, k);
  }
}

export async function trackArticleSave(input: {
  title?: string;
  source?: string;
  category?: string;
}) {
  // For simplicity we treat save as stronger signal by incrementing twice.
  await trackArticleOpen(input);
  await trackArticleOpen(input);
}

async function getTop(
  collectionName: "signals_categories" | "signals_sources" | "signals_keywords",
  n = 5
): Promise<PreferenceItem[]> {
  const user = requireUser();
  const ref = collection(db, "users", user.uid, collectionName);

  const q = query(ref, orderBy("count", "desc"), limit(n));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data: any = d.data();
    return {
      key: String(data.key ?? d.id),
      count: Number(data.count ?? 0),
    };
  });
}

export async function getPersonalizationProfile(): Promise<PersonalizationProfile> {
  const [topCategories, topSources, topKeywords] = await Promise.all([
    getTop("signals_categories", 5),
    getTop("signals_sources", 5),
    getTop("signals_keywords", 8),
  ]);

  return { topCategories, topSources, topKeywords };
}