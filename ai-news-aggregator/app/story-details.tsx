// app/story-details.tsx

import Screen from "./components/Screen";
import { useLocalSearchParams, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";

import {
  listenToBookmarks,
  saveBookmark,
  removeBookmark,
} from "./services/bookmark";

import { generateAiSummary, type AiSummaryResult } from "./services/aiSummaries";
import { getCachedAiSummary, saveCachedAiSummary } from "./services/aiSummaryCache";
import { trackArticleOpen, trackArticleSave } from "./services/personalization";

function cleanContent(text?: string) {
  if (!text) return "";
  return text.replace(/\s*\[\+\d+\schars\]\s*$/, "").trim();
}

function formatDate(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function sentimentBadgeClasses(s: AiSummaryResult["sentiment"]) {
  if (s === "positive") return "bg-emerald-500/20 border-emerald-400/40";
  if (s === "negative") return "bg-red-500/20 border-red-emerald-400/40";
  return "bg-white/15 border-white/20";
}

export default function StoryDetails() {
  const {
    title,
    image,
    url,
    description,
    content,
    publishedAt,
    source,
    author,
    category,
  } = useLocalSearchParams<{
    title?: string;
    image?: string;
    url?: string;
    description?: string;
    content?: string;
    publishedAt?: string;
    source?: string;
    author?: string;
    category?: string;
  }>();

  const hero =
    image && image.length > 0 ? image : "https://picsum.photos/900/700?blur=2";

  const safeUrl = url ?? "";
  const previewText = cleanContent(content) || (description ?? "");

  // ✅ Track OPEN once
  useEffect(() => {
    if (!safeUrl) return;
    trackArticleOpen({
      title: title ?? "",
      source: source ?? "",
      category: category ?? "",
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeUrl]);

  // Bookmarks
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const unsub = listenToBookmarks((items) => {
      setIsSaved(items.some((b) => b.url === safeUrl));
    });
    return unsub;
  }, [safeUrl]);

  const bookmarkPayload = useMemo(() => {
    return {
      url: safeUrl,
      title: title ?? "Story",
      description: description ?? "",
      content: content ?? "",
      urlToImage: hero,
      publishedAt: publishedAt ?? "",
      author: author ?? "",
      sourceName: source ?? "Unknown",
    };
  }, [safeUrl, title, description, content, hero, publishedAt, author, source]);

  async function shareStory() {
    try {
      if (!safeUrl) {
        Alert.alert("Cannot share", "This article has no link to share.");
        return;
      }
      await Share.share({
        message: `${title ?? "Story"}\n\n${source ? `Source: ${source}\n\n` : ""}${safeUrl}`,
      });
    } catch {
      Alert.alert("Share failed", "Please try again.");
    }
  }

  async function toggleBookmark() {
    try {
      if (!safeUrl) {
        Alert.alert("Unavailable", "This article has no URL to save.");
        return;
      }

      if (isSaved) {
        await removeBookmark(safeUrl);
      } else {
        await saveBookmark(bookmarkPayload);

        // ✅ Track SAVE
        trackArticleSave({
          title: title ?? "",
          source: source ?? "",
          category: category ?? "",
        }).catch(() => {});
      }
    } catch (e: any) {
      Alert.alert("Bookmark error", e?.message ?? "Failed to update bookmark.");
    }
  }

  // AI Summary (cached)
  const [ai, setAi] = useState<AiSummaryResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiCached, setAiCached] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadCache() {
      if (!safeUrl) return;
      try {
        const cached = await getCachedAiSummary(safeUrl);
        if (mounted && cached) {
          setAi(cached);
          setAiCached(true);
        }
      } catch {}
    }

    loadCache();
    return () => {
      mounted = false;
    };
  }, [safeUrl]);

  async function handleGenerateSummary() {
    try {
      if (!safeUrl) {
        Alert.alert("Unavailable", "This article has no URL.");
        return;
      }

      setAiError(null);
      setAiLoading(true);

      const result = await generateAiSummary({
        title: title ?? "",
        description: description ?? "",
        content: cleanContent(content) ?? "",
        source: source ?? "",
      });

      setAi(result);
      setAiCached(false);

      await saveCachedAiSummary({
        url: safeUrl,
        title: title ?? "",
        source: source ?? "",
        ai: result,
        provider: "groq",
        model: process.env.EXPO_PUBLIC_GROQ_MODEL ?? "",
      });
    } catch (e: any) {
      setAiError(e?.message ?? "Failed to generate summary");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <Screen>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 30 }}>
        {/* HERO */}
        <View className="px-4 pt-3">
          <View className="rounded-3xl overflow-hidden border border-[#1B2A41] bg-[#0E1628]">
            <View className="relative">
              <Image source={{ uri: hero }} className="w-full h-72" />
              <LinearGradient
                colors={["transparent", "rgba(6,11,24,0.95)"]}
                style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 140 }}
              />

              <View className="absolute top-4 left-4 right-4 flex-row items-center justify-between">
                <TouchableOpacity
                  onPress={() => router.back()}
                  activeOpacity={0.85}
                  className="h-11 w-11 rounded-2xl bg-black/40 border border-white/10 items-center justify-center"
                >
                  <Ionicons name="chevron-back" size={20} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={shareStory}
                  activeOpacity={0.85}
                  className="h-11 w-11 rounded-2xl bg-black/40 border border-white/10 items-center justify-center"
                >
                  <Ionicons name="share-social-outline" size={18} color="#fff" />
                </TouchableOpacity>
              </View>

              <View className="absolute bottom-4 left-4 right-4">
                {!!source && (
                  <Text className="text-[#7C3AED] text-xs font-semibold mb-1">
                    {source.toUpperCase()}
                  </Text>
                )}
                <Text className="text-white text-xl font-bold" numberOfLines={3}>
                  {title ?? "Story"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* META */}
        <View className="px-4 mt-4">
          <Text className="text-[#94A3B8]">
            {author ? `By ${author} • ` : ""}
            {formatDate(publishedAt)}
          </Text>
        </View>

        {/* ACTION ROW */}
        <View className="px-4 mt-4 flex-row items-center">
          <TouchableOpacity
            onPress={() => {
              if (!safeUrl) {
                Alert.alert("Unavailable", "This article has no readable link.");
                return;
              }
              router.push({
                pathname: "/article-reader",
                params: { url: safeUrl, title: title ?? "Article" },
              });
            }}
            activeOpacity={0.85}
            className="flex-1 bg-[#0E1628] border border-[#1B2A41] rounded-2xl py-4 flex-row items-center justify-center"
          >
            <Ionicons name="reader-outline" size={18} color="#94A3B8" />
            <Text className="text-white font-semibold ml-2">Read Full Story</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={toggleBookmark}
            activeOpacity={0.85}
            className={`ml-3 h-14 w-14 rounded-2xl border items-center justify-center ${
              isSaved ? "bg-[#7C3AED]/20 border-[#7C3AED]" : "bg-[#0E1628] border-[#1B2A41]"
            }`}
          >
            <Ionicons
              name={isSaved ? "bookmark" : "bookmark-outline"}
              size={20}
              color={isSaved ? "#7C3AED" : "#94A3B8"}
            />
          </TouchableOpacity>
        </View>

        {/* AI SUMMARY */}
        <View className="px-4 mt-5">
          <View className="bg-[#7C3AED] rounded-3xl p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-white text-lg font-bold">AI Summary</Text>

              <View className="flex-row items-center">
                {aiCached && (
                  <View className="px-3 py-1 rounded-full bg-black/25 border border-white/20 mr-2">
                    <Text className="text-white text-xs font-semibold">CACHED</Text>
                  </View>
                )}
                {ai?.sentiment ? (
                  <View className={`px-3 py-1 rounded-full border ${sentimentBadgeClasses(ai.sentiment)}`}>
                    <Text className="text-white text-xs font-semibold">
                      {ai.sentiment.toUpperCase()}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {!ai && (
              <Text className="text-white/90 mt-2 leading-6">
                Generate a summary + sentiment + key points.
              </Text>
            )}

            {aiError && <Text className="text-red-200 mt-3">{aiError}</Text>}

            {ai && (
              <View className="mt-3">
                <Text className="text-white/95 leading-6">{ai.summary}</Text>
                {ai.keyPoints.length > 0 && (
                  <View className="mt-3">
                    {ai.keyPoints.map((p, idx) => (
                      <Text key={idx} className="text-white/90 leading-6">
                        • {p}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            )}

            <TouchableOpacity
              onPress={handleGenerateSummary}
              activeOpacity={0.85}
              disabled={aiLoading}
              className="mt-4 bg-black/25 border border-white/20 rounded-2xl py-3 items-center justify-center"
            >
              {aiLoading ? (
                <View className="flex-row items-center">
                  <ActivityIndicator color="#fff" />
                  <Text className="text-white font-semibold ml-3">Generating…</Text>
                </View>
              ) : (
                <Text className="text-white font-semibold">
                  {ai ? "Regenerate Summary" : "Generate Summary"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* PREVIEW */}
        <View className="px-4 mt-6">
          <Text className="text-white text-lg font-bold mb-2">Story Preview</Text>
          <Text className="text-gray-200 leading-7">
            {previewText.length > 0 ? previewText : "No preview available for this article."}
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}