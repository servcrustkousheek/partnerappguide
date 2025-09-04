import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Modal,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from 'react-native';
import React, {useState, useEffect, useCallback, useRef, useMemo} from 'react';
import {GetDataRequest, PostDataRequest, PutDataRequest} from '../../Utils/APIKit';
import Loading from '../Loading';
import EditTyreType from '../EditTyreType';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import {SCREEN_WIDTH, SCREEN_HEIGHT} from '../../Utils/Dimensions';
import {SvgUri} from 'react-native-svg';
import { handleApiError } from '../../ErrorScreens/HandleErrors';

const TyreTypeTab = ({branchId, companyId}) => {
  const [loading, setLoading] = useState(false);
  const [dimensionLoading, setDimensionLoading] = useState(false);
  const [tyreTypes, setTyreTypes] = useState([]);
  const [dimensionData, setDimensionData] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
const [tyreName,setTyreName] = useState()
  const bottomSheetRef = useRef(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const snapPoints = useMemo(() => ['70%', '70%'], []);
  const [openModal, setOpenModal] = useState(false);

  const handleEditSuccess = () => {
    setEditModalVisible(false);
    setEditItem(null);
    getTyreTypes();
  };

  const getTyreTypes = useCallback(() => {
    if (!companyId || !branchId) {
      console.error('Missing companyId or branchId');
      return;
    }

    setLoading(true);
    const body = {
      companyId: companyId,
      //categoryType: 'bricks',
      branchId: branchId,
    };
    PostDataRequest('tyreType/allTyreTypesBasedOnBranch', body, 'default')
      .then(res => {
        if (res?.status === 200 || res?.status === 201) {
          const sortedData = sortByStatus(res?.data);
          console.log("tyre rype data :: ",sortedData)
          setTyreTypes(sortedData);
        }
      })
      .catch(error => {
        console.error('Error fetching tyre types:', error);
         handleApiError(error, 'Error fetching tyre types');

      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, [branchId, companyId]);

  const getDimensionData = useCallback(async (tyreTypeName) => {
    if (!tyreTypeName) {
      console.error('Missing tyreTypeName');
      return;
    }

    setDimensionLoading(true);
    try {
      const response = await GetDataRequest(
        `subCategoryDimensionsMaster/allTyreTypeDimensionDetailsByVehicleType/${tyreTypeName}`,null,
        'default'
      );
     // Handle different response structures
      if (response && Array.isArray(response)) {
        // Direct array response
        console.log("dimension data (direct array) :: ", response);
        setDimensionData(response);
      } else if (response?.status === 200 || response?.status === 201) {
        // Wrapped response with status
        console.log("dimension data (wrapped) :: ", response?.data);
        setDimensionData(response?.data || []);
      } else if (response && response.length >= 0) {
        // Fallback for any array-like response
        console.log("dimension data (fallback) :: ", response);
        setDimensionData(response);
      } else {
        console.error('Failed to fetch dimension data - unexpected response format');
        setDimensionData([]);
      }
    } catch (error) {
      console.error('Error fetching dimension data:', error);
      setDimensionData([]);
         handleApiError(error, 'Error fetching dimension data');
    } finally {
      setDimensionLoading(false);
    }
  }, []);

  const sortByStatus = data => {
    return [...data].sort((a, b) => {
      if (a.status === 'ACTIVE' && b.status !== 'ACTIVE') {
        return -1;
      }
      if (a.status !== 'ACTIVE' && b.status === 'ACTIVE') {
        return 1;
      }
      return 0;
    });
  };

  useEffect(() => {
    getTyreTypes();
  }, [getTyreTypes]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getTyreTypes();
  }, [getTyreTypes]);

  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatTime = dateString => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  };

  const handleCardPress = async (item) => {
    setSelectedItem(item);
    setModalVisible(true);
    setOpenModal(true);
    setIsSheetOpen(true);
    bottomSheetRef.current?.expand();
   
    // Fetch dimension data for this tyre type
    await getDimensionData(item.tyreTypeName);
     setTyreName(item.tyreTypeName);
  };

  const TyreTypeCard = ({item}) => {
    const isActive = item.status === 'ACTIVE';
    return (
      <Pressable
        onPress={() => handleCardPress(item)}
        //    {
        //   setSelectedItem(item);
        //   setModalVisible(true);
        //   setOpenModal(true);
        //   setIsSheetOpen(true);
        //   bottomSheetRef.current?.expand();
        // }}
        style={[
          styles.card,
          {
            backgroundColor: isActive ? '#FF6B35' : '#9CA3AF' // Orange for active, gray for inactive
          }
        ]}>
        <Text style={styles.tyreTypeText}>
          {item.tyreTypeDisplayName}
        </Text>
        <Text style={styles.statusText}>
          {item.status}
        </Text>
      </Pressable>
    );
  };


  const DimensionTable = () => {
    if (dimensionLoading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading dimensions...</Text>
        </View>
      );
    }

    if (!dimensionData || dimensionData.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No dimension data available</Text>
        </View>
      );
    }

    return (
      <View style={styles.tractorTable}>
        {dimensionData.map((item, index) => (
          <View key={index} style={styles.tractorRow}>
            <Text style={styles.tractorDimension}>
              {item.dimensionValue || 'N/A'}
            </Text>
            <Text style={styles.tractorRange}>
              {item.preferenceValue || 'N/A'}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  if (loading && !refreshing) {
    return <Loading />;
  }

  return (
    <>
      <View style={styles.container}>
        <FlatList
          data={tyreTypes}
          renderItem={({item}) => <TyreTypeCard item={item} />}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#FF6B35']}
            />
          }
        />
      </View>

      {openModal && (
        <>
          <View style={styles.overlay}>
            <Pressable
              style={styles.transparentBackground}
              onPress={() => {
                setIsSheetOpen(false);
                setOpenModal(false);
                bottomSheetRef.current?.close();
              }}
            />
          </View>

          <BottomSheet
            ref={bottomSheetRef}
            index={1}
            snapPoints={snapPoints}
            handleComponent={null}
            style={{paddingHorizontal: 15}}
            onChange={index => {
              if (index === -1) {
                setOpenModal(false);
                setIsSheetOpen(false);
              }
            }}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}> {tyreName} Details</Text>
              <TouchableOpacity
                onPress={() => {
                  setIsSheetOpen(false);
                  bottomSheetRef.current?.close();
                }}>
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/cancelblack.svg'
                  }
                  height={30}
                  width={30}
                />
              </TouchableOpacity>
            </View>

            <BottomSheetScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetscroll}>
              <View>
                {/* Tractor Details Table */}
                <View style={styles.tractorDetailsContainer}>
                  <DimensionTable />
                  {/* <View style={styles.tractorTable}>
                    <View style={styles.tractorRow}>
                      <Text style={styles.tractorDimension}>5 × 7 × 8</Text>
                      <Text style={styles.tractorRange}>2000- 3000</Text>
                    </View>
                    <View style={styles.tractorRow}>
                      <Text style={styles.tractorDimension}>7 × 8 × 9</Text>
                      <Text style={styles.tractorRange}>3001 - 7000</Text>
                    </View>
                    <View style={styles.tractorRow}>
                      <Text style={styles.tractorDimension}>9 × 9 × 8</Text>
                      <Text style={styles.tractorRange}>2000-3000</Text>
                    </View>
                    <View style={styles.tractorRow}>
                      <Text style={styles.tractorDimension}>3 × 5 × 8</Text>
                      <Text style={styles.tractorRange}>4000-6000</Text>
                    </View>
                    <View style={styles.tractorRow}>
                      <Text style={styles.tractorDimension}>5 × 8 × 8</Text>
                      <Text style={styles.tractorRange}>4000-7000</Text>
                    </View>
                    <View style={styles.tractorRow}>
                      <Text style={styles.tractorDimension}>9 × 4 × 4</Text>
                      <Text style={styles.tractorRange}>2000 - 5000</Text>
                    </View>
                  </View> */}
                </View>

                {/* Tyre Type Status Section */}
                <View style={[
                  styles.statusSection,
                  {
                    backgroundColor: selectedItem?.status === 'ACTIVE' 
                      ? '#DCFCE7' 
                      : '#FEE2E2'
                  }
                ]}>
                  <View style={styles.statusHeader}>
                    <Text style={styles.statusLabel}>Tyre Type Status</Text>
                    <Text style={[
                      styles.statusBadgeModal,
                      {
                        backgroundColor: selectedItem?.status === 'ACTIVE' 
                          ? '#22C55E' 
                          : '#EF4444'
                      }
                    ]}>
                      {selectedItem?.status === 'ACTIVE' ? 'Active' : 'In-Active'}
                    </Text>
                  </View>
                  
                  <Text style={[
                    styles.statusMessage,
                    {
                      color: selectedItem?.status === 'ACTIVE' 
                        ? '#16A34A' 
                        : '#DC2626'
                    }
                  ]}>
                    {selectedItem?.status === 'ACTIVE' 
                      ? 'This Tyre is currently active'
                      : 'This Tyre is currently inactive'
                    }
                  </Text>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      {
                        backgroundColor: selectedItem?.status === 'ACTIVE' 
                          ? '#EF4444' 
                          : '#22C55E'
                      }
                    ]}
                    onPress={() => {
                      setEditItem(selectedItem);
                      setEditModalVisible(true);
                      setOpenModal(false);
                      bottomSheetRef.current?.close();
                    }}
                  >
                    <Text style={styles.actionButtonText}>
                      {selectedItem?.status === 'ACTIVE' 
                        ? 'In-Active Tyre' 
                        : 'Active Tyre'
                      }
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </BottomSheetScrollView>
          </BottomSheet>
        </>
      )}

      {editModalVisible && (
        <EditTyreType
          visible={editModalVisible}
          item={editItem}
          onClose={() => {
            setEditModalVisible(false);
            setEditItem(null);
          }}
          onSave={() => {
            setEditModalVisible(false);
            setEditItem(null);
            getTyreTypes(); // Refresh the list
          }}
          setLoading={setLoading}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  listContainer: {
    padding: 16,
  },
  card: {
    flex: 1,
    margin: 8,
    padding: 20,
    borderRadius: 12,
    minHeight: 80,
    maxWidth: SCREEN_WIDTH / 2.3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tyreTypeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
    textAlign: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#FFFFFF',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  tractorDetailsContainer: {
    marginBottom: 20,
  },

  tractorTable: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
  },
  tractorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  tractorDimension: {
    fontSize: 14,
    color: '#6B7280',
  },
  tractorRange: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  statusSection: {
    padding: 16,
    borderRadius: 8,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  statusBadgeModal: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  statusMessage: {
    fontSize: 14,
    marginBottom: 16,
  },
  actionButton: {
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  sheetscroll: {
    paddingBottom: 40,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  transparentBackground: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
});

export default TyreTypeTab;