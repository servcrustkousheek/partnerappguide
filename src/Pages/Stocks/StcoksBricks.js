import { View, Text, ImageBackground, TouchableOpacity, ScrollView, SafeAreaView, TextInput, KeyboardAvoidingView, Pressable, RefreshControl, FlatList } from 'react-native';
import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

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

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginatedStocks, setPaginatedStocks] = useState([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const ITEMS_PER_PAGE = 10; // Adjust this number based on your needs

  // New state variables for brands
const [brands, setBrands] = useState([]);
const [selectedBrand, setSelectedBrand] = useState(null);

  const dispatch = useDispatch();

  //----------------bottomsheet--------------
  const bottomSheetRef = useRef(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  // Snap points define the BottomSheet height levels
  const snapPoints = useMemo(() => ['80%', '80%'], []);

  // Pagination helper function
  const paginateData = useCallback((data, page = 1) => {
    if (!data || !Array.isArray(data)) return [];
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return data.slice(startIndex, endIndex);
  }, []);

  // Update pagination when stocks change
  useEffect(() => {
    if (stocks.value) {
      const totalPages = Math.ceil(stocks.value.length / ITEMS_PER_PAGE);
      setTotalPages(totalPages);
      setCurrentPage(1);
      setPaginatedStocks(paginateData(stocks.value, 1));
    }
  }, [stocks.value, paginateData]);

  // Load more data for pagination
  const loadMoreData = useCallback(() => {
    if (currentPage < totalPages && !loadingMore) {
      setLoadingMore(true);
      const nextPage = currentPage + 1;
      const newData = paginateData(stocks.value, nextPage);
      
      // Add new data to existing paginated stocks
      setPaginatedStocks(prev => [...prev, ...newData]);
      setCurrentPage(nextPage);
      setLoadingMore(false);
    }
  }, [currentPage, totalPages, loadingMore, stocks.value, paginateData]);

  // Update the onRefresh callback:
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setCurrentPage(1); // Reset pagination
    let body = {
      companyId: userDetails?.["custom:companyId"],
      categoryType: "bricks",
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
      }
    } else if (userRole === 'manager') {
      // Manager role
      setIsAdmin(false);
      const managerBranchId = userDetails?.['custom:branchId'];
      setDefaultBranchId(managerBranchId);
      setSelectedBranch(managerBranchId);
    }
  }, [userDetails, BranchesCount]);

  // Add a new useEffect to watch for selectedBranch changes
  useEffect(() => {
    if (selectedBranch) {
      getStock();
    }
  }, [selectedBranch]);

 const getStock = () => {
  return new Promise((resolve, reject) => {
    setLoading(true);
    setCurrentPage(1); // Reset pagination when getting new stock data
    const body = {
      companyId: userDetails?.["custom:companyId"],
      categoryType: "bricks",
      branchId: isAdmin ? selectedBranch : defaultBranchId,
    };
    console.log("stock body :", body)

    PostDataRequest("inventory/inventoryDetails", body, 'default')
      .then(async (res) => {
        setLoading(false);
        console.log("stocks api data:", res)
        if (res?.status === 200 || res?.status === 201) {
          // Sort the data before setting it to state
          const sortedData = res.data.sort((a, b) => {
            // Sort by status (ACTIVE first)
            if (a.status === 'ACTIVE' && b.status !== 'ACTIVE') return -1;
            if (a.status !== 'ACTIVE' && b.status === 'ACTIVE') return 1;
            // If status is the same, sort by product name
            return a.productName.localeCompare(b.productName);
          });
          setStocks({ bool: false, value: sortedData });
          resolve(res);
        } else {
          console.error(new Error("Unexpected response from server"));
          reject(new Error("Unexpected response from server"));
        }
      })
      .catch((err) => {
        setLoading(false);
        console.error(err?.status);
        handleApiError(err);
        console.error(err);
        reject(err);
      });
  });
};

  const getProducts = () => {
    let body = {
      companyId: userDetails?.["custom:companyId"],
      branchId: isAdmin ? selectedBranch : defaultBranchId,
    };

    PostDataRequest("productCatalogue/fetchProductMastersForStockScreen", body, 'default')
      .then(async (res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("stock brick", res)
          setProducts(res.data);
        }
      })
      .catch(err => {
        handleApiError(err);
        console.error(err);
      });
  };

    // Updated function to fetch subcategories using the new API
  const fetchSubcategories = (productMasterId) => {
    let body = {
      companyId: userDetails?.["custom:companyId"],
      branchId: isAdmin ? selectedBranch : defaultBranchId,
      productMasterId: productMasterId
    };
console.log("SubCategories body ::",body)
    PostDataRequest("productCatalogue/fetchProductSubcategoryMastersForStockScreen", body, 'default')
      .then(async (res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log('Subcategories brick', res.data);
          setSubcategories(res.data);
              
          // Check if there are meaningful subcategories (not just "-" values)
          const hasValidSubcategories = res.data.some(sub => 
            sub.subcategoryMasterId && 
            sub.colloquialName);
          
          setHasSubcategories(hasValidSubcategories);
          
        }
      })
      .catch(err => {
        handleApiError(err);
        console.error("Error fetching subcategories:", err);
      });
  };

 // Updated function to fetch dimensions using the new API
  const fetchDimensions = (productMasterId) => {
    let body = {
      companyId: userDetails?.["custom:companyId"],
      branchId: isAdmin ? selectedBranch : defaultBranchId,
      productMasterId: productMasterId
    };

    PostDataRequest("productCatalogue/fetchDimensionMastersForStockScreen", body, 'default')
      .then(async (res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("Dimensions brick", res.data)
          setDimensions(res.data);
        }
      })
      .catch(err => {
        handleApiError(err);
        console.error("Error fetching dimensions:", err);
      });
  };
  
const fetchBrands = (productId, subcategoryId, dimensionId) => {
  let body = {
    companyId: userDetails?.["custom:companyId"],
    branchId: isAdmin ? selectedBranch : defaultBranchId,
    productMasterId: productId,
    subcategoryMasterId:  subcategoryId === "-" ? null :subcategoryId || null, // Always include, null if not selected
    dimensionMasterId: dimensionId,
  };

  console.log("Fetching brands with body:", body);

  PostDataRequest("productCatalogue/fetchBrands", body, 'default')
    .then(async (res) => {
      if (res?.status === 200 || res?.status === 201) {
        console.log("Brands API response:", res.data);
        // Filter out null values and create brand options
       const brandOptions = res.data
          .filter(brand => brand !== null)
          .map((brand, index) => ({ 
            label: brand, 
            value: brand 
          }));
        setBrands(brandOptions);
      }
    })
    .catch((err) => {
      handleApiError(err);
      console.error("Error fetching brands:", err);
    });
};

  const addStock = () => {
    if (!selectedProduct) {
      setError('Please select a product');
      setOpenModal(true);
      bottomSheetRef.current?.expand();
      return;
    }

    const selectedProductData = products.find(p => p.productMasterId === selectedProduct);
    const requiresSubcategories = selectedProductData?.subCategoryExists === 'yes';

    if (requiresSubcategories && !selectedSubcategory) {
      setError('Please select a subcategory');
      setOpenModal(true);
      bottomSheetRef.current?.expand();
      return;
    }

    if (!selectedDimension) {
      setError('Please select dimensions');
      setOpenModal(true);
      bottomSheetRef.current?.expand();
      return;
    }
      // Brand validation - only if brands are available
  if (brands.length > 0 && !selectedBrand) {
    setError("Please select a brand");
    setOpenModal(true);
    bottomSheetRef.current?.expand();
    return;
  }

    if (!quantity) {
      setError('Please enter quantity');
      setOpenModal(true);
      bottomSheetRef.current?.expand();
      return;
    }

    if (isNaN(quantity)) {
      setError('Please enter only a number');
      setOpenModal(true);
      bottomSheetRef.current?.expand();
      return;
    }

    const numQuantity = Number(quantity);
    if (numQuantity <= 0 || numQuantity >= 100000) {
      setError('Please enter a valid number between 0 and 100000');
      setOpenModal(true);
      return;
    }

    const decimalParts = quantity.toString().split('.');
    if (decimalParts.length > 1 && decimalParts[1].length > 2) {
      setError('Maximum 2 decimal places allowed');
      setOpenModal(true);
      bottomSheetRef.current?.expand();
      return;
    }

    if (decimalParts[0].length > 5) {
      setError('Maximum 5 digits allowed before decimal');
      setOpenModal(true);
      bottomSheetRef.current?.expand();
      return;
    }

    setError('');
    setOpenModal(false);
    bottomSheetRef.current?.close();
    setLoading(true);

    const requestBody = {
      companyId: userDetails?.['custom:companyId'],
      branchId: isAdmin ? selectedBranch : defaultBranchId,
      categoryType: "bricks",
      productId: selectedProduct,
      manualStock: Number(quantity).toFixed(2),
      subcategoryDimensionsMasterId: selectedDimension,
      subcategoryMasterId: selectedSubcategory === "-" ? null : selectedSubcategory || null,

      
    };

     // Add brand to request body if selected
  if (selectedBrand) {
    requestBody.brand = selectedBrand === "-" ? null :selectedBrand;
  }

  console.log("add Stuck ",requestBody);

    PostDataRequest("inventory/addManualStock", requestBody, 'default')
      .then(async (res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("save stocke data :", res)
          setLoading(true)
          setShowModal(false);
          setOpenModal(false);
          setSelectedProduct(null);
          setSelectedSubcategory(null);
          setSelectedDimension(null);
           setSelectedBrand(null); // Reset brand selection
           setBrands([]); // Clear brands array
          setQuantity('');
          getStock();
          bottomSheetRef.current?.close();

          Toast.show({
            type: 'success',
            text1: "Success",
            text2: "Stock has been added successfully!",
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
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Transform branches data for dropdown
  const branchesData =
    branchesList
     ?.filter(branch => branch.categoryType === "bricks")
    ?.map(branch => ({
      label: branch.branchName,
      value: branch.id,
    })) || [];

  const renderStockItem = ({ item }) => {
    const stockValue = selectedUnit === 'UNIT' ?
      item.manualStockInCft :
      item.manualStock;
console.log("STOCK DATA :: ",item)
    return (
      <View style={styles.stockCard}>
        <Text style={styles.productName} numberOfLines={2}>
          {item.productName}
        </Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Colloquial Name</Text>
          <Text style={styles.value}>
            {item.subcategoryName || '-'}
          </Text>
        </View>

          <View style={styles.infoRow}>
          <Text style={styles.label}>Brand Name</Text>
          <Text style={styles.value}>
            {item.brand || '-'}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Dimensions</Text>
          <Text style={styles.value}>
            {item.dimensionValue || '-'}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Stock ( In Units)</Text>
          <Text style={styles.stockValue}>
            {stockValue?.toFixed(0) || 0}
          </Text>
        </View>
      </View>
    );
  };

  const renderLoadMoreButton = () => {
    if (currentPage >= totalPages) return null;
    
    return (
      <TouchableOpacity 
        style={styles.loadMoreButton} 
        onPress={loadMoreData}
        disabled={loadingMore}
      >
        {loadingMore ? (
          <Text style={styles.loadMoreText}>Loading...</Text>
        ) : (
          <Text style={styles.loadMoreText}>
            Load More ({stocks.value?.length - paginatedStocks.length} remaining)
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No stock data available</Text>
    </View>
  );

  const renderStockGrid = () => {
    if (!stocks.value) return null;
    
    return (
      <View style={styles.scrollContainer}>
        <View style={styles.container}>
          <View style={styles.headerContainer}>
            <Text style={styles.headerTitle}>
              All Products - {stocks.value.length}
            </Text>
          </View>

          <FlatList
            data={paginatedStocks}
            renderItem={renderStockItem}
            keyExtractor={(item, index) => item.id?.toString() || index.toString()}
            contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#08776E']}
                tintColor="#08776E"
              />
            }
            ListEmptyComponent={renderEmptyComponent}
            ListFooterComponent={renderLoadMoreButton}
            ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
            removeClippedSubviews={true}
            maxToRenderPerBatch={10}
            updateCellsBatchingPeriod={50}
            initialNumToRender={10}
            windowSize={10}
            getItemLayout={(data, index) => ({
              length: 140, // Approximate height of each item
              offset: 156 * index, // 140 + 16 (separator)
              index,
            })}
          />
        </View>

        {/* Floating Action Button */}
        <TouchableOpacity
          style={styles.floatingAddButton}
          onPress={() => {
            getProducts();
            setOpenModal(true)
            setOpenSheet("AddStock");
            bottomSheetRef.current?.expand();
          }}
        >
          <Text style={styles.floatingAddButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={['#edebeb92', '#efeaeaff']} style={styles.safeArea}>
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
            </View>

            <BottomSheetScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetscroll}>
              <View style={{ paddingHorizontal: 5, backgroundColor: "transparent", paddingBottom: 50 }}>
                <Text style={modalStyles.label}>Select a product *</Text>
                <Dropdown
                  style={[modalStyles.dropdown, { borderWidth: 1.5, borderColor: "#4E4B6659", borderRadius: 25 }]}
                  data={products.map(product => ({ label: product.productMasterName, value: product.productMasterId }))}
                  labelField="label"
                  valueField="value"
                  placeholder="Select product"
                  value={selectedProduct}
                  onChange={item => {
                    setSelectedProduct(item.value);

                       // Reset dependent states
                    setSelectedSubcategory(null);
                    setSelectedDimension(null);
                    setSelectedBrand(null);
                    setSubcategories([]);
                    setDimensions([]);
                    setBrands([]);

                    const selectedProductData = products.find(p => p.productMasterId === item.value);
                  //  setHasSubcategories(selectedProductData?.subCategoryExists === 'yes');
                    // if (selectedProductData?.subCategoryExists === 'yes') {
                    //   fetchSubcategories(item.value);
                    // }
                     // Always fetch dimensions when product is selected
                     
                      fetchSubcategories(item.value);
                    fetchDimensions(item.value);
                    setError('');
                  }}
                />

                {hasSubcategories && (
                  <>
                    <Text style={modalStyles.label}>Select Colloquial</Text>
                    <Dropdown
                      style={[modalStyles.dropdown, { borderWidth: 1.5, borderColor: "#4E4B6659", borderRadius: 25 }]}
                      data={subcategories.map(sub => ({ label: sub.colloquialName, value: sub.subcategoryMasterId }))}
                      labelField="label"
                      valueField="value"
                      placeholder="Select colloquial"
                      value={selectedSubcategory}
                      onChange={item => {
                        setSelectedSubcategory(item.value);
                        // Reset dimension and brand when subcategory changes
                        setSelectedDimension(null);
                        setSelectedBrand(null);
                        setBrands([]);
                        setError('');
                      }}
                    />
                  </>
                )}

                <Text style={modalStyles.label}>Select Dimensions *</Text>
                <Dropdown
                  style={[modalStyles.dropdown, { borderWidth: 1.5, borderColor: "#4E4B6659", borderRadius: 25 }]}
                  data={dimensions.map(dim => ({ label: dim.dimensionValue, value: dim.dimensionMasterId }))}
                  labelField="label"
                  valueField="value"
                  placeholder="Select dimensions"
                  value={selectedDimension}
                  onChange={item => {
    setSelectedDimension(item.value);
    setSelectedBrand(null); // Reset brand selection
    setBrands([]); // Clear previous brands
    
    // Fetch brands when dimension is selected
    if (selectedProduct) {
      // Always fetch brands, pass subcategory value or null
      fetchBrands(selectedProduct, selectedSubcategory, item.value);
    }
    
    setError('');
  }}
/>

// Add the Brand dropdown right after the Dimensions dropdown:

 {selectedDimension && brands.length > 0 && (
                  <>
                    <Text style={modalStyles.label}>
                      Select Brand 
                    {/* {brands.length > 0 ? '*' : '(Optional)'} */}
                    </Text>
                    {brands.length > 0 ? (
                      <Dropdown
                        style={[modalStyles.dropdown, { borderWidth: 1.5, borderColor: "#4E4B6659", borderRadius: 25 }]}
                        data={brands}
                        labelField="label"
                        valueField="value"
                        placeholder="Select brand"
                        value={selectedBrand}
                        onChange={item => {
                          setSelectedBrand(item.value);
                          setError('');
                        }}
                      />
                    ) :
                     (
                      <View style={[modalStyles.dropdown, { borderWidth: 1.5, borderColor: "#4E4B6659", borderRadius: 25, justifyContent: 'center' }]}>
                        <Text style={{ color: '#999', fontSize: 14 }}>No brands available for this combination</Text>
                      </View>
                    )
                    }
                  </>
                )}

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
                  placeholderTextColor="#C0C0C0"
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
                       setSelectedBrand(null); // Add this line
    setBrands([]); // Add this line
                    setQuantity('');
                    setError('');
                    bottomSheetRef.current?.close();
                  }}
                >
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
    color: "#4E4B66"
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
    flex: 1,
  },
  container: {
    padding: 16,
    flex: 1,
  },
  headerContainer: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  stockCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    shadowColor: '#000',
    borderWidth:1,
    borderColor:'#c2c1c1a2'
   
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    flexWrap: 'wrap'
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: '400',
  },
  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    textAlign: 'right',
    flex: 1,
    marginLeft: 8,
    flexWrap: 'wrap'
  },
  stockValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    textAlign: 'right',
  },
  loadMoreButton: {
    backgroundColor: '#08776E',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
  },
  loadMoreText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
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
    borderColor: "gray"
  },
  messageText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  floatingAddButton: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    // elevation: 8,
  },
  floatingAddButtonText: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 28,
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
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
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
    color: "black"
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomColor: '#E5E5E5',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
});

export default StcoksBricks;
