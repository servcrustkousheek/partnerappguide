import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const AD_HEIGHT = 160;

const TABS = [
  { id: '1', title: 'Overview' },
  { id: '2', title: 'Finance' },
  { id: '3', title: 'Analytics' },
  { id: '4', title: 'Reports' },
  { id: '5', title: 'Settings' },
];

/* ---------------- MOCK API ---------------- */
const fetchTabData = async (tabId: string, page: number) => {
  await new Promise((r: (value?: any) => void) => setTimeout(r, 600)); // simulate network
  return Array.from({ length: 10 }, (_, i) => ({
    id: `${tabId}-${page}-${i}`,
    title: `Tab ${tabId} • Item ${(page - 1) * 10 + i + 1}`,
  }));
};
/* ------------------------------------------ */

export default function DashPage() {
  const scrollY = useSharedValue(0);

  const [activeTab, setActiveTab] = useState('1');
  const [data, setData] = useState<Record<string, any[]>>({});
  const [page, setPage] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  /* -------- initial load per tab -------- */
  useEffect(() => {
    if (!data[activeTab]) {
      loadMore(true);
    }
  }, [activeTab]);

  const loadMore = async (reset = false) => {
    if (loading) return;
    setLoading(true);

    const nextPage = reset ? 1 : (page[activeTab] || 0) + 1;
    const newData = await fetchTabData(activeTab, nextPage);

    setData((prev) => ({
      ...prev,
      [activeTab]: reset ? newData : [...(prev[activeTab] || []), ...newData],
    }));

    setPage((prev) => ({ ...prev, [activeTab]: nextPage }));
    setLoading(false);
  };

  /* -------- animations -------- */
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  const adStyle = useAnimatedStyle(() => ({
    height: interpolate(scrollY.value, [0, AD_HEIGHT], [AD_HEIGHT, 0], Extrapolation.CLAMP),
    opacity: interpolate(scrollY.value, [0, AD_HEIGHT / 2], [1, 0], Extrapolation.CLAMP),
    marginVertical: interpolate(scrollY.value, [0, AD_HEIGHT], [15, 0], Extrapolation.CLAMP),
  }));

  /* -------- renderers -------- */
  const renderCard = ({ item, index }: any) => (
    //
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <View style={styles.cardBar} />
      <View style={[styles.cardBar, { width: '60%' }]} />
    </View>
  );

  const Tabs = (
    <View style={styles.stickyTabs}>
      <FlatList
        horizontal
        data={TABS}
        keyExtractor={(i) => i.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsList}
        renderItem={({ item }) => {
          const isActive = item.id === activeTab;
          return (
            <TouchableOpacity
              onPress={() => setActiveTab(item.id)}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{item.title}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
      </View>

      <Animated.FlatList
        data={data[activeTab] || []}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        stickyHeaderIndices={[0]}
        onEndReached={() => loadMore()}
        onEndReachedThreshold={0.6}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 20 }} /> : null}
        ListHeaderComponent={
          <View>
            <Animated.View style={[styles.adContainer, adStyle]}>
              <Image
                source={{
                  uri: 'https://img.freepik.com/free-vector/creative-marketing-agency-banner_23-2148906649.jpg',
                }}
                style={styles.adImage}
              />
            </Animated.View>

            <View style={styles.stickyTabs}>{Tabs}</View>
          </View>
        }
        contentContainerStyle={styles.contentContainer}
      />
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },

  header: {
    height: 60,
    justifyContent: 'center',
    // paddingHorizontal: 20,
    // borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },

  headerTitle: { fontSize: 18, fontWeight: 'bold' },

  adContainer: {
    width: width - 40,
    alignSelf: 'center',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#EEE',
  },

  adImage: { width: '100%', height: '100%' },

  stickyTabs: {
    backgroundColor: 'red',
    paddingTop: 8,
    zIndex: 10,
  },

  tabsList: { paddingHorizontal: 20 },

  tabButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginRight: 12,
    marginBottom: 8,
    borderRadius: 16,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    // shadowOpacity: 0.06,
    // shadowRadius: 6,
    // elevation: 3,
  },

  tabButtonActive: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    marginBottom: -12,
    zIndex: 20,
  },

  tabText: { color: '#777', fontWeight: '600' },
  tabTextActive: { color: '#111', fontWeight: '700' },

  contentContainer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    // marginTop: 20,
  },

  card: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    marginHorizontal: 20,
  },

  cardTitle: { fontWeight: 'bold', fontSize: 16, marginBottom: 8 },

  cardBar: {
    height: 6,
    backgroundColor: '#F0F0F0',
    borderRadius: 3,
    width: '90%',
    marginBottom: 6,
  },
});
