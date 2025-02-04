import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  FlatList,
  Dimensions,
  ActivityIndicator,
  Platform,
  Image,
} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';
import CustomModal from '../../Components/CustomModal';
import {useDispatch, useSelector} from 'react-redux';
import AddVehicle from './AddVehicle';
import {
  getVehicles,
  getBranches,
  setSelectedVehicleType,
  setSelectedVehicle,
  clearVehicleType,
} from '../../Redux/slices/VehicleSlice';
import {ScrollView} from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';

const {width} = Dimensions.get('window');

const Vehicles = () => {
  const dispatch = useDispatch();
  const {userDetails} = useSelector(state => state.Auth);
  const {
    vehicles,
    totalVehicles,
    selectedVehicleType,
    isLoading,
    branches,
    filteredVehicles,
  } = useSelector(state => state.Vehicle);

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

  // Vehicle Type Constants
  const vehicleTypeMapping = {
    TRACTOR: {displayName: 'Tractor', bgColor: '#08776E', textColor: '#FFFFFF',image:"vehicle"},
    WHEEL_6: {displayName: '6 Wheel', bgColor: '#E6E6E6', textColor: '#333333',image:"vehicle"},
    WHEEL_10: {displayName: '10 Wheel', bgColor: '#E6E6E6', textColor: '#333333',image:"vehicle"},
    WHEEL_12: {displayName: '12 Wheel', bgColor: '#E6E6E6', textColor: '#333333',image:"vehicle"},
  };

  // Initialize branches for admin
  useEffect(() => {
    const initializeBranches = async () => {
      if (userDetails?.['custom:companyId'] && isAdmin) {
        try {
          await dispatch(getBranches(userDetails['custom:companyId']));
        } catch (error) {
          console.error('Error fetching branches:', error);
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to fetch branches',
          });
        }
      }
    };

    initializeBranches();
  }, [dispatch, userDetails, isAdmin]);

  // Set default branch for non-admin users
  useEffect(() => {
    if (isManager || (!isAdmin && userDetails?.['custom:branchId'])) {
      setSelectedBranch(userDetails['custom:branchId']);
    }
  }, [isManager, isAdmin, userDetails]);

  // Fetch vehicles when branch selection changes
  useEffect(() => {
    const fetchVehicles = async () => {
      if (userDetails?.['custom:companyId']) {
        try {
          await dispatch(getVehicles(userDetails['custom:companyId'], selectedBranch));
        } catch (error) {
          console.error('Error fetching vehicles:', error);
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to fetch vehicles',
          });
        }
      }
    };

    fetchVehicles();
  }, [selectedBranch, dispatch, userDetails]);

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await dispatch(getVehicles(userDetails['custom:companyId'], selectedBranch));
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [dispatch, userDetails, selectedBranch]);

  // Get vehicle type count
  const getVehicleTypeCount = useCallback(
    type => {
      return vehicles.filter(vehicle => vehicle.vehicleType === type).length;
    },
    [vehicles],
  );

  // Filter vehicles based on search
  const searchFilteredVehicles = filteredVehicles.filter(vehicle =>
    vehicle.vehicleNo.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Render vehicle type card
  const renderVehicleTypeCard = ({item}) => {
    const [type, details] = item;
    const count = getVehicleTypeCount(type);

    return (
      <TouchableOpacity
        style={[styles.vehicleCard, {backgroundColor: details.bgColor}]}
        onPress={() => {
          if (selectedVehicleType === type) {
            dispatch(clearVehicleType());
          } else {
            dispatch(setSelectedVehicleType(type));
          }
        }}>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{count}</Text>
        </View>

        <View style={styles.cardContent}>
        <Image source={details.icon || {uri:'vehicle'}}
        style={styles.vehicleIcon} />
          <Text style={[styles.vehicleTypeName, {color: details.textColor}]}>
            {details.displayName}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderVehicleItem = ({item, index}) => (
    <TouchableOpacity
      onPress={() => {
        setSelectedVehicleItem(item);
        setShowDetailsModal(true);
      }}
      style={[
        styles.vehicleItem,
        {backgroundColor: index % 2 === 0 ? '#FFEFD6' : '#E8F8E8'},
      ]}>
      <Text style={styles.vehicleNumber}>{item.vehicleNo}</Text>
      <Text style={styles.vehicleCapacity}>{item.vehicleCapacityCft} CFT</Text>
    </TouchableOpacity>
  );

  const DetailRow = ({label, value}) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}:</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );

  const ListHeaderComponent = () => (
    <View style={styles.headerContainer}>
      {/* Branch Selection for Admin */}
      {isAdmin && branches.length > 1 && (
        <View style={styles.branchSelectionContainer}>
          <Dropdown
            style={styles.dropdown}
            data={[{label: 'All', value: null}, ...branches]}
            labelField="label"
            valueField="value"
            placeholder="Select Branch"
            value={selectedBranch}
            onChange={item => setSelectedBranch(item.value)}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
          />
        </View>
      )}

      {/* Search Bar */}
      {/* <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search vehicles..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View> */}

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>All Vehicles - {totalVehicles}</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setEditMode(false);
            setOpenModal(true);
          }}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Vehicle Type Grid */}
      <View style={styles.vehicleTypeGrid}>
        <FlatList
          data={Object.entries(vehicleTypeMapping)}
          renderItem={renderVehicleTypeCard}
          numColumns={2}
          keyExtractor={([type]) => type}
          scrollEnabled={false}
          columnWrapperStyle={styles.gridRow}
        />
      </View>

      {/* Column Headers */}
      <View style={styles.columnHeaders}>
        <Text style={styles.columnHeader}>Vehicle No</Text>
        <Text style={styles.columnHeader}>Capacity</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#08776E" />
        </View>
      ) : (
        <FlatList
          data={searchFilteredVehicles}
          keyExtractor={item => item.id.toString()}
          ListHeaderComponent={ListHeaderComponent}
          renderItem={renderVehicleItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No vehicles found</Text>
            </View>
          )}
        />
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
              <DetailRow
                label="Capacity"
                value={`${selectedVehicleItem.vehicleCapacityCft} CFT`}
              />
              
              {selectedVehicleItem.vehicleStatusBranch === 'ACTIVE' ||
              selectedVehicleItem.vehicleStatusBranch === 'INACTIVE' ? (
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
              ) : (
                <View style={styles.statusMessage}>
                  <Text style={styles.statusMessageText}>
                    *Vehicle is already {selectedVehicleItem.vehicleStatusBranch}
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
    selectedBranch={selectedBranch}
    branches={branches}
    isAdmin={isAdmin} // Pass isAdmin prop
    onSuccess={() => {
      dispatch(getVehicles(userDetails['custom:companyId'], selectedBranch));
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
  searchContainer: {
    marginBottom: 16,
  },
  searchInput: {
    height: 40,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingHorizontal: 12,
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
    height: 32,
    backgroundColor: '#08776E',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
  },
  vehicleTypeGrid: {
    marginBottom: 16,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  vehicleCard: {
    width: (width - 40) / 2,
    height: 120,
    borderRadius: 12,
    padding: 12,
    position: 'relative',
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
  vehicleIcon:{
width:40,
height:40,
marginBottom:8,  },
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
    horizontalPadding: 18,
    padding:5,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  vehicleNumber: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
    // backgroundColor:"white",
    padding:15
  },
  vehicleCapacity: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
    backgroundColor:"white",
    padding:15,
    borderRadius:15
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
});

export default Vehicles;