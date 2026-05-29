// app/(tabs)/saved.tsx

import { useEffect, useState } from "react";
import { View, Text, ScrollView } from "react-native";
import Screen from "../components/Screen";
import EmptyState from "../components/EmptyState";
import NewsCard from "../components/NewsCard";
import { listenToBookmarks } from "../services/bookmark";
import type { NewsArticle } from "../services/newsApi";

export default function Saved() {
  const [items, setItems] = useState<NewsArticle[]>([]);

  useEffect(() => {
    const unsub = listenToBookmarks((bookmarks) => {
      // Convert BookmarkArticle -> NewsArticle so we can reuse NewsCard
      const converted: NewsArticle[] = bookmarks.map((b) => ({
        source: { id: null, name: b.sourceName },
        author: b.author ?? null,
        title: b.title,
        description: b.description ?? null,
        url: b.url,
        urlToImage: b.urlToImage ?? null,
        publishedAt: b.publishedAt,
        content: b.content ?? null,
      }));
      setItems(converted);
    });

    return unsub;
  }, []);

  return (
    <Screen>
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 30 }}>
        <Text className="text-white text-3xl font-bold">Saved Stories</Text>
        <Text className="text-[#94A3B8] mt-2">Articles bookmarked for later</Text>

        {items.length === 0 ? (
          <EmptyState
            icon="bookmark-outline"
            title="No saved stories yet"
            subtitle="Save stories to build your personal AI briefing."
          />
        ) : (
          <View className="mt-4">
            {items.map((a) => (
              <NewsCard key={a.url} news={a} />
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}