// app/(tabs)/discover.tsx

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Share,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  useWindowDimensions,
} from "react-native";
import PagerView from "react-native-pager-view";
import Screen from "../components/Screen";
import ReelCard from "../components/ReelCard";
import NewsCard from "../components/NewsCard";
import SearchBar from "../components/SearchBar";
import TopicPill from "../components/TopicPill";

import type { NewsArticle } from "../services/newsApi";
import { fetchTopHeadlines, searchEverything } from "../services/newsApi";
import {
  getPersonalizationProfile,
  trackArticleOpen,
} from "../services/personalization";
import {
  listenToBookmarks,
  saveBookmark,
  removeBookmark,
} from "../services/bookmark";

type FeedArticle = NewsArticle & { _category?: string };

const FALLBACK_CATEGORIES = ["technology", "business", "sports", "health"];

function dedupeByUrl(items: FeedArticle[]) {
  const map = new Map(items.map((a) => [a.url, a]));
  return Array.from(map.values());
}

function hoursAgo(iso?: string) {
  if (!iso) return 999;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return 999;
  return (Date.now() - t) / (1000 * 60 * 60);
}

export default function Discover() {
  const pagerRef = useRef<PagerView>(null);
  const { height } = useWindowDimensions();

  const [tab, setTab] = useState<0 | 1>(0); // 0=ForYou, 1=Explore

  // -------------------------
  // Saved URLs set
  // -------------------------
  const [savedUrls, setSavedUrls] = useState<Set<string>>(new Set());

  useEffect(() => {
    const unsub = listenToBookmarks((items) => {
      setSavedUrls(new Set(items.map((x) => x.url)));
    });
    return unsub;
  }, []);

  // -------------------------
  // FOR YOU (Reels)
  // -------------------------
  const [forYou, setForYou] = useState<FeedArticle[]>([]);
  const [forYouLoading, setForYouLoading] = useState(false);
  const [forYouError, setForYouError] = useState<string | null>(null);

  const viewabilityConfig = useMemo(
    () => ({ itemVisiblePercentThreshold: 80 }),
    []
  );

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    const first = viewableItems?.[0]?.item as FeedArticle | undefined;
    if (!first) return;

    // Track open silently (improves personalization)
    trackArticleOpen({
      title: first.title ?? "",
      source: first.source?.name ?? "",
      category: first._category ?? "",
    }).catch(() => {});
  }).current;

  function scoreArticle(
    a: FeedArticle,
    topSources: { key: string; count: number }[]
  ) {
    const source = a.source?.name ?? "";
    const sourceBoost = topSources.find((s) => s.key === source)?.count ?? 0;
    const recency = Math.max(0, 48 - hoursAgo(a.publishedAt)); // boost last 48h
    return sourceBoost * 4 + recency;
  }

  async function loadForYou() {
    try {
      setForYouError(null);
      setForYouLoading(true);

      // If personalization fails for any reason, we fallback.
      let profile: {
        topCategories: { key: string; count: number }[];
        topSources: { key: string; count: number }[];
      } = { topCategories: [], topSources: [] };

      try {
        profile = await getPersonalizationProfile();
      } catch {
        profile = { topCategories: [], topSources: [] };
      }

      const preferredCats =
        profile.topCategories.length > 0
          ? profile.topCategories.map((c) => c.key).slice(0, 3)
          : FALLBACK_CATEGORIES.slice(0, 3);

      // Fetch headlines like Home page (so it always shows content)
      const bundles = await Promise.all(
        preferredCats.map(async (cat) => {
          const data = await fetchTopHeadlines({
            country: "us",
            category: cat,
            pageSize: 12,
            page: 1,
          });
          return data.map((a) => ({ ...a, _category: cat } as FeedArticle));
        })
      );

      const combined = dedupeByUrl(bundles.flat());
      combined.sort(
        (a, b) => scoreArticle(b, profile.topSources) - scoreArticle(a, profile.topSources)
      );

      setForYou(combined.slice(0, 30));
    } catch (e: any) {
      setForYouError(e?.message ?? "Failed to load For You feed");
    } finally {
      setForYouLoading(false);
    }
  }

  useEffect(() => {
    loadForYou();
  }, []);

  async function toggleSave(a: FeedArticle) {
    if (!a.url) return;

    try {
      const isSaved = savedUrls.has(a.url);
      if (isSaved) {
        await removeBookmark(a.url);
      } else {
        await saveBookmark({
          url: a.url,
          title: a.title ?? "Story",
          description: a.description ?? "",
          content: a.content ?? "",
          urlToImage: a.urlToImage ?? "",
          publishedAt: a.publishedAt ?? "",
          author: a.author ?? "",
          sourceName: a.source?.name ?? "Unknown",
        });
      }
    } catch (e: any) {
      Alert.alert("Save failed", e?.message ?? "Could not update bookmark");
    }
  }

  async function shareArticle(a: FeedArticle) {
    if (!a.url) return;
    await Share.share({
      message: `${a.title ?? "Story"}\n\n${a.url}`,
    });
  }

  const reelHeight = Math.max(560, height - 120);

  // -------------------------
  // EXPLORE
  // -------------------------
  const [exploreQuery, setExploreQuery] = useState("");
  const [exploreTopic, setExploreTopic] = useState<string>("AI");
  const [exploreItems, setExploreItems] = useState<NewsArticle[]>([]);
  const [exploreLoading, setExploreLoading] = useState(false);
  const [exploreError, setExploreError] = useState<string | null>(null);

  const TOPICS = useMemo(
    () => ["AI", "Startups", "Security", "Crypto", "Health", "Sports", "Business", "Technology"],
    []
  );

  async function loadExplore(q?: string) {
    try {
      setExploreError(null);
      setExploreLoading(true);
      const query = (q ?? exploreQuery).trim() || exploreTopic;

      const data = await searchEverything({
        q: query,
        pageSize: 20,
        page: 1,
        sortBy: "publishedAt",
        language: "en",
      });

      setExploreItems(data);
    } catch (e: any) {
      setExploreError(e?.message ?? "Failed to load Explore");
    } finally {
      setExploreLoading(false);
    }
  }

  useEffect(() => {
    loadExplore(exploreTopic);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exploreTopic]);

  return (
    <Screen>
      {/* Header + segmented control */}
      <View className="px-4 pt-4">
        <Text className="text-white text-3xl font-bold">Discover</Text>
        <Text className="text-[#94A3B8] mt-1">For you • Explore</Text>

        <View className="flex-row mt-4 bg-[#0E1628] border border-[#1B2A41] rounded-2xl p-1">
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setTab(0);
              pagerRef.current?.setPage(0);
            }}
            className={`flex-1 py-3 rounded-xl items-center ${
              tab === 0 ? "bg-[#7C3AED]/20" : ""
            }`}
          >
            <Text className={`font-semibold ${tab === 0 ? "text-white" : "text-[#94A3B8]"}`}>
              For You
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setTab(1);
              pagerRef.current?.setPage(1);
            }}
            className={`flex-1 py-3 rounded-xl items-center ${
              tab === 1 ? "bg-[#7C3AED]/20" : ""
            }`}
          >
            <Text className={`font-semibold ${tab === 1 ? "text-white" : "text-[#94A3B8]"}`}>
              Explore
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <PagerView
        ref={pagerRef}
        style={{ flex: 1 }}
        initialPage={0}
        onPageSelected={(e) => setTab(e.nativeEvent.position as 0 | 1)}
      >
        {/* Page 0: For You reels */}
        <View key="forYou" style={{ flex: 1 }}>
          {forYouLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator />
              <Text className="text-[#94A3B8] mt-2">Building your feed…</Text>
            </View>
          ) : forYouError ? (
            <View className="flex-1 items-center justify-center px-6">
              <Text className="text-red-300 text-center">{forYouError}</Text>
              <TouchableOpacity
                onPress={loadForYou}
                className="mt-4 bg-[#0E1628] border border-[#1B2A41] px-4 py-3 rounded-2xl"
              >
                <Text className="text-white font-semibold">Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={forYou}
              keyExtractor={(item) => item.url}
              renderItem={({ item }) => (
                <ReelCard
                  article={item}
                  height={reelHeight}
                  isSaved={savedUrls.has(item.url)}
                  onToggleSave={() => toggleSave(item)}
                  onShare={() => shareArticle(item)}
                />
              )}
              pagingEnabled
              decelerationRate="fast"
              showsVerticalScrollIndicator={false}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
            />
          )}
        </View>

        {/* Page 1: Explore */}
        <View key="explore" style={{ flex: 1 }}>
          <View className="mt-3">
            <SearchBar
              value={exploreQuery}
              onChangeText={setExploreQuery}
              onSubmit={() => loadExplore(exploreQuery)}
              onClear={() => {
                setExploreQuery("");
                loadExplore(exploreTopic);
              }}
            />

            <View className="flex-row px-4 mt-3">
              {TOPICS.slice(0, 4).map((t) => (
                <TopicPill
                  key={t}
                  title={t}
                  active={exploreTopic === t}
                  onPress={() => setExploreTopic(t)}
                />
              ))}
            </View>

            <View className="flex-row px-4 mt-2">
              {TOPICS.slice(4, 8).map((t) => (
                <TopicPill
                  key={t}
                  title={t}
                  active={exploreTopic === t}
                  onPress={() => setExploreTopic(t)}
                />
              ))}
            </View>

            <View className="px-4 mt-4 flex-row items-center justify-between">
              <Text className="text-white text-xl font-bold">
                Explore: {exploreTopic}
              </Text>
              <TouchableOpacity onPress={() => loadExplore(exploreTopic)} activeOpacity={0.85}>
                <Text className="text-[#7C3AED] font-semibold">Refresh</Text>
              </TouchableOpacity>
            </View>

            {exploreLoading ? (
              <View className="mt-6 items-center">
                <ActivityIndicator />
                <Text className="text-[#94A3B8] mt-2">Loading…</Text>
              </View>
            ) : exploreError ? (
              <Text className="text-red-300 px-4 mt-4">{exploreError}</Text>
            ) : (
              <FlatList
                data={exploreItems}
                keyExtractor={(item) => item.url}
                renderItem={({ item }) => <NewsCard news={item as any} />}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </View>
      </PagerView>
    </Screen>
  );
}