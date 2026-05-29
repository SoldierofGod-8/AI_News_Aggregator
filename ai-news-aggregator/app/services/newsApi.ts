const BASE_URL = "https://newsapi.org/v2";

export type NewsArticle = {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
};

function getKey() {
  const key = process.env.EXPO_PUBLIC_NEWS_API_KEY;
  if (!key) throw new Error("Missing EXPO_PUBLIC_NEWS_API_KEY in .env");
  return key;
}

async function request<T>(
  path: string,
  params: Record<string, string | number | undefined>
): Promise<T> {
  const key = getKey();

  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).length > 0) qs.set(k, String(v));
  });
  qs.set("apiKey", key);

  const res = await fetch(`${BASE_URL}${path}?${qs.toString()}`);
  const json = await res.json();

  if (!res.ok) {
    throw new Error(json?.message ?? "NewsAPI request failed");
  }
  return json as T;
}

export async function fetchTopHeadlines(opts?: {
  country?: string;
  category?: string; // business, entertainment, general, health, science, sports, technology
  pageSize?: number;
  page?: number;
}) {
  const data = await request<{ articles: NewsArticle[] }>("/top-headlines", {
    country: opts?.country ?? "us",
    category: opts?.category,
    pageSize: opts?.pageSize ?? 10,
    page: opts?.page ?? 1,
  });

  return data.articles;
}

export async function searchEverything(opts: {
  q: string;
  pageSize?: number;
  page?: number;
  language?: string;
  sortBy?: "publishedAt" | "relevancy" | "popularity";
}) {
  const data = await request<{ articles: NewsArticle[] }>("/everything", {
    q: opts.q,
    pageSize: opts.pageSize ?? 10,
    page: opts.page ?? 1,
    language: opts.language ?? "en",
    sortBy: opts.sortBy ?? "publishedAt",
  });

  return data.articles;
}