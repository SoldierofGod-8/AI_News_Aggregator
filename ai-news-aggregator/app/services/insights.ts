// services/insights.ts

import { auth, db } from "../../lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";

export type InsightSentiment = "positive" | "neutral" | "negative";

export type InsightState = {
  totalBookmarks: number;
  totalSummaries: number;

  sentiment: {
    positive: number;
    neutral: number;
    negative: number;
  };

  topSources: { name: string; count: number }[];

  recentSummaries: {
    id: string;
    title: string;
    source: string;
    sentiment: InsightSentiment;
    updatedAtText: string;
  }[];
};

function emptyState(): InsightState {
  return {
    totalBookmarks: 0,
    totalSummaries: 0,
    sentiment: { positive: 0, neutral: 0, negative: 0 },
    topSources: [],
    recentSummaries: [],
  };
}

function fmtDate(d: any) {
  // Firestore Timestamp -> Date
  const date =
    d?.toDate?.() instanceof Date ? d.toDate() : d instanceof Date ? d : null;
  if (!date) return "";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function listenToInsights(cb: (state: InsightState) => void) {
  const user = auth.currentUser;
  if (!user) {
    cb(emptyState());
    return () => {};
  }

  let bookmarks: any[] = [];
  let summaries: any[] = [];

  function compute() {
    const state = emptyState();

    state.totalBookmarks = bookmarks.length;
    state.totalSummaries = summaries.length;

    // sentiment counts
    for (const s of summaries) {
      const sent = String(s.sentiment ?? "neutral").toLowerCase();
      if (sent === "positive") state.sentiment.positive += 1;
      else if (sent === "negative") state.sentiment.negative += 1;
      else state.sentiment.neutral += 1;
    }

    // top sources (from bookmarks)
    const sourceCount = new Map<string, number>();
    for (const b of bookmarks) {
      const name = String(b.sourceName ?? b.source ?? "Unknown").trim();
      sourceCount.set(name, (sourceCount.get(name) ?? 0) + 1);
    }
    state.topSources = Array.from(sourceCount.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // recent summaries (sorted locally by updatedAt)
    const recent = [...summaries]
      .sort((a, b) => {
        const ad = a.updatedAt?.toDate?.()?.getTime?.() ?? 0;
        const bd = b.updatedAt?.toDate?.()?.getTime?.() ?? 0;
        return bd - ad;
      })
      .slice(0, 6)
      .map((s) => ({
        id: String(s.id ?? ""),
        title: String(s.title ?? "Untitled"),
        source: String(s.source ?? "Unknown"),
        sentiment: (String(s.sentiment ?? "neutral").toLowerCase() as any) as
          | "positive"
          | "neutral"
          | "negative",
        updatedAtText: fmtDate(s.updatedAt),
      }));

    state.recentSummaries = recent;

    cb(state);
  }

  const bookmarksRef = collection(db, "users", user.uid, "bookmarks");
  const summariesRef = collection(db, "users", user.uid, "aiSummaries");

  const unsubBookmarks = onSnapshot(bookmarksRef, (snap) => {
    bookmarks = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    compute();
  });

  const unsubSummaries = onSnapshot(summariesRef, (snap) => {
    summaries = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    compute();
  });

  return () => {
    unsubBookmarks();
    unsubSummaries();
  };
}