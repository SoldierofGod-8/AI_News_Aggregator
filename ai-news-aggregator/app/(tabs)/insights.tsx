// app/(tabs)/insights.tsx

import { useEffect, useMemo, useState } from "react";
import { View, Text, ScrollView } from "react-native";
import Screen from "../components/Screen";
import { listenToInsights, type InsightState } from "../services/insights";

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <View className="flex-1 bg-[#0E1628] border border-[#1B2A41] rounded-2xl p-4">
      <Text className="text-[#94A3B8] text-xs">{label}</Text>
      <Text className="text-white text-2xl font-bold mt-1">{value}</Text>
    </View>
  );
}

function SentimentRow({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string; // e.g. "#7C3AED"
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <View className="mb-3">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-white font-semibold">{label}</Text>
        <Text className="text-[#94A3B8]">{value} ({pct}%)</Text>
      </View>

      <View className="h-3 rounded-full bg-black/30 overflow-hidden border border-white/10">
        <View
          style={{
            width: `${pct}%`,
            height: "100%",
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

function SentimentChip({ s }: { s: "positive" | "neutral" | "negative" }) {
  const styles =
    s === "positive"
      ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-100"
      : s === "negative"
      ? "bg-red-500/20 border-red-400/40 text-red-100"
      : "bg-white/15 border-white/20 text-white";

  return (
    <View className={`px-3 py-1 rounded-full border ${styles}`}>
      <Text className="text-xs font-semibold text-white">{s.toUpperCase()}</Text>
    </View>
  );
}

export default function Insights() {
  const [state, setState] = useState<InsightState>({
    totalBookmarks: 0,
    totalSummaries: 0,
    sentiment: { positive: 0, neutral: 0, negative: 0 },
    topSources: [],
    recentSummaries: [],
  });

  useEffect(() => {
    const unsub = listenToInsights(setState);
    return unsub;
  }, []);

  const totalSent = useMemo(
    () => state.sentiment.positive + state.sentiment.neutral + state.sentiment.negative,
    [state.sentiment]
  );

  return (
    <Screen>
      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <Text className="text-white text-3xl font-bold">AI Insights</Text>
        <Text className="text-[#94A3B8] mt-2">
          Behavioral + sentiment intelligence from your activity
        </Text>

        {/* Stats */}
        <View className="flex-row mt-5">
          <StatCard label="Saved stories" value={state.totalBookmarks} />
          <View className="w-3" />
          <StatCard label="Summaries generated" value={state.totalSummaries} />
        </View>

        {/* Sentiment */}
        <View className="bg-[#0E1628] border border-[#1B2A41] rounded-3xl p-4 mt-5">
          <Text className="text-white text-lg font-bold">Sentiment Pulse</Text>
          <Text className="text-[#94A3B8] mt-1">
            Based on your AI summaries
          </Text>

          <View className="mt-4">
            <SentimentRow
              label="Positive"
              value={state.sentiment.positive}
              total={totalSent}
              color="#10B981"
            />
            <SentimentRow
              label="Neutral"
              value={state.sentiment.neutral}
              total={totalSent}
              color="#7C3AED"
            />
            <SentimentRow
              label="Negative"
              value={state.sentiment.negative}
              total={totalSent}
              color="#EF4444"
            />
          </View>
        </View>

        {/* Top sources */}
        <View className="bg-[#0E1628] border border-[#1B2A41] rounded-3xl p-4 mt-5">
          <Text className="text-white text-lg font-bold">Top Sources</Text>
          <Text className="text-[#94A3B8] mt-1">
            Where your saved stories come from
          </Text>

          {state.topSources.length === 0 ? (
            <Text className="text-[#94A3B8] mt-4">
              Save a few stories to see source stats.
            </Text>
          ) : (
            <View className="mt-4">
              {state.topSources.map((s) => (
                <View
                  key={s.name}
                  className="flex-row items-center justify-between py-3 border-b border-white/10"
                >
                  <Text className="text-white flex-1" numberOfLines={1}>
                    {s.name}
                  </Text>
                  <Text className="text-[#94A3B8] font-semibold ml-3">
                    {s.count}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Recent summaries */}
        <View className="bg-[#0E1628] border border-[#1B2A41] rounded-3xl p-4 mt-5">
          <Text className="text-white text-lg font-bold">Recent AI Briefings</Text>
          <Text className="text-[#94A3B8] mt-1">
            Latest cached summaries
          </Text>

          {state.recentSummaries.length === 0 ? (
            <Text className="text-[#94A3B8] mt-4">
              Generate a few AI summaries to populate this section.
            </Text>
          ) : (
            <View className="mt-4">
              {state.recentSummaries.map((r) => (
                <View
                  key={r.id}
                  className="bg-black/20 border border-white/10 rounded-2xl p-4 mb-3"
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-[#94A3B8] text-xs" numberOfLines={1}>
                      {r.source} {r.updatedAtText ? `• ${r.updatedAtText}` : ""}
                    </Text>
                    <SentimentChip s={r.sentiment} />
                  </View>

                  <Text className="text-white font-bold" numberOfLines={2}>
                    {r.title}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}