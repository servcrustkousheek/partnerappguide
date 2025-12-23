import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ScrollView,
  Dimensions,
  Pressable,
  Image
} from 'react-native';
import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import Toast from 'react-native-toast-message';
import Loading from '../Loading';
import { PostDataRequest } from '../../Utils/APIKit';
import EditProduct from '../EditProduct';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../../Utils/Dimensions';
import { SvgUri } from 'react-native-svg';
import { handleApiError } from '../../ErrorScreens/HandleErrors';

const ProductsTab = ({ branchId, companyId, searchText = '', appliedFilters = {} }) => {

  const { userDetails, BranchesCount } = useSelector(state => state.Auth);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [openSheet, setOpenSheet] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
 
  // for bottomsheet 
  const bottomSheetRef = useRef(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  // Snap points define the BottomSheet height levels
  const snapPoints = useMemo(() => ['80%', '80%'], []);
  const [openModal, setOpenModal] = useState(false);

  // for manager role
  const [userRole, setUserRole] = useState(null);
  const [modalManager, setModalManager] = useState(false);

  useEffect(() => {
    if (userDetails && userDetails["custom:role"]) {
      setUserRole(userDetails["custom:role"]);
    }
    if (userDetails["custom:role"] === "manager") {
      setModalManager(true);
      setModalVisible(true);
    }
  }, [userDetails]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Get the effective unit from filters
  const getEffectiveUnit = () => {
    // If filters specify unit, use that
    if (appliedFilters?.unit) {
      return appliedFilters.unit === 'TON' ? 'TON' : 'CFT';
    }
    return 'CFT';
  };

  // Get the effective status from filters
  const getEffectiveStatus = () => {
    if (appliedFilters?.status) {
      return appliedFilters.status.toUpperCase();
    }
    return 'ACTIVE';
  };

  const getProducts = useCallback(() => {
    if (!branchId || !companyId) return;

    setLoading(true);
    const body = {
      companyId: companyId,
      categoryType: "stoneaggregate",
      branchId: branchId,
    };

    PostDataRequest("products/allForProductsScreenByBranch", body, 'default')
      .then((res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("allForProductsScreenByBranch response :: ", res);
          
          let filteredProducts = [...res.data]
            .filter(product => product.pricePerUnitExclPfCharges !== 0);

          // Apply status filter
          const effectiveStatus = getEffectiveStatus();
          if (effectiveStatus === 'ACTIVE') {
            filteredProducts = filteredProducts.filter(p => p.productStatus === 'ACTIVE');
          } else if (effectiveStatus === 'INACTIVE') {
            filteredProducts = filteredProducts.filter(p => p.productStatus === 'INACTIVE');
          }
          // If status is neither ACTIVE nor INACTIVE, show all (no filter)

          // Apply search filter if searchText exists
          if (searchText && searchText.trim()) {
            filteredProducts = filteredProducts.filter(product =>
              product.productName.toLowerCase().includes(searchText.toLowerCase())
            );
          }

          // Sort by status and name
          filteredProducts.sort((a, b) => {
            if (a.productStatus === 'ACTIVE' && b.productStatus !== 'ACTIVE') return -1;
            if (a.productStatus !== 'ACTIVE' && b.productStatus === 'ACTIVE') return 1;
            return a.productName.localeCompare(b.productName);
          });

          setProducts(filteredProducts);
        }
      })
      .catch((err) => {
        handleApiError(err, 'Error fetching products');
      })
      .finally(() => setLoading(false));
  }, [branchId, companyId, appliedFilters, searchText]);

  useFocusEffect(
    useCallback(() => {
      if (branchId && companyId) {
        getProducts();
      }
    }, [branchId, companyId, appliedFilters, searchText])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await getProducts();
    } finally {
      setRefreshing(false);
    }
  }, [getProducts]);

  const renderProductItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.productCard,
        { backgroundColor: item.productStatus === 'ACTIVE' ? '#FFFFFF' : '#18181840' }
      ]}
      onPress={() => {
        setSelectedProduct(item);
        setOpenModal(true);
        bottomSheetRef.current?.expand();
      }}
    >
      <Text style={styles.productName}>{item.productName}</Text>
      <Text style={styles.productStatus}>{item.productStatus}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.id || item.productName}
        numColumns={2}
        contentContainerStyle={styles.productGrid}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4A90E2']}
            tintColor={'#4A90E2'}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
      />

      {openModal && modalManager && userRole === "manager" ? (
        <EditProduct
          onClose={() => {
            setEditModalVisible(false);
            setModalVisible(false);
            setModalManager(false);
            setOpenModal(false);
          }}
          onConfirm={() => {
            setEditModalVisible(false);
            setModalVisible(false);
            setModalManager(false);
            setOpenModal(false);
            getProducts();
          }}
          changes={{
            ...selectedProduct,
            visibility: editModalVisible,
          }}
          setChanges={(changes) => {
            setSelectedProduct((prev) => ({
              ...prev,
              ...changes,
            }));
          }}
          setLoading={setLoading}
        />
      ) : (
        openModal && (
          <>
            <View style={styles.overlay}>
              <Pressable
                style={styles.transparentBackground}
                onPress={() => {
                  setIsSheetOpen(false);
                  setOpenModal(false);
                  bottomSheetRef.current?.close();
                }} />
            </View>

            <BottomSheet
              ref={bottomSheetRef}
              snapPoints={snapPoints}
              handleComponent={null}
              style={{ paddingHorizontal: 15 }}
              onChange={(index) => {
                if (index === -1) {
                  setOpenModal(false);
                  setIsSheetOpen(false);
                }
              }}>

              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Product Details</Text>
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

              <BottomSheetScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetscroll}>
                <View>
                  <View style={styles.modalContent}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Status</Text>
                      <Text style={styles.detailValue}>{selectedProduct?.productStatus}</Text>
                    </View>
{appliedFilters.unit === 'CFT'?(
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Price Per Unit (₹)</Text>
                      <Text style={styles.detailValue}>{selectedProduct?.pricePerUnitExclPfChargesInCFT}</Text>
                     
                    </View>
)
:
(
    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Price Per Unit (₹)</Text>
                      <Text style={styles.detailValue}>{selectedProduct?.priceInTONs}</Text>
                
                    </View>
)}
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Last Modified Date</Text>
                      <Text style={styles.detailValue}>{formatDate(selectedProduct?.updatedAt)}</Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Time</Text>
                      <Text style={styles.detailValue}>{formatTime(selectedProduct?.updatedAt)}</Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Modified By</Text>
                      <Text style={styles.detailValue}>{selectedProduct?.updatedBy || '-'}</Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Created on</Text>
                      <Text style={styles.detailValue}>{formatDate(selectedProduct?.createdAt)}</Text>
                    </View>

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
                  </View>
                </View>
              </BottomSheetScrollView>
            </BottomSheet>
          </>
        ))}

      {modalVisible && openSheet === "edit" && (
        <EditProduct
          onClose={() => {
            setEditModalVisible(false);
            setModalVisible(false);
            setOpenModal(false);
          }}
          onConfirm={() => {
            setEditModalVisible(false);
            setModalVisible(false);
            setOpenModal(false);
            getProducts();
          }}
          changes={{
            ...selectedProduct,
            visibility: editModalVisible
          }}
          setChanges={(changes) => {
            setSelectedProduct(prev => ({
              ...prev,
              ...changes
            }));
          }}
          setLoading={setLoading}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  productGrid: {
    padding: 8
  },
  productCard: {
    flex: 1,
    margin: 8,
    padding: 20,
    borderRadius: 12,
    minHeight: 80,
    maxWidth: SCREEN_WIDTH / 2.3,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8
  },
  productStatus: {
    fontSize: 14,
    color: 'black'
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
    borderBottomColor: '#E5E5E5'
  },
  detailLabel: {
    fontSize: 14,
    color: '#666'
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500'
  },
  editButton: {
    backgroundColor: '#008080',
    padding: 14,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center'
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600'
  },
  sheetscroll: {
    paddingBottom: 40,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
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
  closeIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
});

export default ProductsTab;