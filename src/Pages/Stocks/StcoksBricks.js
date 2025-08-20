import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  TextInput,
  KeyboardAvoidingView,
  Pressable,
  RefreshControl,
  FlatList,
} from 'react-native';
import React, {useEffect, useState, useRef, useMemo, useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';

import {GetDataRequest, PostDataRequest} from '../../Utils/APIKit';
import {GetBranchesList} from '../../Redux/slices/DashboardSlice';
import {Dropdown} from 'react-native-element-dropdown';
import {StyleSheet} from 'react-native';
import {handleApiError} from '../../ErrorScreens/HandleErrors';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import {SCREEN_HEIGHT, SCREEN_WIDTH} from '../../Utils/Dimensions';
import {Alert} from 'react-native';
import Loading from '../../Components/Loading';
import {SvgUri} from 'react-native-svg';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
const StcoksBricks = () => {
  const {userDetails, BranchesCount} = useSelector(state => state.Auth);
  const {branchesList} = useSelector(state => state.Dash);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stocks, setStocks] = useState({bool: true, value: null});
  const [isAdmin, setIsAdmin] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState('UNIT');

  const [showModal, setShowModal] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [openSheet, setOpenSheet] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');
  const [products, setProducts] = useState([]);

  // New state variables for subcategories and dimensions
  const [subcategories, setSubcategories] = useState([]);
  const [dimensions, setDimensions] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [selectedDimension, setSelectedDimension] = useState(null);
  const [hasSubcategories, setHasSubcategories] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  const dispatch = useDispatch();

  //----------------bottomsheet--------------
  const bottomSheetRef = useRef(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  // Snap points define the BottomSheet height levels
  const snapPoints = useMemo(() => ['80%', '80%'], []);

  // Update the onRefresh callback:
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    let body = {
      companyId: userDetails?.['custom:companyId'],
      categoryType: 'bricks',

      branchId: isAdmin ? selectedBranch : defaultBranchId,
    };

    PostDataRequest('inventory/inventoryDetails', body, 'default')
      .then(async res => {
        if (res?.status === 200 || res?.status === 201) {
          const sortedData = res.data.sort((a, b) => {
            if (a.status === 'ACTIVE' && b.status !== 'ACTIVE') return -1;
            if (a.status !== 'ACTIVE' && b.status === 'ACTIVE') return 1;
            return a.productName.localeCompare(b.productName);
          });
          setStocks({bool: false, value: sortedData});
        } else {
          console.error(new Error('Unexpected response from server'));
        }
      })
      .catch(err => {
        console.error(err?.status);
        handleApiError(err);
        console.error(err);
      })
      .finally(() => {
        setRefreshing(false);
      });
  }, [selectedBranch, isAdmin, defaultBranchId, userDetails]);

  useEffect(() => {
    const userRole = userDetails?.['custom:role']?.toLowerCase();
    const stockCompanyId = userDetails?.['custom:companyId'];
    console.log('123 : ', BranchesCount?.[0]?.branchesCount);

    if (userRole === 'admin') {
      setIsAdmin(true);

      if (BranchesCount?.[0]?.branchesCount > 1) {
        dispatch(
          GetBranchesList(
            `companybranches/getBranches/${stockCompanyId}`,
            null,
            'onboard',
          ),
        );
        setShowDropdown(true);
      } else {
        // Admin with single branch
        const singleBranchId = BranchesCount?.[0]?.branchId;
        setDefaultBranchId(singleBranchId);
        setSelectedBranch(singleBranchId);
        // getStock(); // Fetch stock for single branch
      }
    } else if (userRole === 'manager') {
      // Manager role
      setIsAdmin(false);
      const managerBranchId = userDetails?.['custom:branchId'];
      setDefaultBranchId(managerBranchId);
      setSelectedBranch(managerBranchId);
      // getStock(); // Fetch stock for manager's branch
    }
  }, [userDetails, BranchesCount]);
  // Add a new useEffect to watch for selectedBranch changes
  useEffect(() => {
    if (selectedBranch) {
      getStock();
    }
  }, [selectedBranch]);

  const getStock = () => {
    return new Promise(() => {
      setLoading(true);
      const body = {
        companyId: userDetails?.['custom:companyId'],
        categoryType: 'bricks',
        branchId: isAdmin ? selectedBranch : defaultBranchId,
      };
      console.log('stock body :', body);

      PostDataRequest('inventory/inventoryDetails', body, 'default')
        .then(async res => {
          setLoading(false);
          console.log('stocks api data:', res);
          if (res?.status === 200 || res?.status === 201) {
            // console.log("stocks api data:", res)
            // Sort the data before setting it to state
            const sortedData = res.data.sort((a, b) => {
              // Sort by status (ACTIVE first)
              if (a.status === 'ACTIVE' && b.status !== 'ACTIVE') return -1;
              if (a.status !== 'ACTIVE' && b.status === 'ACTIVE') return 1;
              // If status is the same, sort by product name
              return a.productName.localeCompare(b.productName);
            });
            setStocks({bool: false, value: sortedData});
          } else {
            console.error(new Error('Unexpected response from server'));
          }
        })
        .catch(err => {
          setLoading(false);
          console.error(err?.status);
          handleApiError(err);
          console.error(err);
        });
    });
  };

  const getProducts = () => {
    let body = {
      companyId: userDetails?.['custom:companyId'],
      categoryType: 'bricks',
      branchId: isAdmin ? selectedBranch : defaultBranchId,
    };

    PostDataRequest('products/allForProductsScreenByBranch', body, 'default')
      .then(async res => {
        if (res?.status === 200 || res?.status === 201) {
          console.log('stock brick', res);
          setProducts(res.data.filter(r => r?.productStatus === 'ACTIVE'));
        }
      })
      .catch(err => {
        handleApiError(err);
        console.error(err);
      });
  };

  const Subcategories = () => {
    let body = {
      companyId: userDetails?.['custom:companyId'],
      // categoryType: "bricks",
      branchId: isAdmin ? selectedBranch : defaultBranchId,
    };

    PostDataRequest(
      'productSubcategories/allProductSubcategoriesByBranch',
      body,
      'default',
    )
      .then(async res => {
        if (res?.status === 200 || res?.status === 201) {
          console.log('Subcategories brick', res.data);
          setSubcategories(res.data);
        }
      })
      .catch(err => {
        handleApiError(err);
        console.error(err);
      });
  };

  const Dimensions = () => {
    let body = {
      companyId: userDetails?.['custom:companyId'],
      // categoryType: "bricks",
      branchId: isAdmin ? selectedBranch : defaultBranchId,
    };

    PostDataRequest(
      'subCategoryDimensions/allSubCategoriesDimensionsByBranch',
      body,
      'default',
    )
      .then(async res => {
        if (res?.status === 200 || res?.status === 201) {
          console.log('Dimensions brick', res);
          setDimensions(res.data);
        }
      })
      .catch(err => {
        handleApiError(err);
        console.error(err);
      });
  };

  const addStock = () => {
    if (!selectedProduct) {
      setError('Please select a product');
      setOpenModal(true);
      bottomSheetRef.current?.expand(); // Open the BottomSheet
      return;
    }
    // Get the selected product data
    const selectedProductData = products.find(
      p => p.productMasterId === selectedProduct,
    );
    const requiresSubcategories =
      selectedProductData?.subCategoryExists === 'yes';

    // Validate subcategory only if required
    if (requiresSubcategories && !selectedSubcategory) {
      setError('Please select a subcategory');
      setOpenModal(true);
      bottomSheetRef.current?.expand(); // Open the BottomSheet
      return;
    }

    if (!selectedDimension) {
      setError('Please select dimensions');
      setOpenModal(true);
      bottomSheetRef.current?.expand(); // Open the BottomSheet
      return;
    }
    if (!quantity) {
      setError('Please enter quantity');
      setOpenModal(true);
      bottomSheetRef.current?.expand(); // Open the BottomSheet
      return;
    }

    if (isNaN(quantity)) {
      setError('Please enter only a number');
      setOpenModal(true);
      bottomSheetRef.current?.expand(); // Open the BottomSheet
      return;
    }

    const numQuantity = Number(quantity);
    if (numQuantity <= 0 || numQuantity >= 100000) {
      setError('Please enter a valid number between 0 and 100000');
      setOpenModal(true);
      return;
    }

    // Check decimal places
    const decimalParts = quantity.toString().split('.');
    if (decimalParts.length > 1 && decimalParts[1].length > 2) {
      setError('Maximum 2 decimal places allowed');
      setOpenModal(true);
      bottomSheetRef.current?.expand(); // Open the BottomSheet
      return;
    }

    // Check whole number length
    if (decimalParts[0].length > 5) {
      setError('Maximum 5 digits allowed before decimal');
      setOpenModal(true);
      bottomSheetRef.current?.expand(); // Open the BottomSheet
      return;
    }

    setError('');
    setOpenModal(false);
    bottomSheetRef.current?.close(); // Open the BottomSheet
    setLoading(true);
    // {loading && <Loading />}
    const requestBody = {
      companyId: userDetails?.['custom:companyId'],
      branchId: isAdmin ? selectedBranch : defaultBranchId,
      productId: selectedProduct,
      categoryType: 'bricks',
      productionStock: Number(quantity).toFixed(2),
      productionType: 'MANUALPRODUCTION',
      dimensionMasterId: selectedDimension, // Always include dimension
    };

    // Only add subcategory if required
    if (requiresSubcategories) {
      requestBody.subcategoryMasterId = selectedSubcategory;
    }

    // {
    //   companyId: userDetails?.["custom:companyId"],
    //   branchId: isAdmin ? selectedBranch : defaultBranchId,
    //   productId: selectedProduct,
    //   categoryType: "bricks",
    //   productionStock: Number(quantity).toFixed(2),
    //   productionType: "MANUALPRODUCTION",
    //   subcategoryMasterId: selectedSubcategory,
    //   dimensionMasterId: selectedDimension,
    // }

    PostDataRequest('production/create', requestBody, 'default')
      .then(async res => {
        if (res?.status === 200 || res?.status === 201) {
          //           // added popup message
          console.log('save stocke data :', res);
          // Alert.alert("Success", "Stock has been added successfully!", [{ text: "OK" }]);
          setLoading(true);
          setShowModal(false);
          setOpenModal(false);
          setSelectedProduct(null);
          setSelectedProduct(null);
          setSelectedSubcategory(null);
          setSelectedDimension(null);
          setQuantity('');
          getStock(); // Refresh stock data
          bottomSheetRef.current?.close(); // Open the BottomSheet

          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: 'Stock has been added successfully!',
          });
        }
      })
      .catch(err => {
        handleApiError(err);
        console.error(err);
        Toast.show({
          type: 'error',
          text1: err,
          text2: '"Failed to add stock. Please try again."',
        });
        // Alert.alert("Error", "Failed to add stock. Please try again.", [{ text: "OK" }]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Transform branches data for dropdown
  const branchesData =
    branchesList?.map(branch => ({
      label: branch.branchName,
      value: branch.id,
    })) || [];

  const renderStockItem = item => {
    const stockValue =
      selectedUnit === 'UNIT' ? item.manualStockInCft : item.manualStock;

    const backgroundColor = item.status === 'ACTIVE' ? '#08776E' : 'white';
    const textColor = item.status === 'ACTIVE' ? 'white' : '#333';

    return (
      <View style={[styles.stockCard, {backgroundColor}]}>
        <Text style={[styles.productName, {color: textColor}]}>
          {item.productName}
        </Text>
        <Text style={[styles.subproductName, {color: textColor}]}>
          {item.subcategoryName}
        </Text>
        <Text style={[styles.subproductName, {color: textColor}]}>
          {item.dimensionValue}
        </Text>
        <Text style={[styles.stockValue, {color: textColor}]}>
          {stockValue?.toFixed(0) || 0} {selectedUnit.toLowerCase()}
        </Text>
      </View>
    );
  };

  const renderStockGrid = () => {
    if (!stocks.value) return null;
    return (
      <View style={styles.scrollContainer}>
        <View style={styles.container}>
          <View style={styles.headerContainer}>
            <Text style={styles.headerTitle}>
              All Products - {stocks.value.length}
            </Text>
            <View style={styles.unitToggle}>
              <TouchableOpacity
                style={[
                  styles.unitButton,
                  selectedUnit === 'UNIT' && styles.selectedUnit,
                ]}
                onPress={() => setSelectedUnit('UNIT')}>
                <Text
                  style={
                    selectedUnit === 'UNIT'
                      ? styles.selectedUnitText
                      : styles.unitText
                  }>
                  UNIT
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.unitButton,
                  selectedUnit === 'BUNDLE' && styles.selectedUnit,
                ]}
                //onPress={() => setSelectedUnit('BUNDLE')}
              >
                <Text
                  style={
                    selectedUnit === 'BUNDLE'
                      ? styles.selectedUnitText
                      : styles.unitText
                  }>
                  BUNDLE
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                getProducts();
                //Subcategories();
                Dimensions();

                // setShowModal(true);
                setOpenModal(true);
                setOpenSheet('AddStock');
                bottomSheetRef.current?.expand(); // Open the BottomSheet
              }}>
              <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={stocks.value}
            renderItem={({item}) => (
              <View style={styles.gridItem}>{renderStockItem(item)}</View>
            )}
            keyExtractor={item => item.id.toString()}
            numColumns={2}
            initialNumToRender={10}
            maxToRenderPerBatch={5}
            windowSize={10}
            removeClippedSubviews={true}
            getItemLayout={(data, index) => ({
              length: 116, // 100 height + 16 marginBottom
              offset: 116 * Math.floor(index / 2),
              index,
            })}
            contentContainerStyle={{paddingBottom: 120}}
            columnWrapperStyle={{
              justifyContent: 'space-between',
              paddingHorizontal: 0, // Match original layout
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#08776E']}
                tintColor="#08776E"
              />
            }
          />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={['#FFFFFF', '#FFBBAD']} style={styles.safeArea}>
        {/* <ImageBackground
        source={{ uri: 'bricksbg' }}
        style={{ width: '100%', height: '100%' }}
        resizeMode="stretch"
      > */}
        {loading && <Loading />}
        {showDropdown && branchesData.length > 0 && (
          <View style={styles.dropdownContainer}>
            <Dropdown
              style={styles.dropdown}
              data={branchesData}
              labelField="label"
              valueField="value"
              placeholder="Select Branch"
              value={selectedBranch}
              onChange={item => {
                setSelectedBranch(item.value);
                //getStock(); // Fetch stock when branch is selected
              }}
            />
          </View>
        )}

        {showDropdown && !selectedBranch ? (
          <Text style={styles.messageText}>
            Please select a branch to view stock data
          </Text>
        ) : (
          renderStockGrid()
        )}
      </LinearGradient>
      {/* </ImageBackground> */}

      {/*--------------------------------------------bottom sheet section------------------------------------- */}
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
              <Text style={styles.modalTitle}>Add Manual Stock</Text>
              {/* <TouchableOpacity
                onPress={() => {
                  setIsSheetOpen(false);
                  bottomSheetRef.current?.close();
                }}>
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/cancelblack.svg'
                  }

                  height={32}
                  width={32}
                />
              </TouchableOpacity> */}
            </View>

            <BottomSheetScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetscroll}>
              {/* add this to code */}
              <View
                style={{
                  paddingHorizontal: 5,
                  backgroundColor: 'transparent',
                  paddingBottom: 50,
                }}>
                <Text style={modalStyles.label}>Select a product *</Text>
                <Dropdown
                  style={[
                    modalStyles.dropdown,
                    {
                      borderWidth: 1.5,
                      borderColor: '#4E4B6659',
                      borderRadius: 25,
                    },
                  ]}
                  data={products.map(product => ({
                    label: product.productName,
                    value: product.productMasterId,
                  }))}
                  labelField="label"
                  valueField="value"
                  placeholder="Select product"
                  value={selectedProduct}
                  onChange={item => {
                    setSelectedProduct(item.value);
                    const selectedProductData = products.find(
                      p => p.productMasterId === item.value,
                    );
                    setHasSubcategories(
                      selectedProductData?.subCategoryExists === 'yes',
                    );
                    if (selectedProductData?.subCategoryExists === 'yes') {
                      GetDataRequest(
                        `productSubcategoryMaster/allProductSubcategoryMasters/${item.value}`,
                        null,
                        'default',
                      )
                        .then(async res => {
                          if (res?.status === 200 || res?.status === 201) {
                            setSubcategories(res.data);
                          }
                        })
                        .catch(err => {
                          handleApiError(err);
                          console.error(err);
                        });
                    } else {
                      setSelectedSubcategory(null);
                    }
                    setError('');
                  }}
                />

                {hasSubcategories && (
                  <>
                    <Text style={modalStyles.label}>Select Subcategory *</Text>
                    <Dropdown
                      style={[
                        modalStyles.dropdown,
                        {
                          borderWidth: 1.5,
                          borderColor: '#4E4B6659',
                          borderRadius: 25,
                        },
                      ]}
                      data={subcategories.map(sub => ({
                        label: sub.subcategoryName,
                        value: sub.id,
                      }))}
                      labelField="label"
                      valueField="value"
                      placeholder="Select subcategory"
                      value={selectedSubcategory}
                      onChange={item => {
                        setSelectedSubcategory(item.value);
                        setError('');
                      }}
                    />
                  </>
                )}

                <Text style={modalStyles.label}>Select Dimensions *</Text>
                <Dropdown
                  style={[
                    modalStyles.dropdown,
                    {
                      borderWidth: 1.5,
                      borderColor: '#4E4B6659',
                      borderRadius: 25,
                    },
                  ]}
                  data={dimensions
                    .filter(dim => dim.dimensionStatus === 'ACTIVE')
                    .map(dim => ({
                      label: dim.dimensionValue,
                      value: dim.dimensionMasterId,
                    }))}
                  labelField="label"
                  valueField="value"
                  placeholder="Select dimensions"
                  value={selectedDimension}
                  onChange={item => {
                    setSelectedDimension(item.value);
                    setError('');
                  }}
                />

                <Text style={modalStyles.label}>Quantity (In BUNDLE) *</Text>
                <TextInput
                  style={[
                    modalStyles.input,
                    {
                      borderWidth: 1.5,
                      borderColor: '#4E4B6659',
                      borderRadius: 25,
                    },
                  ]}
                  value={quantity}
                  onChangeText={v => {
                    setError('');
                    const sanitizedValue = v.replace(/[^0-9.]/g, '');
                    const parts = sanitizedValue.split('.');
                    let validValue = sanitizedValue;

                    if (parts[0]) {
                      parts[0] = parts[0].slice(0, 5);
                    }

                    if (parts.length > 1) {
                      parts[1] = parts[1].slice(0, 2);
                      validValue = `${parts[0]}.${parts[1]}`;
                    }

                    if (
                      validValue === '' ||
                      /^\d{1,5}(\.\d{0,2})?$/.test(validValue)
                    ) {
                      setQuantity(validValue);
                    }
                  }}
                  keyboardType="numeric"
                  placeholder="Enter quantity"
                />

                {error ? (
                  <Text style={modalStyles.errorText}>{error}</Text>
                ) : null}

                <TouchableOpacity
                  style={modalStyles.saveButton}
                  onPress={() => {
                    addStock();
                  }}>
                  <Text style={modalStyles.saveButtonText}>SAVE</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[modalStyles.closeButton, {marginBottom: 20}]}
                  onPress={() => {
                    setOpenModal(false);
                    setSelectedProduct(null);
                    setSelectedSubcategory(null);
                    setSelectedDimension(null);
                    setQuantity('');
                    setError('');
                  }}>
                  <Text style={modalStyles.closeButtonText}>CLOSE</Text>
                </TouchableOpacity>
              </View>
            </BottomSheetScrollView>
          </BottomSheet>
        </>
      )}
    </SafeAreaView>
  );
};

// Updated modal styles
const modalStyles = StyleSheet.create({
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  closeIconContainer: {
    position: 'absolute',
    right: 10,
    top: 10,
    zIndex: 1,
  },
  closeIcon: {
    fontSize: 24,
    color: '#000',
    padding: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 24,
    color: '#000',
    textAlign: 'left',
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    // color: '#666',
    color: '#4E4B66',
  },
  dropdown: {
    height: 48,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  input: {
    height: 48,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    color: '#000',
    padding: 12,
    marginBottom: 24,
  },
  errorText: {
    color: 'red',
    marginBottom: 16,
    fontSize: 12,
  },
  saveButton: {
    backgroundColor: '#00C853',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: 'red',
    borderRadius: 10,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
});
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
  },
  scrollContainer: {
    // flex: 1,
  },
  container: {
    padding: 16,
    paddingBottom: 150, // Add padding at bottom for better scrolling
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: '#E5E5E5',
    borderRadius: 4,
  },
  unitButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  selectedUnit: {
    backgroundColor: '#007D75',
  },
  unitText: {
    color: '#333',
  },
  selectedUnitText: {
    color: 'white',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: 16,
  },
  stockCard: {
    padding: 16,
    borderRadius: 8,
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    flexWrap: 'wrap',
  },
  subproductName: {
    paddingVertical: 5,
    fontSize: 16,
    flexWrap: 'wrap',
  },
  stockValue: {
    fontSize: 14,
    paddingVertical: 5,
  },
  dropdownContainer: {
    padding: 16,
  },
  dropdown: {
    height: 50,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1.5,
    borderColor: 'gray',
    // shadowColor: '#000',
    // shadowOffset: {
    //   width: 0,
    //   height: 1,
    // },
    // shadowOpacity: 0.2,
    // shadowRadius: 1.41,
    // elevation: 2,
  },
  messageText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 5,
    backgroundColor: '#08776E',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: 24,
  },
  sheetscroll: {
    // paddingHorizontal: 15,
    paddingBottom: 40,
    // backgroundColor:"green"
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent overlay
    justifyContent: 'flex-end', // Ensures BottomSheet stays at the bottom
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
    color: 'black',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    // borderBottomWidth: 1,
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

export default StcoksBricks;
