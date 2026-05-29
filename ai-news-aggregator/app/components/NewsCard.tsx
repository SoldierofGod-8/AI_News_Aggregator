// components/NewsCard.tsx

import { Image, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import type { NewsArticle } from "../services/newsApi";

type FeedArticle = NewsArticle & {
  _category?: string; // added by personalization fetch
};

type Props = {
  news: FeedArticle;
};

export default function NewsCard({ news }: Props) {
  const image =
    news.urlToImage && news.urlToImage.length > 0
      ? news.urlToImage
      : "https://picsum.photos/900/700?blur=2";

  const sourceName = news.source?.name ?? "Top Story";
  const published =
    news.publishedAt ? new Date(news.publishedAt).toLocaleDateString() : "";

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      className="mt-4"
      onPress={() =>
        router.push({
          pathname: "/story-details",
          params: {
            title: news.title ?? "Story",
            image,
            url: news.url ?? "",
            source: sourceName,
            author: news.author ?? "",
            publishedAt: news.publishedAt ?? "",
            description: news.description ?? "",
            content: news.content ?? "",
            category: news._category ?? "", // ✅
          },
        })
      }
    >
      <View className="rounded-3xl overflow-hidden border border-[#1B2A41] bg-[#0E1628]">
        <View className="relative">
          <Image source={{ uri: image }} className="w-full h-52" />

          <LinearGradient
            colors={["transparent", "rgba(6,11,24,0.95)"]}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 120,
            }}
          />

          <View className="absolute bottom-3 left-3 right-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-[#7C3AED] text-xs font-semibold">
                {sourceName.toUpperCase()}
              </Text>
              {!!published && (
                <Text className="text-[#94A3B8] text-xs">{published}</Text>
              )}
            </View>

            <Text className="text-white text-lg font-bold mt-1" numberOfLines={2}>
              {news.title}
            </Text>
          </View>
        </View>

        <View className="px-4 py-4">
          {!!news.description && (
            <Text className="text-[#94A3B8] leading-6" numberOfLines={2}>
              {news.description}
            </Text>
          )}

          <View className="flex-row justify-between items-center mt-3">
            <Text className="text-[#94A3B8] text-xs" numberOfLines={1}>
              {news.author ? `By ${news.author}` : "AI News Aggregator"}
            </Text>
            <Text className="text-[#7C3AED] font-semibold">Deep Dive →</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}