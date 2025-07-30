import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Platform,
  Modal,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import React, {useState, useCallback, useRef, useMemo} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import Loading from '../Loading';
import {PostDataRequest, PutDataRequest} from '../../Utils/APIKit';
import { Dropdown } from 'react-native-element-dropdown';
//import BottomSheet from '../CustomBottomSheet';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
const {width} = Dimensions.get('window');
import {SCREEN_WIDTH, SCREEN_HEIGHT} from '../../Utils/Dimensions';
import {handleApiError} from '../../ErrorScreens/HandleErrors';
import {SvgUri} from 'react-native-svg';

const ProductsTab = ({branchId, companyId}) => {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [openSheet, setOpenSheet] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [showEditSection, setShowEditSection] = useState(false);

  const STATUS = [
    { label: "ACTIVE", value: "ACTIVE" },
    { label: "INACTIVE", value: "INACTIVE" },
  ];

  const bottomSheetRef = useRef(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  // Snap points define the BottomSheet height levels
  const snapPoints = useMemo(() => ['80%', '80%'], []);

  const formatDate = dateString => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  };

  const formatTime = dateString => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getProducts = useCallback(() => {
    if (!branchId || !companyId) return;

    setLoading(true);
    const body = {
      companyId: companyId,
      categoryType: 'bricks',
      branchId: branchId,
    };

    PostDataRequest('products/allForProductsScreenByBranch', body, 'default')
      .then(res => {
        if (res?.status === 200 || res?.status === 201) {
          // Sort products: ACTIVE first, then INACTIVE
          const sortedProducts = [...res.data].sort((a, b) => {
            if (a.productStatus === 'ACTIVE' && b.productStatus !== 'ACTIVE')
              return -1;
            if (a.productStatus !== 'ACTIVE' && b.productStatus === 'ACTIVE')
              return 1;
            return a.productName.localeCompare(b.productName);
          });
          setProducts(sortedProducts);
        }
      })
      .catch(err => {
        handleApiError(err, 'Error fetching order counts');
      })
      .finally(() => setLoading(false));
  }, [branchId, companyId]);

  useFocusEffect(
    useCallback(() => {
      if (branchId && companyId) {
        getProducts();
      }
    }, [branchId, companyId]),
  );
  // Then update the onRefresh function to properly handle the promise
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await getProducts();
    } finally {
      setRefreshing(false);
    }
  }, [getProducts]);

  const renderProductItem = ({item}) => {
    const isActive = item.productStatus === 'ACTIVE';
    const borderColor = isActive ? '#22C55E' : '#EF4444';
    const statusColor = isActive ? '#22C55E' : '#EF4444';
    
    return (
      <TouchableOpacity
        style={[
          styles.productCard,
          { borderLeftColor: borderColor }
        ]}
        onPress={() => {
          setSelectedProduct(item);
          setOpenModal(true);
          bottomSheetRef.current?.expand();
        }}>
        
        <View style={styles.cardHeader}>
          <Text style={styles.productTitle}>{item.productName}</Text>
          <Text style={[styles.statusBadge, { color: statusColor }]}>
            {isActive ? 'Active' : 'In-Active'}
          </Text>
        </View>
        
        <Text style={styles.locationText}>Karimnagar</Text>
        
        <View style={styles.detailsContainer}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Brand Name</Text>
            <Text style={styles.detailValue}>Birla Aercon</Text>
          </View>
          
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Dimension</Text>
            <Text style={styles.detailValue}>3 x 3 x 4</Text>
          </View>
          
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Tyre Type</Text>
            <Text style={styles.detailValue}>6 Tyre</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={renderProductItem}
        keyExtractor={item => item.id || item.productName}
        numColumns={1}
        contentContainerStyle={styles.productGrid}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4A90E2']}
            tintColor={'#4A90E2'}
          />
        }
      />

      {/*---------------------------------Details BottomSheet------------------------------------------------------------*/}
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
              <Text style={styles.modalTitle}>{selectedProduct?.productName?.toUpperCase()}</Text>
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
                <View style={styles.modalContent}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Colloquial Name</Text>
                    <Text style={styles.detailValue}>Karimnagar</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Sub Category</Text>
                    <Text style={styles.detailValue}>Birla Aercon</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Dimension</Text>
                    <Text style={styles.detailValue}>3 x 3 x 4</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tyre Type</Text>
                    <Text style={styles.detailValue}>6 Tyre</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Quantity Range</Text>
                    <Text style={styles.detailValue}>4000-7000</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Price Per Unit (₹)</Text>
                    <Text style={styles.detailValue}>
                      {selectedProduct?.pricePerUnitExclPfCharges}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Last Modified Date</Text>
                    <Text style={styles.detailValue}>
                      {formatDate(selectedProduct?.updatedAt)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Time</Text>
                    <Text style={styles.detailValue}>
                      {formatTime(selectedProduct?.updatedAt)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Modified By</Text>
                    <Text style={styles.detailValue}>
                      {selectedProduct?.updatedBy || '-'}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Created on</Text>
                    <Text style={styles.detailValue}>
                      {formatDate(selectedProduct?.createdAt)}
                    </Text>
                  </View>

                  {/* Brick Status Section */}
                  <View style={[
                    styles.statusSection,
                    {
                      backgroundColor: selectedProduct?.productStatus === 'ACTIVE' 
                        ? '#DCFCE7' 
                        : '#FEE2E2'
                    }
                  ]}>
                    <View style={styles.statusHeader}>
                      <Text style={styles.statusLabel}>Brick Status</Text>
                      <Text style={[
                        styles.statusBadgeModal,
                        {
                          backgroundColor: selectedProduct?.productStatus === 'ACTIVE' 
                            ? '#22C55E' 
                            : '#EF4444'
                        }
                      ]}>
                        {selectedProduct?.productStatus === 'ACTIVE' ? 'Active' : 'In-Active'}
                      </Text>
                    </View>
                    
                    <Text style={[
                      styles.statusMessage,
                      {
                        color: selectedProduct?.productStatus === 'ACTIVE' 
                          ? '#16A34A' 
                          : '#DC2626'
                      }
                    ]}>
                      {selectedProduct?.productStatus === 'ACTIVE' 
                        ? 'This brick is currently active and available for orders'
                        : 'This brick is currently inactive and not available for orders'
                      }
                    </Text>

                    <TouchableOpacity
                      style={[
                        styles.actionButton,
                        {
                          backgroundColor: selectedProduct?.productStatus === 'ACTIVE' 
                            ? '#EF4444' 
                            : '#22C55E'
                        }
                      ]}
                      onPress={() => {
                        setEditStatus(selectedProduct?.productStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
                        setShowEditSection(true);
                      }}
                    >
                      <Text style={styles.actionButtonText}>
                        {selectedProduct?.productStatus === 'ACTIVE' 
                          ? 'In-Active Brick' 
                          : 'Active Brick'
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
                            if (!selectedProduct || !editStatus) return;

                            setLoading(true);
                            try {
                              const changes = {
                                ...selectedProduct,
                                productStatus: editStatus,
                              };

                              const response = await PutDataRequest(`/products/${selectedProduct?.id}`, changes, 'default');
                              
                              if (response?.status === 200 || response?.status === 201) {
                                Toast.show({
                                  type: 'success',
                                  text1: 'Status Updated Successfully'
                                });
                                setShowEditSection(false);
                                bottomSheetRef.current?.close();
                                setOpenModal(false);
                                getProducts(); // Refresh the list
                              } else {
                                throw new Error('Update failed');
                              }
                            } catch (err) {
                              handleApiError(err, 'Error updating product status');
                            } finally {
                              setLoading(false);
                            }
                          }}
                        >
                          <Text style={styles.saveButtonText}>Save</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.cancelButton}
                          onPress={() => {
                            setShowEditSection(false);
                            setEditStatus('');
                          }}
                        >
                          <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Commented out Edit button - uncomment if needed
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => {
                      setModalVisible(true);
                      setOpenSheet("edit");
                      setEditModalVisible(true);
                      setOpenModal(false);
                      bottomSheetRef.current?.close();
                    }}>
                    <Text style={styles.editButtonText}>Edit</Text>
                  </TouchableOpacity>
                  */}
                </View>
              </View>
            </BottomSheetScrollView>
          </BottomSheet>
        </>
      )}

      {/* Remove the separate EditProduct modal since we integrated it */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  productGrid: {
    padding: 16,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  productTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  statusBadge: {
    fontSize: 14,
    fontWeight: '500',
  },
  locationText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  detailsContainer: {
    gap: 8,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  editButton: {
    backgroundColor: '#008080',
    padding: 14,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  statusSection: {
    marginTop: 20,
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
  closeIconWrapper: {
    borderRadius: 25,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },
  closeIcon: {
    fontSize: 25,
    fontWeight: 'bold',
    color: 'black',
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
  cancelButton: {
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

export default ProductsTab;