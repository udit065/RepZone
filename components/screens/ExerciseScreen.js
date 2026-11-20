import { useState, useRef, useCallback, useLayoutEffect, memo } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  Modal,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { exercises } from "../data/exercises";
import { colors, tintFor } from "../theme";

const PADDING = 12;
const GAP = 16;
const TITLE_BAR = 56;

// GIF with loading spinner + tap-to-retry on failure. Cached on disk after first load.
const Gif = memo(function Gif({ uri, style, contentFit = "cover", autoplay = true }) {
  const [state, setState] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  return (
    <View style={[style, styles.gifBox]}>
      <Image
        key={attempt}
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        contentFit={contentFit}
        cachePolicy="memory-disk"
        autoplay={autoplay}
        transition={150}
        recyclingKey={uri}
        onLoad={() => setState("ready")}
        onError={() => setState("error")}
      />
      {state === "loading" && (
        <ActivityIndicator style={StyleSheet.absoluteFill} color={colors.accent} />
      )}
      {state === "error" && (
        <Pressable
          style={[StyleSheet.absoluteFill, styles.errorBox]}
          onPress={() => {
            setState("loading");
            setAttempt((a) => a + 1);
          }}
        >
          <MaterialCommunityIcons name="image-broken-variant" size={36} color={colors.textMuted} />
          <Text style={styles.errorText}>Couldn’t load — tap to retry</Text>
        </Pressable>
      )}
    </View>
  );
});

const ExerciseCard = memo(function ExerciseCard({ item, index, gifHeight, tint, active, onOpen }) {
  return (
    <Pressable onPress={() => onOpen(index)} style={styles.card}>
      <Gif uri={item.gif} style={{ height: gifHeight }} autoplay={active} />
      <View style={styles.titleBar}>
        <View style={[styles.badge, { backgroundColor: tint + "22" }]}>
          <Text style={[styles.badgeText, { color: tint }]}>{index + 1}</Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {item.name}
        </Text>
        <MaterialCommunityIcons name="arrow-expand" size={18} color={colors.textMuted} />
      </View>
    </Pressable>
  );
});

function Viewer({ list, index, onChange, onClose, tint }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const visible = index !== null;
  const item = visible ? list[index] : null;
  const canPrev = visible && index > 0;
  const canNext = visible && index < list.length - 1;

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.viewer, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.viewerTop}>
          <Text style={styles.viewerCount}>
            {visible ? `${index + 1} / ${list.length}` : ""}
          </Text>
          <Pressable onPress={onClose} hitSlop={12} style={styles.roundBtn}>
            <MaterialCommunityIcons name="close" size={22} color={colors.text} />
          </Pressable>
        </View>

        {item && (
          <Gif
            key={item.gif}
            uri={item.gif}
            contentFit="contain"
            style={{ width, height: Math.min(width, height * 0.6), backgroundColor: "#fff" }}
          />
        )}

        <Text style={styles.viewerTitle}>{item?.name}</Text>

        <View style={styles.viewerNav}>
          <Pressable
            disabled={!canPrev}
            onPress={() => onChange(index - 1)}
            style={[styles.navBtn, !canPrev && styles.navDisabled]}
          >
            <MaterialCommunityIcons name="chevron-left" size={26} color={colors.text} />
            <Text style={styles.navText}>Prev</Text>
          </Pressable>
          <Pressable
            disabled={!canNext}
            onPress={() => onChange(index + 1)}
            style={[styles.navBtn, { backgroundColor: tint + "26" }, !canNext && styles.navDisabled]}
          >
            <Text style={[styles.navText, { color: tint }]}>Next</Text>
            <MaterialCommunityIcons name="chevron-right" size={26} color={tint} />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export default function ExerciseScreen({ route, navigation }) {
  const { part, focusIndex } = route.params;
  const list = exercises[part] || [];
  const tint = tintFor(part);
  const { width } = useWindowDimensions();
  const gifHeight = Math.min(width - PADDING * 2, 420);
  const itemHeight = gifHeight + TITLE_BAR + GAP;

  const [active, setActive] = useState(() => new Set([focusIndex ?? 0, (focusIndex ?? 0) + 1]));
  const [viewerIndex, setViewerIndex] = useState(null);

  useLayoutEffect(() => {
    navigation.setOptions({ title: `${part} · ${list.length}` });
  }, [navigation, part, list.length]);

  // Only animate GIFs that are on screen — saves CPU, memory and battery.
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    setActive(new Set(viewableItems.map((v) => v.index)));
  }).current;
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 20 }).current;

  const getItemLayout = useCallback(
    (_, index) => ({ length: itemHeight, offset: PADDING + itemHeight * index, index }),
    [itemHeight]
  );

  const openViewer = useCallback((i) => setViewerIndex(i), []);

  return (
    <View style={styles.container}>
      <FlatList
        data={list}
        extraData={active}
        keyExtractor={(item) => item.gif}
        contentContainerStyle={{ padding: PADDING, paddingBottom: 32 }}
        initialScrollIndex={focusIndex && focusIndex < list.length ? focusIndex : undefined}
        getItemLayout={getItemLayout}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        ListEmptyComponent={<Text style={styles.empty}>No exercises yet.</Text>}
        renderItem={({ item, index }) => (
          <ExerciseCard
            item={item}
            index={index}
            gifHeight={gifHeight}
            tint={tint}
            active={active.has(index)}
            onOpen={openViewer}
          />
        )}
      />
      <Viewer
        list={list}
        index={viewerIndex}
        onChange={setViewerIndex}
        onClose={() => setViewerIndex(null)}
        tint={tint}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  card: {
    marginBottom: GAP,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gifBox: { backgroundColor: "#fff", overflow: "hidden" },
  titleBar: {
    height: TITLE_BAR - 2, // minus card border
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 10,
  },
  badge: {
    minWidth: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  badgeText: { fontWeight: "800", fontSize: 13 },
  title: { flex: 1, color: colors.text, fontSize: 16, fontWeight: "700" },
  errorBox: { alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceAlt, gap: 8 },
  errorText: { color: colors.textDim, fontSize: 13 },
  empty: { color: colors.textDim, textAlign: "center", marginTop: 40 },
  viewer: { flex: 1, backgroundColor: colors.bg, justifyContent: "space-between" },
  viewerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  viewerCount: { color: colors.textDim, fontSize: 14, fontWeight: "600" },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  viewerTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  viewerNav: { flexDirection: "row", gap: 12, paddingHorizontal: 16 },
  navBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.surfaceAlt,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  navDisabled: { opacity: 0.35 },
  navText: { color: colors.text, fontSize: 16, fontWeight: "700" },
});
