// app/(tabs)/index.tsx

import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import Screen from "../components/Screen";
import Header from "../components/Header";
import SearchBar from "../components/SearchBar";
import TopicPill from "../components/TopicPill";
import NewsCard from "../components/NewsCard";

import {
  fetchTopHeadlines,
  searchEverything,
  type NewsArticle,
} from "../services/newsApi";

type Filter =
  | { label: string; type: "category"; value: string }
  | { label: string; type: "query"; value: string };

const FILTERS: Filter[] = [
  // Official NewsAPI categories (top-headlines)
  { label: "Tech", type: "category", value: "technology" },
  { label: "Business", type: "category", value: "business" },
  { label: "Sports", type: "category", value: "sports" },
  { label: "Health", type: "category", value: "health" },
  { label: "Science", type: "category", value: "science" },
  { label: "Entertainment", type: "category", value: "entertainment" },
  { label: "General", type: "category", value: "general" },

  // Extra “types” implemented via searchEverything
  { label: "Politics", type: "query", value: "politics" },
  { label: "Economy", type: "query", value: "economy" },
  { label: "Finance", type: "query", value: "finance" },
];

export default function Home() {
  const [activeFilter, setActiveFilter] = useState<Filter>(FILTERS[0]);

  const [query, setQuery] = useState("");
  const isSearching = useMemo(() => query.trim().length > 0, [query]);

  const [page, setPage] = useState(1);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchPage(targetPage: number, mode: "replace" | "append") {
    const pageSize = 15;

    const data = isSearching
      ? await searchEverything({
          q: query.trim(),
          page: targetPage,
          pageSize,
          sortBy: "publishedAt",
          language: "en",
        })
      : activeFilter.type === "category"
      ? await fetchTopHeadlines({
          country: "us",
          category: activeFilter.value,
          page: targetPage,
          pageSize,
        })
      : await searchEverything({
          q: activeFilter.value, // politics/economy/finance etc.
          page: targetPage,
          pageSize,
          sortBy: "publishedAt",
          language: "en",
        });

    if (mode === "replace") {
      setArticles(data);
    } else {
      // append & dedupe by url
      setArticles((prev) => {
        const map = new Map([...prev, ...data].map((a) => [a.url, a]));
        return Array.from(map.values());
      });
    }
  }

  async function loadFirstPage() {
    try {
      setError(null);
      setLoading(true);
      setPage(1);
      await fetchPage(1, "replace");
    } catch (e: any) {
      setError(e?.message ?? "Failed to load news");
    } finally {
      setLoading(false);
    }
  }

  async function loadNextPage() {
    if (loading || loadingMore || refreshing) return;

    try {
      setLoadingMore(true);
      const next = page + 1;
      await fetchPage(next, "append");
      setPage(next);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load more");
    } finally {
      setLoadingMore(false);
    }
  }

  async function onRefresh() {
    try {
      setRefreshing(true);
      await loadFirstPage();
    } finally {
      setRefreshing(false);
    }
  }

  // Reload when filter changes (only if not searching)
  useEffect(() => {
    if (!isSearching) loadFirstPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter]);

  // Initial load
  useEffect(() => {
    loadFirstPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const headerTitle = isSearching
    ? `Search: "${query.trim()}"`
    : activeFilter.label;

  return (
    <Screen>
      <FlatList
        data={articles}
        keyExtractor={(item) => item.url}
        renderItem={({ item }) => (
          <View className="px-4">
            <NewsCard news={item as any} />
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
        onEndReached={loadNextPage}
        onEndReachedThreshold={0.6}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#94A3B8"
          />
        }
        ListHeaderComponent={
          <View>
            <Header />

            <SearchBar
              value={query}
              onChangeText={setQuery}
              onSubmit={loadFirstPage}
              onClear={() => {
                setQuery("");
                // return to filter mode
                setTimeout(() => loadFirstPage(), 0);
              }}
            />

            {/* Filters */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="px-4 mt-4"
            >
              {FILTERS.map((f) => (
                <TopicPill
                  key={`${f.type}:${f.value}`}
                  title={f.label}
                  active={!isSearching && f.label === activeFilter.label}
                  onPress={() => {
                    setQuery(""); // stop search mode
                    setActiveFilter(f);
                  }}
                />
              ))}
            </ScrollView>

            {/* Section title */}
            <View className="px-4 mt-6 flex-row items-center justify-between">
              <Text className="text-white text-2xl font-bold">{headerTitle}</Text>
              <TouchableOpacity onPress={loadFirstPage} activeOpacity={0.85}>
                <Text className="text-[#7C3AED] font-semibold">Refresh</Text>
              </TouchableOpacity>
            </View>

            {/* States */}
            {loading && (
              <View className="mt-6 items-center">
                <ActivityIndicator />
                <Text className="text-[#94A3B8] mt-2">Loading…</Text>
              </View>
            )}

            {!!error && (
              <Text className="text-red-300 px-4 mt-4">{error}</Text>
            )}

            {!loading && !error && articles.length === 0 && (
              <Text className="text-[#94A3B8] px-4 mt-4">
                No stories found. Try another filter or search term.
              </Text>
            )}
          </View>
        }
        ListFooterComponent={
          loadingMore ? (
            <View className="mt-6 items-center">
              <ActivityIndicator />
              <Text className="text-[#94A3B8] mt-2">Loading more…</Text>
            </View>
          ) : null
        }
      />
    </Screen>
  );
}