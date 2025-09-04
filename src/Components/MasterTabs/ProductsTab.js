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

const ProductsTab = ({ branchId, companyId }) => {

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

  console.log("userdetails", userDetails);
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

  }, [openModal, modalManager, modalVisible]);
  console.log("role of the user", userRole);

//-------------------end --------------------------

  // const handleApiError = (error) => {
  //   if (error.response) {
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error',
  //       text2: error.response.data.errorMessage || 'Something went wrong',
  //     });
  //   } else {
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Network Error',
  //       text2: 'Please check your internet connection',
  //     });
  //   }
  // };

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
          // Filter out products with price 0 and sort the remaining ones
          const filteredAndSortedProducts = [...res.data]
            .filter(product => product.pricePerUnitExclPfCharges !== 0)
            .sort((a, b) => {
              if (a.productStatus === 'ACTIVE' && b.productStatus !== 'ACTIVE') return -1;
              if (a.productStatus !== 'ACTIVE' && b.productStatus === 'ACTIVE') return 1;
              return a.productName.localeCompare(b.productName);
            });
          setProducts(filteredAndSortedProducts);
        }
      })
      .catch((err) => {
        handleApiError(err, 'Error fetching order counts');
      })
      .finally(() => setLoading(false));
  }, [branchId, companyId]);

  useFocusEffect(
    useCallback(() => {
      if (branchId && companyId) {
        getProducts();
      }
    }, [branchId, companyId])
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
        // setModalVisible(true);
        bottomSheetRef.current?.expand(); // Open the BottomSheet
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
      />

      {openModal && modalManager && userRole === "manager" ? (
        <EditProduct
          onClose={() => {
            setEditModalVisible(false);
            setModalVisible(false);
            setModalManager(false);
            setOpenModal(false); // Ensure modal closes completely

          }}
          onConfirm={() => {
            setEditModalVisible(false);
            setModalVisible(false);
            setModalManager(false);
            setOpenModal(false); // Ensure modal closes completely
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
              // index={1}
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


                {/* add this to code */}
                <View>
                  <View style={styles.modalContent}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Status</Text>
                      <Text style={styles.detailValue}>{selectedProduct?.productStatus}</Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Price Per Unit (₹)</Text>
                      <Text style={styles.detailValue}>{selectedProduct?.pricePerUnitExclPfCharges}</Text>
                    </View>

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
            setOpenModal(false); // Ensure complete closure
          }}
          onConfirm={() => {
            setEditModalVisible(false);
            setModalVisible(false);
            setOpenModal(false); // Ensure complete closure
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
    // paddingHorizontal: 15,
    paddingBottom: 40,
    // backgroundColor:"green"
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent overlay
    justifyContent: "flex-end", // Ensures BottomSheet stays at the bottom
  },
  transparentBackground: {
    flex: 1, // Takes full space above the BottomSheet
  },
  closeIconWrapper: {
    // width: 50,
    // height: 50,
    borderRadius: 25,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    // backgroundColor: 'white',
  },
  closeIcon: {
    fontSize: 25,
    fontWeight: 'bold',
    color: 'white',
    color: "black"
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    // backgroundColor: "red"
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
});

export default ProductsTab;