// import { View, Text, ImageBackground, TouchableOpacity, ScrollView, SafeAreaView, TextInput } from 'react-native';
// import React, { useEffect, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';

// import { PostDataRequest } from '../../Utils/APIKit';
// import { GetBranchesList } from '../../Redux/slices/DashboardSlice';
// import { Dropdown } from 'react-native-element-dropdown';
// import { Alert } from 'react-native';
// import Toast from 'react-native-toast-message';
// import { StyleSheet } from 'react-native';
// import { handleApiError } from '../../ErrorScreens/HandleErrors';
// import BottomSheet from '../../Components/BottomSheet';
// import { SCREEN_HEIGHT } from '../../Utils/Dimensions';
// const StocksAggregates = () => {
//   const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
//   const { branchesList } = useSelector((state) => state.Dash);
//   const [selectedBranch, setSelectedBranch] = useState(null);
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [stocks, setStocks] = useState({ bool: true, value: null });
//   const [isAdmin, setIsAdmin] = useState(false);
//   const [defaultBranchId, setDefaultBranchId] = useState(null);
//   const [selectedUnit, setSelectedUnit] = useState('CFT');
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [quantity, setQuantity] = useState('');
//   const [error, setError] = useState('');
//   const [status, setStatus] = useState(null)
//   const [products, setProducts] = useState([]);
//   const dispatch = useDispatch();
//   const [openModal, setOpenModal] = useState(false);
//   const [openSheet, setOpenSheet] = useState(null);



//   useEffect(() => {
//     const userRole = userDetails?.["custom:role"].toLowerCase();
//     const stockCompanyId = userDetails?.["custom:companyId"];

//     console.log("12345", userDetails)

//     if (userRole === "admin") {
//       setIsAdmin(true);
//       if (BranchesCount?.[0]?.branchesCount > 1) {
//         dispatch(GetBranchesList(
//           `companybranches/getBranches/${stockCompanyId}`,
//           null,
//           'onboard'
//         ));
//         setShowDropdown(true);
//       } else {
//         // Admin with single branch
//         const singleBranchId = BranchesCount?.[0]?.branchId;
//         console.log("branch count :: data ",singleBranchId)
//         setDefaultBranchId(singleBranchId);
//         setSelectedBranch(singleBranchId);
//         getStock(); // Fetch stock for single branch
//       }
//     } else if (userRole === "manager") {
//       // Manager role
//       setIsAdmin(false);
//       const managerBranchId = userDetails?.["custom:branchId"];
//       setDefaultBranchId(managerBranchId);
//       getStock(); // Fetch stock for manager's branch
//     }
//   }, [userDetails, BranchesCount]);

//   const getStock = () => {
//     return new Promise(() => {
//       setLoading(true);
//       console.log(" inventoryDetails branchid :",selectedBranch)
//       let body = {
//         companyId: userDetails?.["custom:companyId"],
//         categoryType: "stoneaggregate",
//         branchId: isAdmin ? selectedBranch : defaultBranchId,
//       };


//       PostDataRequest("inventory/inventoryDetails", body, 'default')
//         .then(async (res) => {
//           console.log("stock api ::",res)
//           setLoading(false);
//           if (res?.status === 200 || res?.status === 201) {
//             console.log("stocks api data:", res.data)
//             // Sort the data before setting it to state
//             const sortedData = res.data.sort((a, b) => {
//               // Sort by status (ACTIVE first)
//               if (a.status === 'ACTIVE' && b.status !== 'ACTIVE') return -1;
//               if (a.status !== 'ACTIVE' && b.status === 'ACTIVE') return 1;
//               // If status is the same, sort by product name
//               return a.productName.localeCompare(b.productName);
//             });
//             setStocks({ bool: false, value: sortedData });

//           } else {
//             console.error(new Error("Unexpected response from server"));
//           }
//         })
//         .catch((err) => {
//           setLoading(false);
//           console.error(err?.status);
//           handleApiError(err);
//           console.error(err);
//         });
//     });
//   };

//   const getProducts = () => {
//     let body = {
//       companyId: userDetails?.["custom:companyId"],
//       categoryType: "stoneaggregate",
//       branchId: isAdmin ? selectedBranch : defaultBranchId,
//     };

//     PostDataRequest("products/allForProductsScreenByBranch", body, 'default')
//       .then(async (res) => {
//         if (res?.status === 200 || res?.status === 201) {
//           setProducts(res.data.filter(r => r?.productStatus === "ACTIVE"));
//         }
//       })
//       .catch((err) => {
//         handleApiError(err);
//         console.error(err);
//       });
//   };

//   const addStock = () => {
//     if (!selectedProduct) {
//       setError("Please select a product");
//       return;
//     }

//     if (!quantity) {
//       setError("Please enter quantity");
//       return;
//     }

//     if (isNaN(quantity)) {
//       setError("Please enter only a number");
//       return;
//     }

//     const numQuantity = Number(quantity);
//     if (numQuantity <= 0 || numQuantity >= 100000) {
//       setError("Please enter a valid number between 0 and 100000");
//       return;
//     }

//     // Check decimal places
//     const decimalParts = quantity.toString().split('.');
//     if (decimalParts.length > 1 && decimalParts[1].length > 2) {
//       setError("Maximum 2 decimal places allowed");
//       return;
//     }

//     // Check whole number length
//     if (decimalParts[0].length > 5) {
//       setError("Maximum 5 digits allowed before decimal");
//       return;
//     }

//     setError("");
//     setLoading(true);

//     PostDataRequest("production/create", {
//       companyId: userDetails?.["custom:companyId"],
//       branchId: isAdmin ? selectedBranch : defaultBranchId,
//       productId: selectedProduct,
//       categoryType: "stoneaggregate",
//       productionStock: Number(quantity).toFixed(2),
//       productionType: "MANUALPRODUCTION",
//     }, 'default')

//       .then(async (res) => {
//         console.log("response1", res)
//         if (res?.status === 200 || res?.status === 201) {

//           // added popup message
//           Alert.alert("Success", "Stock has been added successfully!", [{ text: "OK" }]);

//           setOpenModal(false);
//           setSelectedProduct(null);
//           setQuantity('');
//           getStock(); // Refresh stock data
//         }
//       })
//       .catch((err) => {


//         handleApiError(err);
//         console.error(err);
//         Alert.alert("Error", "Failed to add stock. Please try again.", [{ text: "OK" }]);
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };


//   // Transform branches data for dropdown
//   const branchesData = branchesList?.map(branch => ({
//     label: branch.branchName,
//     value: branch.id
//   })) || [];



//   const renderStockItem = (item) => {
//     const stockValue = selectedUnit === 'CFT' ?
//       item.manualStockInCft :
//       item.manualStock;

//     const backgroundColor = item.status === 'ACTIVE' ? '#08776E' : 'white';
//     const textColor = item.status === 'ACTIVE' ? 'white' : '#333';

//     return (

//       <View style={[styles.stockCard, { backgroundColor }]} >


//         <Text style={[styles.productName, { color: textColor }]}>
//           {item.productName}
//         </Text>
//         <Text style={[styles.stockValue, { color: textColor }]}>
//           {stockValue?.toFixed(0) || 0} {selectedUnit.toUpperCase()}
//         </Text>
//       </View>

//     );
//   };

//   const renderStockGrid = () => {
//     if (!stocks.value) return null;
//     return (
//       // <ScrollView style={styles.scrollContainer}>
//       <View>
//         <View style={styles.container}>
//           <View style={styles.headerContainer}>
//             <Text style={styles.headerTitle}>
//               All Products - {stocks.value.length}
//             </Text>
//             <View style={styles.unitToggle}>
//               <TouchableOpacity
//                 style={[
//                   styles.unitButton,
//                   selectedUnit === 'CFT' && styles.selectedUnit
//                 ]}
//                 onPress={() => setSelectedUnit('CFT')}
//               >
//                 <Text style={selectedUnit === 'CFT' ? styles.selectedUnitText : styles.unitText}>
//                   CFT
//                 </Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[
//                   styles.unitButton,
//                   selectedUnit === 'Tons' && styles.selectedUnit
//                 ]}
//                 onPress={() => setSelectedUnit('Tons')}
//               >
//                 <Text style={selectedUnit === 'Tons' ? styles.selectedUnitText : styles.unitText}>
//                   Tons
//                 </Text>
//               </TouchableOpacity>
//             </View>

//             <TouchableOpacity
//               style={styles.addButton}
//               onPress={() => {
//                 getProducts();
//                 setOpenModal(true);
//                 setOpenSheet("AddStock")
//               }}
//             >

//               <Text style={styles.addButtonText}>+</Text>
//             </TouchableOpacity>

//           </View>

//           <ScrollView style={styles.scrollContainer}>
//           <View style={styles.gridContainer}>
//             {stocks.value.map((item, index) => (
//               <View key={item.id} style={styles.gridItem}>
//                 {renderStockItem(item)}
//               </View>
//             ))}
//           </View>
//           </ScrollView>
//         </View>
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <ImageBackground
//         source={{ uri: 'aggregates' }}
//         style={{ width: '100%', height: '100%' }}
//         resizeMode="stretch"
//       >
//         {showDropdown && branchesData.length > 0 && (
//           <View style={styles.dropdownContainer}>
//             <Dropdown
//               style={styles.dropdown}
//               data={branchesData}
//               labelField="label"
//               valueField="value"
//               placeholder="Select Branch"
//               value={selectedBranch}
//               onChange={item => {
//                 setSelectedBranch(item.value);
//                 getStock(); // Fetch stock when branch is selected
//               }}
//             />
//           </View>
//         )}

//         {loading ? (
//           <Text style={styles.messageText}>Loading...</Text>
//         ) : showDropdown && !selectedBranch ? (
//           <Text style={styles.messageText}>Please select a branch to view stock data</Text>
//         ) : (
//           renderStockGrid()
//         )}

//       </ImageBackground>



//       {/*--------------------------------------------bottom sheet section------------------------------------- */}
//       {openModal && openSheet === "AddStock" && (
//         <BottomSheet setOpenModal={setOpenModal} title="Add Manual Stock" close={true}>
//           <ScrollView showsVerticalScrollIndicator={false}>
//             <View style={{ height: SCREEN_HEIGHT * 0.5, paddingHorizontal: 15, backgroundColor: "transparent" }}>
//               <Text style={modalStyles.label}>Select a product *</Text>
//               <Dropdown
//                 style={modalStyles.dropdown}
//                 data={products.map(product => ({
//                   label: product.productName,
//                   value: product.productMasterId
//                 }))}
//                 labelField="label"
//                 valueField="value"
//                 placeholder="Select product"
//                 value={selectedProduct}
//                 onChange={item => {
//                   setSelectedProduct(item.value);
//                   setError('');
//                 }}
//               />

//               <Text style={modalStyles.label}>Quantity (In Tons) *</Text>
//               <TextInput
//                 style={modalStyles.input}
//                 value={quantity}
//                 onChangeText={(v) => {
//                   setError('');
//                   const sanitizedValue = v.replace(/[^0-9.]/g, '');
//                   const parts = sanitizedValue.split('.');
//                   let validValue = sanitizedValue;

//                   if (parts[0]) {
//                     parts[0] = parts[0].slice(0, 5);
//                   }

//                   if (parts.length > 1) {
//                     parts[1] = parts[1].slice(0, 2);
//                     validValue = `${parts[0]}.${parts[1]}`;
//                   }

//                   if (validValue === '' || /^\d{1,5}(\.\d{0,2})?$/.test(validValue)) {
//                     setQuantity(validValue);
//                   }
//                 }}
//                 keyboardType="numeric"
//                 placeholder="Enter quantity"
//               />

//               {error ? <Text style={modalStyles.errorText}>{error}</Text> : null}

//               <TouchableOpacity
//                 style={modalStyles.saveButton}
//                 onPress={() => {
//                   addStock();
//                   setOpenModal(false);

//                 }}>

//                 <Text style={modalStyles.saveButtonText}>SAVE</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={modalStyles.closeButton}
//                 onPress={() => {
//                   setOpenModal(false);
//                   setSelectedProduct(null);
//                   setQuantity('');
//                   setError('');
//                 }}
//               >
//                 <Text style={modalStyles.closeButtonText}>Close</Text>
//               </TouchableOpacity>
//             </View>
//           </ScrollView>
//         </BottomSheet>
//       )}


//     </SafeAreaView>
//   );
// };

// // Updated modal styles
// const modalStyles = StyleSheet.create({

//   label: {
//     fontSize: 14,
//     marginBottom: 8,
//     color: '#666',
//   },
//   dropdown: {
//     height: 48,
//     backgroundColor: '#F5F5F5',
//     borderRadius: 40,
//     borderColor: "#4E4B6659",
//     borderWidth: 1,
//     padding: 12,
//     marginBottom: 16,
//   },
//   input: {
//     height: 48,
//     backgroundColor: '#F5F5F5',
//     borderRadius: 40,
//     borderColor: "#4E4B6659",
//     borderWidth: 1,
//     padding: 12,
//     marginBottom: 24,
//   },
//   errorText: {
//     color: 'red',
//     marginBottom: 16,
//     fontSize: 12,
//   },
//   saveButton: {
//     backgroundColor: '#00C853',
//     borderRadius: 8,
//     padding: 15,
//     alignItems: 'center',
//     marginBottom: 12,
//     backgroundColor: "#1FBF21"
//   },
//   saveButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   closeButton: {
//     padding: 15,
//     alignItems: 'center',
//     backgroundColor: "red",
//     borderRadius: 8,
//     marginBottom: 100

//   },
//   closeButtonText: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: "white"

//   }
// });

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//   },
//   backgroundImage: {
//     flex: 1,
//     width: '100%',
//   },
//   scrollContainer: {
//     flex: 1,
//   },
//   container: {
//     padding: 16,
//     paddingBottom: 100, // Add padding at bottom for better scrolling
//   },
//   headerContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   headerTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   unitToggle: {
//     flexDirection: 'row',
//     backgroundColor: '#E5E5E5',
//     borderRadius: 4,
//   },
//   unitButton: {
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 4,
//   },
//   selectedUnit: {
//     backgroundColor: '#007D75',
//   },
//   unitText: {
//     color: '#333',
//   },
//   selectedUnitText: {
//     color: 'white',
//   },
//   gridContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//   },
//   gridItem: {
//     width: '48%',
//     marginBottom: 16,
//   },
//   stockCard: {
//     padding: 16,
//     borderRadius: 8,
//     height: 80,
//     justifyContent: 'center',
//     paddingHorizontal: 30
//   },
//   productName: {
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   stockValue: {
//     fontSize: 14,
//   },
//   dropdownContainer: {
//     padding: 16,
//   },
//   dropdown: {
//     height: 50,
//     backgroundColor: 'white',
//     borderRadius: 8,
//     borderColor: "#4E4B6659",
//     borderWidth: 1.5,
//     padding: 12,

//   },
//   messageText: {
//     textAlign: 'center',
//     marginTop: 20,
//     fontSize: 16,
//     color: '#666',
//   },
//   addButton: {
//     width: 32,
//     height: 32,
//     borderRadius: 5,
//     backgroundColor: '#08776E',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: 8,
//   },
//   addButtonText: {
//     color: 'white',
//     fontSize: 24,
//     fontWeight: 'bold',
//     lineHeight: 24,
//   }
// });

// export default StocksAggregates;
import { View, Text, ImageBackground, TouchableOpacity, ScrollView, SafeAreaView, TextInput } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { PostDataRequest } from '../../Utils/APIKit';
import { GetBranchesList } from '../../Redux/slices/DashboardSlice';
import { Dropdown } from 'react-native-element-dropdown';
import { StyleSheet } from 'react-native';
import { handleApiError } from '../../ErrorScreens/HandleErrors';
import BottomSheet from '../../Components/CustomBottomSheet';
import { SCREEN_HEIGHT } from '../../Utils/Dimensions';
import { Alert } from 'react-native';
import Loading from '../../Components/Loading';
const StocksAggregates = () => {
  const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
  const { branchesList } = useSelector((state) => state.Dash);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stocks, setStocks] = useState({ bool: true, value: null });
  const [isAdmin, setIsAdmin] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState('CFT');

  const [showModal, setShowModal] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [openSheet, setOpenSheet] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');
  const [products, setProducts] = useState([]);

  const dispatch = useDispatch();

  useEffect(() => {
    const userRole = userDetails?.["custom:role"]?.toLowerCase();
    const stockCompanyId = userDetails?.["custom:companyId"];
    console.log("123 : ", BranchesCount?.[0]?.branchesCount)

    if (userRole === "admin") {
      setIsAdmin(true);

      if (BranchesCount?.[0]?.branchesCount > 1) {
        dispatch(GetBranchesList(
          `companybranches/getBranches/${stockCompanyId}`,
          null,
          'onboard'
        ));
        setShowDropdown(true);
      } else {
        // Admin with single branch
        const singleBranchId = BranchesCount?.[0]?.branchId;
        setDefaultBranchId(singleBranchId);
        setSelectedBranch(singleBranchId);
        // getStock(); // Fetch stock for single branch
      }
    } else if (userRole === "manager") {
      // Manager role
      setIsAdmin(false);
      const managerBranchId = userDetails?.["custom:branchId"];
      setDefaultBranchId(managerBranchId);
       getStock(); // Fetch stock for manager's branch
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
      let body = {
        companyId: userDetails?.["custom:companyId"],
        categoryType: "stoneaggregate",
        branchId: isAdmin ? selectedBranch : defaultBranchId,
      };

      PostDataRequest("inventory/inventoryDetails", body, 'default')
        .then(async (res) => {
          setLoading(false);
          if (res?.status === 200 || res?.status === 201) {
            console.log("stocks api data:", res.data)
            // Sort the data before setting it to state
            const sortedData = res.data.sort((a, b) => {
              // Sort by status (ACTIVE first)
              if (a.status === 'ACTIVE' && b.status !== 'ACTIVE') return -1;
              if (a.status !== 'ACTIVE' && b.status === 'ACTIVE') return 1;
              // If status is the same, sort by product name
              return a.productName.localeCompare(b.productName);
            });
            setStocks({ bool: false, value: sortedData });

          } else {
            console.error(new Error("Unexpected response from server"));
          }
        })
        .catch((err) => {
          setLoading(false);
          console.error(err?.status);
          handleApiError(err);
          console.error(err);
        });
    });
  };

  const getProducts = () => {
    setLoading(true);
    let body = {
      companyId: userDetails?.["custom:companyId"],
      categoryType: "stoneaggregate",
      branchId: isAdmin ? selectedBranch : defaultBranchId,
    };

    PostDataRequest("products/allForProductsScreenByBranch", body, 'default')
      .then(async (res) => {
        if (res?.status === 200 || res?.status === 201) {
          setProducts(res.data.filter(r => r?.productStatus === "ACTIVE"));

        }
        setLoading(false);
      })
      .catch((err) => {
        handleApiError(err);
        console.error(err);
        setLoading(false);
      });
  };

  const addStock = () => {
    if (!selectedProduct) {
      setError("Please select a product");
      setOpenModal(true);
      return;
    }

    if (!quantity) {
      setError("Please enter quantity");
      setOpenModal(true);
      return;
    }

    if (isNaN(quantity)) {
      setError("Please enter only a number");
      setOpenModal(true);
      return;
    }

    const numQuantity = Number(quantity);
    if (numQuantity <= 0 || numQuantity >= 100000) {
      setError("Please enter a valid number between 0 and 100000");
      setOpenModal(true);
      return;
    }

    // Check decimal places
    const decimalParts = quantity.toString().split('.');
    if (decimalParts.length > 1 && decimalParts[1].length > 2) {
      setError("Maximum 2 decimal places allowed");
      setOpenModal(true);
      return;
    }

    // Check whole number length
    if (decimalParts[0].length > 5) {
      setError("Maximum 5 digits allowed before decimal");
      setOpenModal(true);
      return;
    }

    setError("");
    setOpenModal(false);
    setLoading(true);
    // {loading && <Loading />}


    PostDataRequest("production/create", {
      companyId: userDetails?.["custom:companyId"],
      branchId: isAdmin ? selectedBranch : defaultBranchId,
      productId: selectedProduct,
      categoryType: "stoneaggregate",
      productionStock: Number(quantity).toFixed(2),
      productionType: "MANUALPRODUCTION",
    }, 'default')
      .then(async (res) => {
        if (res?.status === 200 || res?.status === 201) {
          //           // added popup message
          Alert.alert("Success", "Stock has been added successfully!", [{ text: "OK" }]);

          setShowModal(false);
          setOpenModal(false);
          setSelectedProduct(null);
          setQuantity('');
          getStock(); // Refresh stock data
          setLoading(true);
        }
      })
      .catch((err) => {
        handleApiError(err);
        console.error(err);
        setLoading(false)
        Alert.alert("Error", "Failed to add stock. Please try again.", [{ text: "OK" }]);
      })
      .finally(() => {
        setLoading(false);
      });
  };



  // Transform branches data for dropdown
  const branchesData = branchesList?.map(branch => ({
    label: branch.branchName,
    value: branch.id
  })) || [];



  const renderStockItem = (item) => {
    const stockValue = selectedUnit === 'CFT' ?
      item.manualStockInCft :
      item.manualStock;

    const backgroundColor = item.status === 'ACTIVE' ? '#08776E' : 'white';
    const textColor = item.status === 'ACTIVE' ? 'white' : '#333';

    return (
      <View style={[styles.stockCard, { backgroundColor }]}>
        <Text style={[styles.productName, { color: textColor }]}>
          {item.productName}
        </Text>
        <Text style={[styles.stockValue, { color: textColor }]}>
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
                  selectedUnit === 'CFT' && styles.selectedUnit
                ]}
                onPress={() => setSelectedUnit('CFT')}
              >
                <Text style={selectedUnit === 'CFT' ? styles.selectedUnitText : styles.unitText}>
                  CFT
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.unitButton,
                  selectedUnit === 'Tons' && styles.selectedUnit
                ]}
                onPress={() => setSelectedUnit('Tons')}
              >
                <Text style={selectedUnit === 'Tons' ? styles.selectedUnitText : styles.unitText}>
                  Tons
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                getProducts();
                // setShowModal(true);
                setOpenModal(true)
                setOpenSheet("AddStock");
              }}
            >
              <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>

          </View>


          <ScrollView contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}          >
            <View style={styles.gridContainer}>
              {stocks.value.map((item, index) => (
                <View key={item.id} style={styles.gridItem}>
                  {renderStockItem(item)}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ImageBackground
        source={{ uri: 'aggregates' }}
        style={{ width: '100%', height: '100%' }}
        resizeMode="stretch"
      >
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
          <Text style={styles.messageText}>Please select a branch to view stock data</Text>
        ) : (
          renderStockGrid()
        )}

      </ImageBackground>



      // Modal component section
      {/* {showModal && (
        <View style={[StyleSheet.absoluteFill, modalStyles.overlay]}>
          <View style={modalStyles.modalContent}>
            <View style={modalStyles.closeIconContainer}>
              <TouchableOpacity
                onPress={() => {
                  setShowModal(false);
                  setSelectedProduct(null);
                  setQuantity('');
                  setError('');
                }}
              >
                <Text style={modalStyles.closeIcon}>X</Text>
              </TouchableOpacity>
            </View>

            <Text style={modalStyles.modalTitle}>Add Manual Stock</Text>

            <Text style={modalStyles.label}>Select a product *</Text>
            <Dropdown
              style={modalStyles.dropdown}
              data={products.map(product => ({
                label: product.productName,
                value: product.productMasterId
              }))}
              labelField="label"
              valueField="value"
              placeholder="Select product"
              value={selectedProduct}
              onChange={item => {
                setSelectedProduct(item.value);
                setError('');
              }}
            />

            <Text style={modalStyles.label}>Quantity (In Tons) *</Text>
            <TextInput
              style={modalStyles.input}
              value={quantity}
              onChangeText={(v) => {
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

                if (validValue === '' || /^\d{1,5}(\.\d{0,2})?$/.test(validValue)) {
                  setQuantity(validValue);
                }
              }}
              keyboardType="numeric"
              placeholder="Enter quantity"
            />

            {error ? <Text style={modalStyles.errorText}>{error}</Text> : null}

            <TouchableOpacity
              style={modalStyles.saveButton}
              onPress={addStock}
            >
              <Text style={modalStyles.saveButtonText}>SAVE</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={modalStyles.closeButton}
              onPress={() => {
                setShowModal(false);
                setSelectedProduct(null);
                setQuantity('');
                setError('');
              }}
            >
              <Text style={modalStyles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      )} */}


//       {/*--------------------------------------------bottom sheet section------------------------------------- */}
      {openModal && openSheet === "AddStock" && (
        <BottomSheet setOpenModal={setOpenModal} title="Add Manual Stock" close={true}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={{ height: SCREEN_HEIGHT * 0.5, paddingHorizontal: 15, backgroundColor: "transparent" }}>

              <Text style={modalStyles.label}>Select a product *</Text>
              <Dropdown
                style={[modalStyles.dropdown, { borderWidth: 1.5, borderColor: "#4E4B6659", borderRadius: 25 }]}
                data={products.map(product => ({
                  label: product.productName,
                  value: product.productMasterId
                }))}
                labelField="label"
                valueField="value"
                placeholder="Select product"
                value={selectedProduct}
                onChange={item => {
                  setSelectedProduct(item.value);
                  setError('');
                }}
              />

              <Text style={modalStyles.label}>Quantity (In Tons) *</Text>
              <TextInput
                style={[modalStyles.input, { borderWidth: 1.5, borderColor: "#4E4B6659", borderRadius: 25 }]}
                value={quantity}
                onChangeText={(v) => {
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

                  if (validValue === '' || /^\d{1,5}(\.\d{0,2})?$/.test(validValue)) {
                    setQuantity(validValue);
                  }
                }}
                keyboardType="numeric"
                placeholder="Enter quantity"
              />

              {error ? <Text style={modalStyles.errorText}>{error}</Text> : null}

              <TouchableOpacity
                style={modalStyles.saveButton}
                onPress={() => {
                  addStock();
                  // setOpenModal(false);

                }}>

                <Text style={modalStyles.saveButtonText}>SAVE</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[modalStyles.closeButton]}
                onPress={() => {
                  setOpenModal(false);
                  setSelectedProduct(null);
                  setQuantity('');
                  setError('');
                }}
              >
                <Text style={modalStyles.closeButtonText}>CLOSE</Text>
              </TouchableOpacity>


            </View>
          </ScrollView>
        </BottomSheet>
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
    backgroundColor: "red",
    borderRadius: 10
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: "700"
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
    height: 100,
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  stockValue: {
    fontSize: 14,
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
  }
});

export default StocksAggregates;