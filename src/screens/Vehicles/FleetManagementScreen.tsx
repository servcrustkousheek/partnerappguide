// src/screens/Vehicles/FleetManagementScreen.tsx
import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Header from '../../components/Header';
import AppText from '../../components/AppText';
import { AppCard } from '../../components/AppCard';
import CategoryCard from './components/CategoryCard';
import { Colors } from '../../theme/colors';
import { spacing, rf } from '../../theme/responsive';
import { RootState, AppDispatch } from '../../store/store';
import {
  fetchFleetSummaryThunk,
  fetchVehicleCategoriesThunk,
} from '../../redux/slices/vehicleSlice/vehicle.thunk';
import { setSelectedCategory } from '../../redux/slices/vehicleSlice/vehicle.slice';
import { VehiclesStackParamList } from '../../navigation/VehiclesStack';
import {VehicleCategoryStats} from '../../redux/slices/vehicleSlice/type';

type NavigationProp = NativeStackNavigationProp<VehiclesStackParamList, 'FleetManagement'>;

const FleetManagementScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch<AppDispatch>();

  const { fleetSummary, categories, categoriesLoading } = useSelector(
    (state: RootState) => state.vehicle
  );

  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      dispatch(fetchFleetSummaryThunk()),
      dispatch(fetchVehicleCategoriesThunk()),
    ]);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const handleCategoryPress = (category: VehicleCategoryStats) => {
    dispatch(setSelectedCategory(category.category));
    navigation.navigate('VehicleList', {
      categoryId: category.id,
      categoryName: category.name,
      category: category.category,
    });
  };

  const renderHeader = () => (
    <View>
      {/* Fleet Summary Cards */}
      <View style={styles.summaryContainer}>
        <AppCard variant="filled" style={[styles.summaryCard, { backgroundColor: '#E8F3F2' }]}>
          <AppText variant="body3_regular" style={{ color: Colors.secondaryText[500] }}>
            Available
          </AppText>
          <AppText variant="h3_bold" style={{ color: Colors.primary[700] }}>
            {fleetSummary?.availableVehicles ?? 0}
          </AppText>
        </AppCard>

        <AppCard variant="filled" style={[styles.summaryCard, { backgroundColor: '#EFF6FF' }]}>
          <AppText variant="body3_regular" style={{ color: Colors.secondaryText[500] }}>
            In Use
          </AppText>
          <AppText variant="h3_bold" style={{ color: '#1E40AF' }}>
            {fleetSummary?.inUseVehicles ?? 0}
          </AppText>
        </AppCard>

        <AppCard variant="filled" style={[styles.summaryCard, { backgroundColor: '#FEF3C7' }]}>
          <AppText variant="body3_regular" style={{ color: Colors.secondaryText[500] }}>
            In Active
          </AppText>
          <AppText variant="h3_bold" style={{ color: '#92400E' }}>
            {fleetSummary?.inactiveVehicles ?? 0}
          </AppText>
        </AppCard>
      </View>

      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <AppText variant="h5_bold" style={{ color: Colors.primaryText[500] }}>
          Vehicle Categories
        </AppText>
        <AppText variant="body3_semiBold" style={{ color: Colors.primary[500] }}>
          View All →
        </AppText>
      </View>
    </View>
  );

  const renderCategory = ({ item }: { item: VehicleCategoryStats }) => (
    <CategoryCard category={item} onPress={() => handleCategoryPress(item)} />
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <AppText variant="body2_regular" style={{ color: Colors.secondaryText[500] }}>
        No vehicle categories available
      </AppText>
    </View>
  );

  const renderFooter = () => {
    if (!categoriesLoading) return null;
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Colors.primary[500]} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header colors={[Colors.primary[500], Colors.primary[600]]}>
        <View style={styles.headerContent}>
          <AppText variant="h5_bold" style={{ color: '#fff' }}>
            Fleet Management
          </AppText>
          <View style={styles.totalBadge}>
            <AppText variant="body3_semiBold" style={{ color: Colors.primary[700] }}>
              {fleetSummary?.totalVehicles ?? 0}
            </AppText>
          </View>
        </View>
      </Header>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={renderCategory}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!categoriesLoading ? renderEmpty : null}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary[500]}
          />
        }
      />
    </View>
  );
};

export default FleetManagementScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary[50],
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  totalBadge: {
    backgroundColor: '#fff',
    borderRadius: rf(20),
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
  },
  listContent: {
    padding: spacing.md,
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: rf(12),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  loaderContainer: {
    paddingVertical: spacing.lg,
  },
});