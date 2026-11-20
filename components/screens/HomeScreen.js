import { useMemo, useState, useCallback, memo } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  Keyboard,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { exercises } from "../data/exercises";
import { colors, bodyParts, tintFor } from "../theme";

const GAP = 14;
const PADDING = 16;

// Flat index of every exercise, built once.
const allExercises = Object.entries(exercises).flatMap(([part, list]) =>
  list.map((ex, index) => ({ ...ex, part, index, key: `${part}-${index}` }))
);
const totalCount = allExercises.length;

// Warm the disk cache with the first couple of GIFs when a card is touched,
// so the exercise screen opens with images ready.
const prefetchPart = (part) => {
  const urls = (exercises[part] || []).slice(0, 2).map((e) => e.gif);
  if (urls.length) Image.prefetch(urls, "memory-disk").catch(() => {});
};

const CategoryCard = memo(function CategoryCard({ item, size, onOpen }) {
  const count = exercises[item.name]?.length ?? 0;
  return (
    <Pressable
      onPressIn={() => prefetchPart(item.name)}
      onPress={() => onOpen(item.name)}
      android_ripple={{ color: item.tint + "33", borderless: false }}
      style={({ pressed }) => [
        styles.card,
        { width: size, height: size, transform: [{ scale: pressed ? 0.97 : 1 }] },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: item.tint + "1f" }]}>
        <MaterialCommunityIcons name={item.icon} size={34} color={item.tint} />
      </View>
      <View>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <Text style={styles.cardCount}>
          {count} exercise{count === 1 ? "" : "s"}
        </Text>
      </View>
      <View style={[styles.cardAccent, { backgroundColor: item.tint }]} />
    </Pressable>
  );
});

export default function HomeScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cardSize = (width - PADDING * 2 - GAP) / 2;
  const [query, setQuery] = useState("");

  const openPart = useCallback(
    (part, focusIndex) => navigation.navigate("Exercises", { part, focusIndex }),
    [navigation]
  );

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () =>
      q
        ? allExercises.filter(
            (e) => e.name.toLowerCase().includes(q) || e.part.toLowerCase().includes(q)
          )
        : [],
    [q]
  );

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.brand}>
        Rep<Text style={{ color: colors.accent }}>Zone</Text>
      </Text>
      <Text style={styles.tagline}>Train anywhere. Stay consistent.</Text>

      <View style={styles.searchBox}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={`Search ${totalCount} exercises`}
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")} hitSlop={10}>
            <MaterialCommunityIcons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      <Text style={styles.sectionLabel}>
        {q ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Body parts"}
      </Text>
    </View>
  );

  if (q) {
    return (
      <View style={styles.container}>
        <FlatList
          data={results}
          keyExtractor={(item) => item.key}
          ListHeaderComponent={header}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.empty}>No exercises match “{query.trim()}”.</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                openPart(item.part, item.index);
              }}
              android_ripple={{ color: colors.accentSoft }}
              style={({ pressed }) => [styles.resultRow, pressed && { opacity: 0.8 }]}
            >
              <View style={[styles.dot, { backgroundColor: tintFor(item.part) }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.resultName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.resultPart}>{item.part}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
            </Pressable>
          )}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={bodyParts}
        numColumns={2}
        keyExtractor={(item) => item.name}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <CategoryCard item={item} size={cardSize} onOpen={openPart} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  listContent: { paddingHorizontal: PADDING, paddingBottom: 32 },
  header: { paddingBottom: 4 },
  brand: { color: colors.text, fontSize: 32, fontWeight: "800", letterSpacing: 0.5 },
  tagline: { color: colors.textDim, fontSize: 14, marginTop: 2 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    marginTop: 18,
    height: 48,
    gap: 8,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15, paddingVertical: 0 },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginTop: 22,
    marginBottom: 12,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
    marginBottom: GAP,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  cardCount: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  cardAccent: {
    position: "absolute",
    right: -30,
    top: -30,
    width: 90,
    height: 90,
    borderRadius: 45,
    opacity: 0.08,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
    gap: 12,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  resultName: { color: colors.text, fontSize: 15, fontWeight: "600" },
  resultPart: { color: colors.textDim, fontSize: 12, marginTop: 2 },
  empty: { color: colors.textDim, textAlign: "center", marginTop: 40, fontSize: 15 },
});
