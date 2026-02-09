import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Image,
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

// generate simple list data
const makeData = (name: string) =>
  Array.from({ length: 25 }, (_, i) => ({
    id: `${name}-${i}`,
    title: `${name} Item ${i + 1}`,
  }));

const TAB_DATA: Record<string, any[]> = {
  '1': makeData('Overview'),
  '2': makeData('Finance'),
  '3': makeData('Analytics'),
  '4': makeData('Reports'),
  '5': makeData('Settings'),
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('1');
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  const adStyle = useAnimatedStyle(() => ({
    height: interpolate(scrollY.value, [0, AD_HEIGHT], [AD_HEIGHT, 0], Extrapolation.CLAMP),
    opacity: interpolate(scrollY.value, [0, AD_HEIGHT], [1, 0]),
    marginVertical: interpolate(scrollY.value, [0, AD_HEIGHT], [15, 0], Extrapolation.CLAMP),
  }));

  const renderCard = ({ item }: any) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <View style={styles.cardBar} />
      <View style={[styles.cardBar, { width: '60%' }]} />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
      </View>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        stickyHeaderIndices={[1]}
        showsVerticalScrollIndicator={false}
      >
        {/* Ad Banner */}
        <Animated.View style={[styles.adContainer, adStyle]}>
          <Image
            source={{
              uri: 'https://img.freepik.com/free-vector/creative-marketing-agency-banner_23-2148906649.jpg',
            }}
            style={styles.adImage}
          />
        </Animated.View>

        {/* Tabs */}
        <View style={styles.stickyTabs}>
          <FlatList
            data={TABS}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const isActive = activeTab === item.id;

              return (
                <TouchableOpacity
                  onPress={() => setActiveTab(item.id)}
                  style={[styles.tabButton, isActive && styles.tabButtonActive]}
                >
                  <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>

        {/* List */}
        <View style={styles.contentContainer}>
          <FlatList
            data={TAB_DATA[activeTab]}
            keyExtractor={(item) => item.id}
            renderItem={renderCard}
            scrollEnabled={false}
          />
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: {
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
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
  card: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardTitle: { fontWeight: 'bold', fontSize: 16, marginBottom: 8 },
  cardBar: {
    height: 6,
    backgroundColor: '#F0F0F0',
    borderRadius: 3,
    width: '90%',
    marginBottom: 6,
  },

  stickyTabs: {
    backgroundColor: '#F5F5F5',
    paddingTop: 12,
    zIndex: 10,
  },

  tabsList: {
    paddingHorizontal: 20,
  },

  tabButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginRight: 12,
    marginBottom: 8, // lifts inactive tabs up

    borderRadius: 16,
    backgroundColor: '#FFFFFF',

    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },

  tabButtonActive: {
    backgroundColor: 'red',

    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,

    marginBottom: -12, // pushes INTO content
    zIndex: 20,
  },

  tabText: {
    color: '#555',
    fontWeight: '600',
  },

  tabTextActive: {
    color: '#111',
    fontWeight: '700',
  },
  contentContainer: {
    padding: 20,
    backgroundColor: 'red',

    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,

    // marginTop: -12, // ← THIS closes the gap
  },
});
