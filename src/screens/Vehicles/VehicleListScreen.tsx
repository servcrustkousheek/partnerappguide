// src/screens/Vehicles/VehicleListScreen.tsx
import React, { useEffect, useCallback, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Header from '../../components/Header';
import AppText from '../../components/AppText';
import AppButton from '../../components/AppButton';
import VehicleCard from './components/VehicleCard';

import VehicleDetailsSheet, { VehicleDetailsSheetRef } from './components/VehicleDetailsSheet';

import { Colors } from '../../theme/colors';
import { spacing, rf } from '../../theme/responsive';
import { RootState, AppDispatch } from '../../store/store';
import {
  fetchVehiclesByCategoryThunk,
  updateVehicleThunk,
} from '../../redux/slices/vehicleSlice/vehicle.thunk';
import { setSelectedVehicle, setFilters } from '../../redux/slices/vehicleSlice/vehicle.slice';
import { VehiclesStackParamList } from '../../navigation/VehiclesStack';
import { Vehicle, VehicleStatus } from '../../redux/slices/vehicleSlice/type';

type NavigationProp = NativeStackNavigationProp<VehiclesStackParamList, 'VehicleList'>;
type RoutePropType = RouteProp<VehiclesStackParamList, 'VehicleList'>;

const VehicleListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const dispatch = useDispatch<AppDispatch>();

  const { categoryName, category } = route.params;

  const { vehicles, vehiclesLoading, vehiclesPagination, filters } = useSelector(
    (state: RootState) => state.vehicle,
  );

  const detailsSheetRef = useRef<VehicleDetailsSheetRef>(null);

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadVehicles(1);
  }, [category, filters]);

  const loadVehicles = async (page: number = 1) => {
    await dispatch(
      fetchVehiclesByCategoryThunk({
        category,
        page,
        limit: 10,
        filters: {
          ...filters,
          searchQuery,
          sortBy,
        },
      }),
    );
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadVehicles(1);
    setRefreshing(false);
  }, [category, filters, searchQuery, sortBy]);

  const handleLoadMore = () => {
    if (!vehiclesLoading && vehiclesPagination?.hasNextPage && vehiclesPagination.currentPage) {
      loadVehicles(vehiclesPagination.currentPage + 1);
    }
  };

  const handleVehiclePress = (vehicle: Vehicle) => {
    dispatch(setSelectedVehicle(vehicle));
    detailsSheetRef.current?.present(vehicle);
  };

  const handleSaveVehicle = async (vehicleId: string, updates: Partial<Vehicle>) => {
    await dispatch(updateVehicleThunk({ vehicleId, data: updates }));
  };

  const handleTrackLive = (vehicleId: string) => {
    console.log('Track live:', vehicleId);
    // Implement navigation to map/tracking screen
  };

  const handleCallDriver = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleViewReport = (vehicleId: string) => {
    console.log('View report:', vehicleId);
    // Implement navigation to report screen
  };

  const handleCallService = (vehicleId: string) => {
    console.log('Call service:', vehicleId);
    // Implement service call logic
  };

  const handleViewOnMap = (vehicleId: string) => {
    console.log('View on map:', vehicleId);
    // Implement map navigation
  };

  const handleSearch = () => {
    dispatch(setFilters({ searchQuery }));
  };

  const handleFilterToggle = () => {
    setShowFilters(!showFilters);
  };

  const renderHeader = () => (
    <View style={styles.headerSection}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <AppText variant="body3_regular" style={{ color: Colors.secondaryText[400] }}>
            🔍
          </AppText>
          <TextInput
            style={styles.searchInput}
            placeholder="Search vehicle number or driver..."
            placeholderTextColor={Colors.secondaryText[400]}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
        </View>
      </View>

      {/* Filters & Sort */}
      <View style={styles.filterRow}>
        <TouchableOpacity style={styles.filterButton} onPress={handleFilterToggle}>
          <AppText variant="body3_semiBold" style={{ color: Colors.primaryText[500] }}>
            ⚙ filters
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => setSortBy(sortBy === 'newest' ? 'oldest' : 'newest')}
        >
          <AppText variant="body3_semiBold" style={{ color: Colors.primaryText[500] }}>
            {sortBy === 'newest' ? 'Newest ▼' : 'Oldest ▲'}
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Filter Chips (if active) */}
      {showFilters && (
        <View style={styles.filterChips}>
          {(['available', 'in_transit', 'Inactive'] as VehicleStatus[]).map((status) => {
            const isActive = filters.status?.includes(status);
            return (
              <TouchableOpacity
                key={status}
                style={[styles.filterChip, isActive && { backgroundColor: Colors.primary[500] }]}
                onPress={() => {
                  const newStatus = isActive
                    ? filters.status?.filter((s) => s !== status)
                    : [...(filters.status || []), status];
                  dispatch(setFilters({ status: newStatus }));
                }}
              >
                <AppText
                  variant="caption_semiBold"
                  style={{ color: isActive ? '#fff' : Colors.secondaryText[700] }}
                >
                  {status === 'available'
                    ? 'Available'
                    : status === 'in_transit'
                    ? 'In Transit'
                    : 'Inactive'}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );

  const renderVehicle = ({ item }: { item: Vehicle }) => (
    <VehicleCard vehicle={item} onPress={() => handleVehiclePress(item)} />
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <AppText
        variant="h5_bold"
        style={{ color: Colors.secondaryText[500], marginBottom: spacing.xs }}
      >
        No vehicles found
      </AppText>
      <AppText variant="body3_regular" style={{ color: Colors.secondaryText[400] }}>
        Try adjusting your filters
      </AppText>
    </View>
  );

  const renderFooter = () => {
    if (!vehiclesLoading || vehicles.length === 0) return null;
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color={Colors.primary[500]} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header colors={[Colors.primary[500], Colors.primary[600]]}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <AppText variant="h5_regular" style={{ color: '#fff' }}>
              ←
            </AppText>
          </TouchableOpacity>

          <AppText variant="h5_bold" style={{ color: '#fff' }}>
            {categoryName}
          </AppText>

          <View style={styles.countBadge}>
            <AppText variant="body3_semiBold" style={{ color: Colors.primary[700] }}>
              {vehiclesPagination?.totalItems ?? vehicles.length}
            </AppText>
          </View>
        </View>
      </Header>

      <FlatList
        data={vehicles}
        keyExtractor={(item) => item.id}
        renderItem={renderVehicle}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!vehiclesLoading ? renderEmpty : null}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary[500]}
          />
        }
      />

      {/* Vehicle Details Bottom Sheet */}
      <VehicleDetailsSheet
        ref={detailsSheetRef}
        onSave={handleSaveVehicle}
        onTrackLive={handleTrackLive}
        onCallDriver={handleCallDriver}
        onViewReport={handleViewReport}
        onCallService={handleCallService}
        onViewOnMap={handleViewOnMap}
      />
    </View>
  );
};

export default VehicleListScreen;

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
  backButton: {
    position: 'absolute',
    left: spacing.md,
    padding: spacing.xs,
  },
  countBadge: {
    position: 'absolute',
    right: spacing.md,
    backgroundColor: '#fff',
    borderRadius: rf(20),
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
  },
  listContent: {
    padding: spacing.md,
  },
  headerSection: {
    marginBottom: spacing.md,
  },
  searchContainer: {
    marginBottom: spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: rf(12),
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    fontSize: rf(14),
    fontFamily: 'Montserrat-Regular',
    color: Colors.primaryText[500],
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  filterButton: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: rf(12),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sortButton: {
    backgroundColor: '#fff',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: rf(12),
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChips: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  filterChip: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: rf(16),
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  loaderContainer: {
    paddingVertical: spacing.md,
  },
});
