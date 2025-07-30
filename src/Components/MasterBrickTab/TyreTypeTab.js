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
import {PostDataRequest, PutDataRequest} from '../../Utils/APIKit';
import Loading from '../Loading';
import { Dropdown } from 'react-native-element-dropdown';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import {SCREEN_WIDTH, SCREEN_HEIGHT} from '../../Utils/Dimensions';
import {SvgUri} from 'react-native-svg';

const TyreTypeTab = ({branchId, companyId}) => {
  const [loading, setLoading] = useState(false);
  const [tyreTypes, setTyreTypes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [showEditSection, setShowEditSection] = useState(false);

  const STATUS = [
    { label: "ACTIVE", value: "ACTIVE" },
    { label: "INACTIVE", value: "INACTIVE" },
  ];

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
      categoryType: 'bricks',
      branchId: branchId,
    };
    PostDataRequest('quantity/allQuantitiesBasedOnBranch', body, 'default')
      .then(res => {
        if (res?.status === 200 || res?.status === 201) {
          const sortedData = sortByStatus(res?.data);
          console.log('Tyre Types:', sortedData);
          setTyreTypes(sortedData);
        }
      })
      .catch(err => {
        console.error('Error fetching tyre types:', err);
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, [branchId, companyId]);

  const sortByStatus = data => {
    return [...data].sort((a, b) => {
      if (a.quantityStatus === 'ACTIVE' && b.quantityStatus !== 'ACTIVE') {
        return -1;
      }
      if (a.quantityStatus !== 'ACTIVE' && b.quantityStatus === 'ACTIVE') {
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

  const TyreTypeCard = ({item}) => {
    const isActive = item.quantityStatus === 'ACTIVE';
    return (
      <Pressable
        onPress={() => {
          setSelectedItem(item);
          setModalVisible(true);
          setOpenModal(true);
          setIsSheetOpen(true);
          bottomSheetRef.current?.expand();
        }}
        style={[
          styles.card,
          {
            backgroundColor: isActive ? '#FF6B35' : '#9CA3AF' // Orange for active, gray for inactive
          }
        ]}>
        <Text style={styles.tyreTypeText}>
          {item.quantityValue}
        </Text>
        <Text style={styles.statusText}>
          {item.quantityStatus}
        </Text>
      </Pressable>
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
              <Text style={styles.modalTitle}>Tractor Details</Text>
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
          
                  
                  <View style={styles.tractorTable}>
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
                  </View>
                </View>

                {/* Tyre Type Status Section */}
                <View style={[
                  styles.statusSection,
                  {
                    backgroundColor: selectedItem?.quantityStatus === 'ACTIVE' 
                      ? '#DCFCE7' 
                      : '#FEE2E2'
                  }
                ]}>
                  <View style={styles.statusHeader}>
                    <Text style={styles.statusLabel}>Tyre Type Status</Text>
                    <Text style={[
                      styles.statusBadgeModal,
                      {
                        backgroundColor: selectedItem?.quantityStatus === 'ACTIVE' 
                          ? '#22C55E' 
                          : '#EF4444'
                      }
                    ]}>
                      {selectedItem?.quantityStatus === 'ACTIVE' ? 'Active' : 'In-Active'}
                    </Text>
                  </View>
                  
                  <Text style={[
                    styles.statusMessage,
                    {
                      color: selectedItem?.quantityStatus === 'ACTIVE' 
                        ? '#16A34A' 
                        : '#DC2626'
                    }
                  ]}>
                    {selectedItem?.quantityStatus === 'ACTIVE' 
                      ? 'This Tyre is currently active'
                      : 'This Tyre is currently inactive'
                    }
                  </Text>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      {
                        backgroundColor: selectedItem?.quantityStatus === 'ACTIVE' 
                          ? '#EF4444' 
                          : '#22C55E'
                      }
                    ]}
                    onPress={() => {
                      setEditStatus(selectedItem?.quantityStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
                      setShowEditSection(true);
                    }}
                  >
                    <Text style={styles.actionButtonText}>
                      {selectedItem?.quantityStatus === 'ACTIVE' 
                        ? 'In-Active Tyre' 
                        : 'Active Tyre'
                      }
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Edit Section */}
                {showEditSection && (
                  <View style={styles.editSection}>
                    <Text style={styles.editSectionTitle}>Edit Status</Text>
                    
                    <View style={styles.inputContainer}>
                      <Text style={styles.inputLabel}>Status *</Text>
                      <Dropdown
                        style={styles.dropdown}
                        data={STATUS}
                        maxHeight={300}
                        labelField="label"
                        valueField="value"
                        placeholder="Select Status"
                        value={editStatus}
                        onChange={item => setEditStatus(item.value)}
                        placeholderStyle={styles.dropdownPlaceholder}
                        selectedTextStyle={styles.dropdownSelectedText}
                      />
                    </View>

                    <View style={styles.editButtonContainer}>
                      <TouchableOpacity
                        style={styles.saveButton}
                        onPress={async () => {
                          if (!selectedItem || !editStatus) return;

                          setLoading(true);
                          try {
                            const changes = {
                              id: selectedItem.id,
                              companyId: selectedItem.companyId,
                              branchId: selectedItem.branchId,
                              tyretypeMasterId: selectedItem.tyretypeMasterId,
                              status: editStatus,
                              capacityCft: selectedItem.capacityCft,
                              capacityTon: selectedItem.capacityTon,
                              tyreTypeName: selectedItem.tyreTypeName
                            };

                            const res = await PutDataRequest(`tyreType/${selectedItem.id}`, changes, 'default');
                            
                            if (res?.status === 200 || res?.status === 201) {
                              Toast.show({
                                type: "success",
                                text1: "Status Updated Successfully",
                              });
                              setShowEditSection(false);
                              bottomSheetRef.current?.close();
                              setOpenModal(false);
                              getTyreTypes(); // Refresh the list
                            }
                          } catch (err) {
                            console.error('Update error:', err);
                            handleApiError(err, 'Error updating tyre type status');
                          } finally {
                            setLoading(false);
                          }
                        }}
                      >
                        <Text style={styles.saveButtonText}>Save</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.cancelButtonEdit}
                        onPress={() => {
                          setShowEditSection(false);
                          setEditStatus('');
                        }}
                      >
                        <Text style={styles.cancelButtonTextEdit}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            </BottomSheetScrollView>
          </BottomSheet>
        </>
      )}

      {/* Remove the separate EditQuantity modal since we integrated it */}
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
  editSection: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  editSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 8,
    color: '#666',
  },
  dropdown: {
    height: 50,
    borderColor: '#E5E5E5',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: '#999',
  },
  dropdownSelectedText: {
    fontSize: 16,
    color: '#000',
  },
  editButtonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#008080',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButtonEdit: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
});

export default TyreTypeTab;