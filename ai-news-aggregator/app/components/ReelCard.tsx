// components/ReelCard.tsx

import { Image, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { NewsArticle } from "../services/newsApi";

type FeedArticle = NewsArticle & { _category?: string };

export default function ReelCard({
  article,
  height,
  isSaved,
  onToggleSave,
  onShare,
}: {
  article: FeedArticle;
  height: number;
  isSaved: boolean;
  onToggleSave: () => void;
  onShare: () => void;
}) {
  const image =
    article.urlToImage && article.urlToImage.length > 0
      ? article.urlToImage
      : "https://picsum.photos/900/1400?blur=2";

  const source = article.source?.name ?? "Source";
  const title = article.title ?? "Story";
  const desc = article.description ?? "";

  return (
    <View style={{ height }} className="px-4 pt-3 pb-6">
      <View className="flex-1 rounded-3xl overflow-hidden border border-[#1B2A41] bg-[#0E1628]">
        <Image source={{ uri: image }} className="absolute w-full h-full" />

        <LinearGradient
          colors={["rgba(6,11,24,0.05)", "rgba(6,11,24,0.95)"]}
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 0 }}
        />

        {/* Right action rail */}
        <View className="absolute right-3 bottom-8 items-center">
          <TouchableOpacity
            onPress={onToggleSave}
            activeOpacity={0.85}
            className="h-12 w-12 rounded-2xl bg-black/35 border border-white/10 items-center justify-center mb-3"
          >
            <Ionicons
              name={isSaved ? "bookmark" : "bookmark-outline"}
              size={22}
              color={isSaved ? "#7C3AED" : "#FFFFFF"}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onShare}
            activeOpacity={0.85}
            className="h-12 w-12 rounded-2xl bg-black/35 border border-white/10 items-center justify-center"
          >
            <Ionicons name="share-social-outline" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Bottom text */}
        <View className="absolute left-4 right-16 bottom-6">
          <Text className="text-[#7C3AED] text-xs font-semibold mb-2">
            {source.toUpperCase()}
          </Text>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() =>
              router.push({
                pathname: "/story-details",
                params: {
                  title: article.title ?? "",
                  image,
                  url: article.url ?? "",
                  source,
                  author: article.author ?? "",
                  publishedAt: article.publishedAt ?? "",
                  description: article.description ?? "",
                  content: article.content ?? "",
                  category: article._category ?? "",
                },
              })
            }
          >
            <Text className="text-white text-2xl font-extrabold leading-8" numberOfLines={3}>
              {title}
            </Text>
          </TouchableOpacity>

          {!!desc && (
            <Text className="text-white/80 mt-2 leading-6" numberOfLines={3}>
              {desc}
            </Text>
          )}

          <Text className="text-white/60 mt-3 text-xs">
            Tap headline for AI summary + details
          </Text>
        </View>
      </View>
    </View>
  );
}