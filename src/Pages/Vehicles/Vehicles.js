import React, { useState, useEffect, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Dimensions,
  ActivityIndicator,
  Platform,
  Image,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Dropdown } from 'react-native-element-dropdown';
import CustomModal from '../../Components/CustomModal';
import { useDispatch, useSelector } from 'react-redux';
import AddVehicle from './AddVehicle';
import Loading from '../../Components/Loading';
import {
  getVehicles,
  getBranches,
  setSelectedVehicleType,
  setSelectedVehicle,
  clearVehicleType,
} from '../../Redux/slices/VehicleSlice';
import { ScrollView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { SvgUri } from 'react-native-svg';

const { width } = Dimensions.get('window');

// Memoized Detail Row Component
const DetailRow = memo(({ label, value }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}:</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
));

// Memoized Vehicle Card Component
const VehicleCard = memo(({ type, details, count, onPress, isSelected }) => (
  <TouchableOpacity
    style={[
      styles.vehicleCard,
      { backgroundColor: details.bgColor },
      isSelected && styles.selectedCard,
    ]}
    onPress={() => onPress(type)}>
    <View style={styles.countBadge}>
      <Text style={styles.countText}>{count}</Text>
    </View>
    <View style={styles.cardContent}>
      <SvgUri
        uri={details.image}
        height={50}
        width= {50}
      />
      <Text style={[styles.vehicleTypeName, { color: details.textColor }]}>
        {details.displayName}
      </Text>
    </View>
  </TouchableOpacity>
));
// Memoized Vehicle Item Component
const VehicleItem = memo(({ item, index, onPress, branches }) => {

  const branch = branches.find(branch => branch.value === item.branchId);
  const isBricksBranch = branch?.categoryType === 'bricks';

  const getStatusColor = status => {
    switch (status) {
      case 'ONTRIP':
          return '#E3E3E3';
      case 'ACTIVE':
        return '#B0EDB0'; // Light green background
      case 'INACTIVE':
        return '#FFE5C5'; // Light red background
      case 'ASSIGNED':
        return '#E3E3E3'; // Light pink background
      default:
        return index % 2 === 0 ? '#FFEFD6' : '#E8F8E8';
    }
  };

  return (
    <TouchableOpacity
      onPress={() => onPress(item)}
      style={[
        styles.vehicleItem,
        { backgroundColor: getStatusColor(item.vehicleStatusBranch) },
      ]}>
      <Text style={styles.vehicleNumber}>{item.vehicleNo}</Text>
      {!isBricksBranch && (
        <Text style={styles.vehicleCapacity}>{item.vehicleCapacityCft} CFT</Text>
      )}
    </TouchableOpacity>
  );
});

const Vehicles = () => {
  const dispatch = useDispatch();
  const { userDetails , BranchesCount } = useSelector(state => state.Auth);
  const {
    vehicles,
    totalVehicles,
    selectedVehicleType,
    isLoading,
    branches,
    filteredVehicles,
  } = useSelector(state => state.Vehicle);

  console.log("User details in vehicles", userDetails);
  console.log("Branches",BranchesCount);
  // State Management
  const [openModal, setOpenModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedVehicleItem, setSelectedVehicleItem] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);

  const isAdmin = userDetails?.['custom:role']?.toLowerCase() === 'admin';
  const isManager = userDetails?.['custom:role']?.toLowerCase() === 'manager';

  const vehicleTypeMapping = {
    TRACTOR: {
      displayName: 'Tractor',
      bgColor: '#E6E6E6',
      textColor: '#333333',
      image: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Tractor%20Black.svg',
    },
    WHEEL_6: {
      displayName: '6 Wheel',
      bgColor: '#E6E6E6',
      textColor: '#333333',
      image: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/6%20Wheel%20Black.svg',
    },
    WHEEL_10: {
      displayName: '10 Wheel',
      bgColor: '#E6E6E6',
      textColor: '#333333',
      image: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/10%20Wheel%20Black.svg',
    },
    WHEEL_12: {
      displayName: '12 Wheel',
      bgColor: '#E6E6E6',
      textColor: '#333333',
      image: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/12%20Wheel%20Black.svg',
    },
  };
  // Initialize branches and set default branch
  useEffect(() => {
    const initializeBranches = async () => {
      if (userDetails?.['custom:companyId'] && isAdmin) {
        try {
          await dispatch(getBranches(userDetails['custom:companyId']));
        } catch (error) {
          console.error('Failed to fetch branches');
        }
      }
    };

    initializeBranches();

    if (isManager || (!isAdmin && userDetails?.['custom:branchId'])) {
      setSelectedBranch(userDetails['custom:branchId']);
    }

    // Load initial vehicles regardless of branch
    if (userDetails?.['custom:companyId']) {
      dispatch(getVehicles(userDetails['custom:companyId'], null));
    }
  }, [dispatch, userDetails, isAdmin, isManager]);

  // Fetch vehicles when branch selection changes
  useEffect(() => {
    const fetchVehicles = async () => {
      if (userDetails?.['custom:companyId']) {
        try {
          // Only show loading if not refreshing
          if (refreshing) {
            dispatch(startLoading());
          }
          await dispatch(
            getVehicles(userDetails['custom:companyId'], selectedBranch),
          );
        } catch (error) {
          console.log(error);
          // Toast.show({
          //   type: 'error',
          //   text1: 'Error',
          //   text2: 'Failed to fetch vehicles',
          // });
        }
      }
    };

    fetchVehicles();
  }, [selectedBranch, dispatch, userDetails, refreshing]);

  // Memoized callbacks
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Don't show loading component during refresh
      await dispatch(
        getVehicles(userDetails['custom:companyId'], selectedBranch),
      );
    } finally {
      setRefreshing(false);
    }
  }, [dispatch, userDetails, selectedBranch]);

  const handleVehicleTypePress = useCallback(
    type => {
      if (selectedVehicleType === type) {
        dispatch(clearVehicleType());
      } else {
        dispatch(setSelectedVehicleType(type));
      }
    },
    [dispatch, selectedVehicleType],
  );

  const handleVehiclePress = useCallback(item => {
    setSelectedVehicleItem(item);
    setShowDetailsModal(true);
  }, []);

  const getVehicleTypeCount = useCallback(
    type => vehicles.filter(vehicle => vehicle.vehicleType === type).length,
    [vehicles],
  );

  // Filter vehicles based on search
  const searchFilteredVehicles = filteredVehicles.filter(vehicle =>
    vehicle.vehicleNo.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const renderEmptyComponent = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        {refreshing ? (
          <ActivityIndicator size="large" color="green" />
        ) : (
          <Text style={styles.emptyText}>No vehicles found</Text>
        )}
      </View>
    ),
    [refreshing],
  );

  // Memoized renderers
  const renderVehicleItem = useCallback(
    ({ item, index }) => (
      <VehicleItem item={item} index={index} onPress={handleVehiclePress} branches={branches} />
    ),
    [handleVehiclePress, branches],
  );

  const renderHeader = useCallback(
    () => (
      <View style={styles.headerContainer}>
        {isAdmin && branches.length > 1 && (
          <View style={styles.branchSelectionContainer}>
            <Dropdown
              style={styles.dropdown}
              // data={[{label: 'All', value: null}, ...branches]}

              data={[
                { label: 'All', value: null },
                ...branches.map(branch => ({
                  ...branch,
                  containerStyle: {
                    backgroundColor: branch.categoryType === 'bricks' ? '#FFB6C1' : '#87CEEB',
                    borderRadius: 8,
                    marginVertical: 2,
                    paddingHorizontal: 8
                  }
                }))
              ]}
              labelField="label"
              valueField="value"
              placeholder="Select Branch"
              value={selectedBranch}
              onChange={item => {
                setSelectedBranch(item.value);
                dispatch(
                  getVehicles(userDetails['custom:companyId'], item.value),
                );
              }}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              itemContainerStyle={item => item.containerStyle} // Apply color to dropdown items
              renderItem={item => (
                <View style={[styles.dropdownItem, item.containerStyle]}>
                  <Text style={styles.dropdownItemText}>{item.label}</Text>
                </View>
              )}
            />
          </View>
        )}

        <View style={styles.header}>
          <Text style={styles.headerText}>All Vehicles - {totalVehicles}</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              setEditMode(false);
              setOpenModal(true);
            }}>
            {/* <Text style={styles.addButtonText}>+</Text> */}
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.vehicleTypeGrid}>
          <FlashList
            data={Object.entries(vehicleTypeMapping)}
            renderItem={({ item: [type, details] }) => (
              <VehicleCard
                type={type}
                details={details}
                count={getVehicleTypeCount(type)}
                onPress={handleVehicleTypePress}
                isSelected={selectedVehicleType === type}
              />
            )}
            numColumns={2}
            estimatedItemSize={120}
            keyExtractor={([type]) => type}
            scrollEnabled={false}
          />
        </View>

        <View style={styles.columnHeaders}>
          <Text style={styles.columnHeader}>Vehicle No</Text>
          {/* Only show capacity column if not bricks branch */}
          {(!selectedBranch || branches.find(b => b.value === selectedBranch)?.categoryType !== 'bricks') && (
            <Text style={styles.columnHeader}>Capacity</Text>
          )}
        </View>
      </View>
    ),
    [
      isAdmin,
      branches,
      selectedBranch,
      totalVehicles,
      vehicleTypeMapping,
      getVehicleTypeCount,
      handleVehicleTypePress,
      selectedVehicleType,
    ],
  );

  return (
    <View style={styles.container}>
      <Loading loading={isLoading && !refreshing} />
      <FlashList
        data={searchFilteredVehicles}
        renderItem={renderVehicleItem}
        estimatedItemSize={56}
        keyExtractor={item => item.id.toString()}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={() => <View style={{ height: 100 }} />}
        initialScrollIndex={0}
        refreshControl={
          <RefreshControl
            refreshing={false} // Set to false to hide the pull-to-refresh indicator
            onRefresh={handleRefresh}
          />
        }
        ListEmptyComponent={renderEmptyComponent}
      />
      {/* Add centered loading indicator when refreshing */}
      {refreshing && (
        <View style={styles.centeredLoading}>
          <Loading loading={refreshing} />
        </View>
      )}

      {/* Vehicle Details Modal */}
      <CustomModal
        visible={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}>
        {selectedVehicleItem && (
          <View style={styles.detailsContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>VEHICLE DETAILS</Text>
              <TouchableOpacity
                onPress={() => setShowDetailsModal(false)}
                style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.detailsContent}>
              <DetailRow
                label="Vehicle Number"
                value={selectedVehicleItem.vehicleNo}
              />
              <DetailRow
                label="Owner Name"
                value={selectedVehicleItem.ownerName}
              />
              <DetailRow label="Phone" value={selectedVehicleItem.phoneNo} />
              <DetailRow label="Type" value={selectedVehicleItem.vehicleType} />
              <DetailRow
                label="Category"
                value={selectedVehicleItem.vehicleCategory}
              />
              <DetailRow
                label="Status"
                value={selectedVehicleItem.vehicleStatusBranch}
              />
              <DetailRow
                label="Created On"
                value={selectedVehicleItem.createdAt}
              />
              {(!selectedVehicleItem.branchId ||
                branches.find(b => b.value === selectedVehicleItem.branchId)?.categoryType !== 'bricks') && (
                  <DetailRow
                    label="Capacity"
                    value={`${selectedVehicleItem.vehicleCapacityCft} CFT`}
                  />
                )}

              {(selectedVehicleItem.vehicleStatusBranch === 'ACTIVE' ||
                selectedVehicleItem.vehicleStatusBranch === 'INACTIVE') && (
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => {
                      dispatch(setSelectedVehicle(selectedVehicleItem));
                      setEditMode(true);
                      setOpenModal(true);
                      setShowDetailsModal(false);
                    }}>
                    <Text style={styles.editButtonText}>Edit</Text>
                  </TouchableOpacity>
                )}

              {selectedVehicleItem.vehicleStatusBranch !== 'ACTIVE' &&
                selectedVehicleItem.vehicleStatusBranch !== 'INACTIVE' && (
                  <View style={styles.statusMessage}>
                    <Text style={styles.statusMessageText}>
                      *Vehicle is already{' '}
                      {selectedVehicleItem.vehicleStatusBranch}
                    </Text>
                  </View>
                )}
            </ScrollView>
          </View>
        )}
      </CustomModal>

      {/* Add/Edit Vehicle Modal */}
      {openModal && (
        <AddVehicle
          visible={openModal}
          setOpenModal={setOpenModal}
          editMode={editMode}
          branches={branches}
          isAdmin={isAdmin}
          onSuccess={() => {
            dispatch(
              getVehicles(userDetails['custom:companyId'], selectedBranch),
            );
            Toast.show({
              type: 'success',
              text1: editMode
                ? 'Vehicle Updated Successfully'
                : 'Vehicle Added Successfully',
              position: 'top',
            });
            setOpenModal(false);
            setEditMode(false);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerContainer: {
    padding: 16,
  },
  branchSelectionContainer: {
    marginBottom: 16,
  },
  dropdown: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  placeholderStyle: {
    fontSize: 16,
    color: '#666',
  },
  selectedTextStyle: {
    fontSize: 16,
    color: '#333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
  },
  addButton: {
    width: 32,
    // height: 32,
    backgroundColor: '#08776E',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '600',
    // justifyContent: 'center',
    // alignItems: 'center',
  },
  vehicleTypeGrid: {
    marginBottom: 16,
  },
  vehicleCard: {
    width: (width - 40) / 2,
    height: 120,
    borderRadius: 12,
    padding: 12,
    position: 'relative',
    marginHorizontal: 4,
    marginBottom: 8,
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: '#08776E',
    backgroundColor: '#08776E',
  },
  countBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vehicleIcon: {
    width: 40,
    height: 40,
    marginBottom: 8,
    resizeMode: 'contain',
  },
  vehicleTypeName: {
    fontSize: 14,
    fontWeight: '700',
  },
  columnHeaders: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  columnHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  vehicleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 5,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  vehicleNumber: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
    padding: 15,
  },
  vehicleCapacity: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 15,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  detailsContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '100%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E6E6',
    position: 'relative',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333333',
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666666',
  },
  detailsContent: {
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E6E6',
  },
  detailLabel: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  editButton: {
    backgroundColor: '#08776E',
    width: '100%',
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginTop: 24,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  statusMessage: {
    marginLeft: 10,
    marginTop: 10,
  },
  statusMessageText: {
    fontSize: 16,
    color: 'red',
  },
  dropdownItem: {
    padding: 12,
    marginVertical: 2,
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#333333',
  },
});

export default memo(Vehicles);