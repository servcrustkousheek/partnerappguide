// // import { View, Text, ImageBackground } from 'react-native';
// // import React, { useEffect } from 'react';
// // import { useDispatch, useSelector } from 'react-redux';
// // import { GetDataRequest } from '../../Utils/APIKit';
// // import { GetBranchesList } from '../../Redux/slices/DashboardSlice';


// // const SalesAggregates = () => {
// //   const { userDetails,BranchesCount } = useSelector((state) => state.Auth)
// //   const {branchesList} = useSelector((state)=>state.Dash)

// //   const dispatch = useDispatch()

// //   useEffect(() => {
// //     console.log("userdetails data :: ",userDetails,"Braches cout: ",BranchesCount)

// //     if(BranchesCount !== null){
// //       dispatch(GetBranchesList(`companybranches/getBranches/${userDetails?.["custom:companyId"]}`, null, 'onboard'))
// //       console.log("getbranches res :: ", branchesList);
// //     }

// //   }, [])

// //   return (
// //     <>
// //       <ImageBackground
// //         source={{ uri: 'aggregates' }}
// //         style={{ width: '100%', height: '100%' }}
// //         resizeMode="stretch">
// //         <Text>Dashboard</Text>
// //       </ImageBackground>
// //     </>
// //   );
// // };

// // export default SalesAggregates;

// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TextInput,
//   TouchableOpacity,
//   FlatList,
//   Image,
//   Dimensions,
//   ActivityIndicator,
//   Modal,
//   ScrollView,
//   Alert,
//   Linking,
//   SafeAreaView
// } from 'react-native';
// import { useSelector, useDispatch } from 'react-redux';
// import { GetDataRequest, PostDataRequest } from '../../Utils/APIKit';
// import { GetBranchesList } from '../../Redux/slices/DashboardSlice';
// import Toast from "react-native-toast-message";
// import { Dropdown } from 'react-native-element-dropdown';
// import AddSaleModal from '../../Components/AddSaleModal';
// import CustomModal from '../../Components/CustomModal';
// import DatePicker from 'react-native-date-picker';
// import { handleApiError } from '../../ErrorScreens/HandleErrors';
// import { SvgUri } from 'react-native-svg';
// import LinearGradient from 'react-native-linear-gradient';
// import Loading from '../../Components/Loading';

// const { width } = Dimensions.get('window');

// const FilterModal = ({ visible, onClose, branchesData, onApplyFilters,showDropdown }) => {
//   const today = new Date(); // Get today's date
//   const [startDate, setStartDate] = useState(new Date());
//   const [endDate, setEndDate] = useState(new Date());
//   const [selectedBranch, setSelectedBranch] = useState(null);
//   const [showStartDatePicker, setShowStartDatePicker] = useState(false);
//   const [showEndDatePicker, setShowEndDatePicker] = useState(false);

// // Reset form when modal opens
// useEffect(() => {
//   if (visible) {
//     resetToDefaults();
//   }
// }, [visible]);

// const resetToDefaults = () => {
//   const today = new Date();
//   setStartDate(today);
//   setEndDate(today);
//   setSelectedBranch(null);
// };
//   const formatDate = (date) => {
//     return date.toLocaleDateString('en-GB', {
//       day: '2-digit',
//       month: '2-digit',
//       year: 'numeric'
//     }).replace(/\//g, '-');
//   };

//   const handleSubmit = () => {
//      // Format dates to YYYY-MM-DD
//   const formatToDateString = (date) => {
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, '0');
//     const day = String(date.getDate()).padStart(2, '0');
//     return `${year}-${month}-${day}`;
//   };
//     onApplyFilters({
//       startDate: formatToDateString(startDate),
//     endDate: formatToDateString(endDate),
//       branch: selectedBranch
//     });
//     onClose();
//   };
//   const clearFilters = () => {
//     resetToDefaults();
//     onApplyFilters({
//       startDate: formatToDateString(today),
//       endDate: formatToDateString(today),
//       branch: null
//     });
//     onClose();
//   };


//   // Helper function to format date to YYYY-MM-DD
//   const formatToDateString = (date) => {
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, '0');
//     const day = String(date.getDate()).padStart(2, '0');
//     return `${year}-${month}-${day}`;
//   };

//   return (
//     <CustomModal visible={visible} onClose={onClose}>
//       <View style={styles.filterContainer}>
//         <Text style={styles.filterTitle}>Filters</Text>

//         <View style={styles.filterSection}>
//           <Text style={styles.filterLabel}>Start Date</Text>
//           <TouchableOpacity 
//             style={styles.dateInput}
//             onPress={() => setShowStartDatePicker(true)}
//           >
//             <Text>{formatDate(startDate)}</Text>
//           </TouchableOpacity>
//         </View>

//         <View style={styles.filterSection}>
//           <Text style={styles.filterLabel}>End Date</Text>
//           <TouchableOpacity 
//             style={styles.dateInput}
//             onPress={() => setShowEndDatePicker(true)}
//           >
//             <Text>{formatDate(endDate)}</Text>
//           </TouchableOpacity>
//         </View>

//         {/* <View style={styles.filterSection}>
//           <Text style={styles.filterLabel}>Branch</Text>
//           <Dropdown
//             style={styles.filterDropdown}
//             data={branchesData}
//             labelField="label"
//             valueField="value"
//             placeholder="Select Branch"
//             value={selectedBranch}
//             onChange={item => setSelectedBranch(item.value)}
//           />
//         </View> */}

//  {/* Only show branch dropdown if showDropdown is true */}
//  {showDropdown && branchesData && branchesData.length > 0 && (
//         <View style={styles.filterSection}>
//           <Text style={styles.filterLabel}>Branch</Text>
//           <Dropdown
//             style={styles.dropdown}
//             data={branchesData}
//             labelField="label"
//             valueField="value"
//             placeholder="Select Branch"
//             value={selectedBranch}
//             onChange={item => {
//               setSelectedBranch(item.value);
//             }}
//           />
//         </View>
//       )}


//         <TouchableOpacity 
//           style={styles.submitButton}
//           onPress={handleSubmit}
//         >
//           <Text style={styles.submitButtonText}>Submit</Text>
//         </TouchableOpacity>

//         <TouchableOpacity 
//           style={styles.clearButton}
//           onPress={clearFilters}
//         >
//           <Text style={styles.clearButtonText}>Clear Filter</Text>
//         </TouchableOpacity>

//         <DatePicker
//           modal
//           open={showStartDatePicker}
//           date={startDate}
//           mode="date"
//           onConfirm={(date) => {
//             setShowStartDatePicker(false)
//             setStartDate(date)
//           }}
//           onCancel={() => {
//             setShowStartDatePicker(false)
//           }}
//         />

//         <DatePicker
//           modal
//           open={showEndDatePicker}
//           date={endDate}
//           mode="date"
//           onConfirm={(date) => {
//             setShowEndDatePicker(false)
//             setEndDate(date)
//           }}
//           onCancel={() => {
//             setShowEndDatePicker(false)
//           }}
//         />
//       </View>
//     </CustomModal>
//   );
// };

// const OrderDetailsModal = ({ visible, onClose, orderDetails }) => {
//   console.log("Sales OrderDetails:",orderDetails)
//   const getDeliveryChallan = () => {
//     if (orderDetails?.id) {
//       GetDataRequest(`orders/generateDCForIdDS/${orderDetails.id}`, null, 'default')
//         .then((dcRes) => {
//           console.log("Delivery Challan URL response:", dcRes);
//           if (dcRes?.status === 200 || dcRes?.status === 201) {
//             const dcUrl = dcRes.data.deliveryChallanUrl;
//             return GetDataRequest(`orders/getPreSignedUrl/${dcUrl}`, null, 'default');
//           } else {
//             throw new Error("Failed to get Delivery Challan URL");
//           }
//         })
//         .then((res) => {
//           console.log("Pre-signed URL response:", res);
//           if (res?.status === 200 || (res?.status === 201 && res.data?.url)) {
//             return Linking.openURL(res.data.url);
//           } else {
//             throw new Error("Invalid pre-signed URL response");
//           }
//         })
//         .then(() => {
//           console.log("Successfully opened Delivery Challan URL");
//         })
//         .catch((error) => {
//           console.error("Error in getDeliveryChallan:", error);
//           let errorMessage = "Failed to download Delivery Challan";
//           if (error.message === "Failed to get Delivery Challan URL") {
//             errorMessage = "Unable to retrieve Delivery Challan. Please try again later.";
//           } else if (error.message === "Invalid pre-signed URL response") {
//             errorMessage = "Error in generating download link. Please contact support.";
//           } else if (error.message.includes("EUNSPECIFIED")) {
//             errorMessage = "Unable to open Delivery Challan. It may have been downloaded to your device.";
//           }
//           Alert.alert("Error", errorMessage);
//         });
//     } else {
//       Alert.alert("Info", "No order selected");
//     }
//   };

//   const renderDetailRow = (label, value) => (
//     <View style={styles.detailRow}>
//       <Text style={styles.detailLabel}>{label}</Text>
//       <Text style={styles.detailValue}>: {value}</Text>
//     </View>
//   );

//   return (
//     <Modal
//       visible={visible}
//       transparent={true}
//       animationType="slide"
//       onRequestClose={onClose}
//     >
//       <View style={styles.modalOverlay}>
//         <View style={styles.modalContent}>
//           <View style={styles.modalHeader}>
//             <Text style={styles.modalTitle}>{orderDetails?.id}</Text>
//             <TouchableOpacity onPress={onClose}>
//               <Image
//                 source={{ uri: 'close' }}
//                 style={styles.closeIcon}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>
//           </View>

//           <ScrollView style={styles.modalBody}>
//             {renderDetailRow('Name', orderDetails?.customerName || null)}
//             {renderDetailRow('ProductName', orderDetails?.productName || null)}
//             {renderDetailRow('Quantity', orderDetails?.quantityValueDs || null)}
//             {renderDetailRow('Bill Amount', orderDetails?.billAmount || null)}
//             {renderDetailRow('Pay Mode', orderDetails?.paymentMode || null)}
//             {renderDetailRow('Pay Status', orderDetails?.paymentStatus || null)}
//             {renderDetailRow('Vehicle No', orderDetails?.vehicleNo || null)}
//             {renderDetailRow('Created On', orderDetails?.createdAt || null)}

//           </ScrollView>

//           <TouchableOpacity style={styles.dcButton} onPress={getDeliveryChallan}>
//             <Text style={styles.dcButtonText}>DC</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// const SalesAggregates = () => {
//   const [salesData, setSalesData] = useState([]);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [showOrderDetails, setShowOrderDetails] = useState(false);
//   const [showAddSale, setShowAddSale] = useState(false); // Add this state
//   const [showFilter, setShowFilter] = useState(false);
//   // New state for branch functionality
//   const [selectedBranch, setSelectedBranch] = useState(null);
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [isAdmin, setIsAdmin] = useState(false);
//   const [defaultBranchId, setDefaultBranchId] = useState(null);

//   const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
//   const { branchesList } = useSelector((state) => state.Dash);
//   const dispatch = useDispatch();





//   // useEffect(() => {
//   //   const userRole = userDetails?.["custom:role"]?.toLowerCase();
//   //   const stockCompanyId = userDetails?.["custom:companyId"];
//   //   setLoading(true);
//   //   fetchSalesData();
//   // }, []);

//   useEffect(() => {
//     const userRole = userDetails?.["custom:role"]?.toLowerCase();
//     const stockCompanyId = userDetails?.["custom:companyId"];

//     if (userRole === "admin") {
//       setIsAdmin(true);
//       if (BranchesCount?.[0]?.branchesCount > 1) {
//         dispatch(GetBranchesList(
//           `companybranches/getBranches/${stockCompanyId}`,
//           null,
//           'onboard'
//         ));
//         setShowDropdown(true);
//         setSelectedBranch(null); // Set to null for "All" branches
//         fetchSalesData(null); // Fetch data for all branches
//       } else {
//         // Admin with single branch
//         const singleBranchId = BranchesCount?.[0]?.branchId;
//         setDefaultBranchId(singleBranchId);
//         setSelectedBranch(singleBranchId);
//         fetchSalesData(singleBranchId);
//       }
//     } else if (userRole === "manager") {
//       // Manager role
//       setIsAdmin(false);
//       const managerBranchId = userDetails?.["custom:branchId"];
//       setDefaultBranchId(managerBranchId);
//       fetchSalesData(managerBranchId);
//     }
//   }, [userDetails, BranchesCount]);

//   // Add useEffect to watch for selectedBranch changes
//   useEffect(() => {
//     // Call fetchSalesData for both null and non-null values
//     fetchSalesData(selectedBranch);
//   }, [selectedBranch]);



//   const handleSaleAdded = () => {
//     setLoading(true);
//     fetchSalesData(selectedBranch);
//   };

//   const fetchSalesData = async (branchId, filters = null) => {
//     try {
//       const body = {
//         companyId: userDetails?.["custom:companyId"],
//         branchId: isAdmin ? branchId : defaultBranchId,
//         ...(filters && {
//           startDate: filters.startDate,
//           endDate: filters.endDate,
//           branch: filters.branch
//         })
//       };

//       setLoading(true);
//       const response = await PostDataRequest(
//         "orders/directSalesAlongWithFilters",
//         body,
//         'default'
//       );
//  console.log("sale data response :: ",response)
//       if (response?.status === 200 || response?.status === 201) {
//         setSalesData(response.data);
//       }
//     } catch (error) {
//       handleApiError(error, 'Error fetching sales data');
//     } finally {
//       setLoading(false);
//     }
//   };

//    // Transform branches data for dropdown
//     const branchesData = [
//     { label: "All", value: null },
//     ...(branchesList?.map(branch => ({
//       label: branch.branchName,
//       value: branch.id
//     })) || [])
//   ];

//   const handleOrderPress = (order) => {
//     setSelectedOrder(order);
//     setShowOrderDetails(true);
//   };
//   const renderSaleItem = ({ item }) => (
//     <TouchableOpacity style={styles.saleCard}>
//       {/* <View style={styles.iconContainer}> */}
//       <View>
//         {/* <Image
//           source={{ uri: 'vehicle' }}
//           style={styles.truckIcon}
//           resizeMode="contain"
//         /> */}
//         <SvgUri
//           uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/whitetruck.svg'}
//           height={52}
//           width={52}
//         />
//       </View>
//       <View style={styles.saleInfo}>
//         <Text style={styles.saleId}>{item.id}</Text>
//         <Text style={styles.saleDate}>{item.createdAt}</Text>
//       </View>
//       <TouchableOpacity
//         style={styles.arrowContainer}
//         onPress={() => handleOrderPress(item)}
//       >
//         <SvgUri
//           uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/fowardoutline.svg'}
//           height={28}
//           width={28}
//         />

//       </TouchableOpacity>
//     </TouchableOpacity>
//   );

//   const filteredSales = salesData.filter(sale =>
//     sale.id.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//        <LinearGradient  colors={['#FFFFFF', '#5372E7']} style={styles.container}>
//       <View style={styles.header}>
//         <View style={styles.searchContainer}>
//           <Image
//             source={{ uri: 'search' }}
//             style={styles.searchIcon}
//             resizeMode="contain"
//           />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search"
//             placeholderTextColor="#666"
//             value={searchQuery}
//             onChangeText={setSearchQuery}
//           />
//         </View>
//         <TouchableOpacity
//               style={styles.filterButton}
//               onPress={() => setShowFilter(true)}
//             >
//           <Image
//             source={{ uri: 'filters' }}
//             style={styles.filterIcon}
//             resizeMode="contain"
//           />
//         </TouchableOpacity>
//         <TouchableOpacity style={styles.addButton}
//          onPress={() => setShowAddSale(true)}
//         >
//           <Text style={styles.addButtonText}>Add Sales</Text>
//         </TouchableOpacity>
//       </View>

//        {loading && <Loading />}
//        { salesData.length > 0 ? (
//         <View style={{paddingBottom:140}}>
//         <FlatList
//           data={filteredSales}
//           renderItem={renderSaleItem}
//           keyExtractor={item => item.id}
//           contentContainerStyle={styles.listContainer}
//           showsVerticalScrollIndicator={false}
//         />
//         </View>
//       ) : (
//         <View style={styles.noDataContainer}>

//           <SvgUri 
//           uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/nodata.svg'}
//           style={styles.noDataImage}
//           />

//         </View>
//       )}


//      {/* )} */}
//       <OrderDetailsModal
//         visible={showOrderDetails}
//         onClose={() => setShowOrderDetails(false)}
//         orderDetails={selectedOrder}
//       />
//       <FilterModal
//         visible={showFilter}
//         onClose={() => setShowFilter(false)}
//         branchesData={branchesData}
//         showDropdown={isAdmin && BranchesCount?.[0]?.branchesCount > 1} // Only show if admin with multiple branches
//         onApplyFilters={(filters) => {
//           if (filters) {
//             fetchSalesData(filters.branch, {
//               startDate: filters.startDate,
//               endDate: filters.endDate,

//             });
//              // Update the selected branch state to keep UI consistent
//       setSelectedBranch(filters.branch);
//           } else {
//             fetchSalesData(selectedBranch);
//           }
//         }}
//       />
//       <AddSaleModal
//   visible={showAddSale}
//   onClose={() => setShowAddSale(false)}
//   onSaleAdded={handleSaleAdded}
// />
// {/* </LinearGradient> */}
// </LinearGradient> 
//     </SafeAreaView>
//   );
// };


// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   linear: {
//     flex: 1,
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingVertical:5,
//     gap: 8,
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#FFFFFF',
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     height: 40,
//   },
//   searchIcon: {
//     width: 20,
//     height: 20,
//     tintColor: '#666',
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     color: '#000',
//     fontSize: 16,
//   },
//   filterButton: {
//     backgroundColor: '#298573',
//     padding: 8,
//     borderRadius: 8,
//     height: 40,
//     width: 40,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   filterIcon: {
//     width: 24,
//     height: 24,
//     tintColor: '#FFFFFF',
//   },
//   addButton: {
//     backgroundColor: '#298573',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//     height: 40,
//     justifyContent: 'center',
//   },
//   addButtonText: {
//     color: '#FFFFFF',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   listContainer: {
//     padding: 16,
//   },
//   saleCard: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#FFFFFF',
//     borderRadius: 12,
//     padding: 12,
//     marginBottom: 12,
//   },
//   iconContainer: {
//     backgroundColor: '#64C882',
//     padding: 12,
//     borderRadius: 32,
//     width: 50,
//     height: 50,
//   },
//   truckIcon: {
//     width: 24,
//     height: 24,
//     tintColor: '#FFFFFF',
//   },
//   saleInfo: {
//     flex: 1,
//     marginLeft: 12,
//   },
//   saleId: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#000',
//     marginBottom: 4,
//   },
//   saleDate: {
//     fontSize: 14,
//     color: '#666',
//   },
//   arrowContainer: {
//     padding: 8,
//   },
//   arrowIcon: {
//     width: 24,
//     height: 24,
//     tintColor: 'black',
//     transform: [{ rotate: "-180deg" }]
//   },
//   loader: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   // Modal Styles
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',
//   },
//   modalContent: {
//     backgroundColor: '#FFFFFF',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     height: '76%',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#000',
//   },
//   closeIcon: {
//     width: 24,
//     height: 24,
//     tintColor: '#000',
//   },
//   modalBody: {
//     padding: 16,

//    // marginBottom:100
//   },
//   detailRow: {
//     flexDirection: 'row',
//     paddingVertical: 8,
//   },
//   detailLabel: {
//     width: 120,
//     fontSize: 14,
//     color: '#666',
//   },
//   detailValue: {
//     flex: 1,
//     fontSize: 14,
//     color: '#000',
//   },
//   dcButton: {
//     backgroundColor: '#298573',
//     margin: 10,
//     padding: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   dcButtonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '600',
//   },

//    // Add new styles for branch dropdown
//    dropdownContainer: {
//     padding: 16,
//   },
//   dropdown: {
//     height: 50,
//     backgroundColor: 'white',
//     borderRadius: 8,
//     padding: 12,
//     borderWidth: 1.5,
//     borderColor: "gray"
//   },
//   messageText: {
//     textAlign: 'center',
//     marginTop: 20,
//     fontSize: 16,
//     color: '#666',
//   },
//   filterContainer: {
//     padding: 20,
//   },
//   filterTitle: {
//     fontSize: 20,
//     fontWeight: '600',
//     marginBottom: 20,
//     color: '#000',
//   },
//   filterSection: {
//     marginBottom: 20,
//   },
//   filterLabel: {
//     fontSize: 14,
//     color: '#666',
//     marginBottom: 8,
//   },
//   dateInput: {
//     backgroundColor: '#F5F6FA',
//     borderRadius: 8,
//     padding: 15,
//     borderWidth: 1,
//     borderColor: '#E5E5E5',
//   },
//   filterDropdown: {
//     backgroundColor: '#F5F6FA',
//     borderRadius: 8,
//     padding: 15,
//     borderWidth: 1,
//     borderColor: '#E5E5E5',
//   },
//   submitButton: {
//     backgroundColor: '#298573',
//     borderRadius: 8,
//     padding: 15,
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   submitButtonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   clearButton: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 8,
//     padding: 15,
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#298573',
//   },
//   clearButtonText: {
//     color: '#298573',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   noDataContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//   },
//   noDataImage: {
//     width: 120,
//     height: 120,
//     marginBottom: 16,
//    // opacity: 0.7,

//   },

// });


// export default SalesAggregates;
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
  Modal,
  ScrollView,
  Alert,
  Linking,
  SafeAreaView,
  RefreshControl
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { GetDataRequest, PostDataRequest } from '../../Utils/APIKit';
import { GetBranchesList } from '../../Redux/slices/DashboardSlice';
import Toast from "react-native-toast-message";
import { Dropdown } from 'react-native-element-dropdown';
import AddSaleModal from '../../Components/AddSaleModal';
import CustomModal from '../../Components/CustomModal';
import DatePicker from 'react-native-date-picker';
import { handleApiError } from '../../ErrorScreens/HandleErrors';
import { SvgUri } from 'react-native-svg';
import LinearGradient from 'react-native-linear-gradient';
import Loading from '../../Components/Loading';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const FilterModal = ({ visible, onClose, branchesData, onApplyFilters, showDropdown }) => {
  const today = new Date(); // Get today's date
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (visible) {
      resetToDefaults();
    }
  }, [visible]);

  const resetToDefaults = () => {
    const today = new Date();
    setStartDate(today);
    setEndDate(today);
    setSelectedBranch(null);
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).replace(/\//g, '-');
  };

  const handleSubmit = () => {
    // Format dates to YYYY-MM-DD
    const formatToDateString = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    onApplyFilters({
      startDate: formatToDateString(startDate),
      endDate: formatToDateString(endDate),
      branch: selectedBranch
    });
    onClose();
  };

  const clearFilters = () => {
    resetToDefaults();
    onApplyFilters({
      startDate: formatToDateString(today),
      endDate: formatToDateString(today),
      branch: null
    });
    onClose();
  };

  // Helper function to format date to YYYY-MM-DD
  const formatToDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return (
    <CustomModal visible={visible} onClose={onClose}>
      <View style={styles.filterContainer}>
        <Text style={styles.filterTitle}>Filters</Text>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Start Date</Text>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowStartDatePicker(true)}
          >
            <Text>{formatDate(startDate)}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>End Date</Text>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowEndDatePicker(true)}
          >
            <Text>{formatDate(endDate)}</Text>
          </TouchableOpacity>
        </View>

        {showDropdown && branchesData && branchesData.length > 0 && (
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Branch</Text>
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

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
        >
          <Text style={styles.submitButtonText}>Submit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearButton}
          onPress={clearFilters}
        >
          <Text style={styles.clearButtonText}>Clear Filter</Text>
        </TouchableOpacity>

        <DatePicker
          modal
          open={showStartDatePicker}
          date={startDate}
          mode="date"
          onConfirm={(date) => {
            setShowStartDatePicker(false)
            setStartDate(date)
          }}
          onCancel={() => {
            setShowStartDatePicker(false)
          }}
        />

        <DatePicker
          modal
          open={showEndDatePicker}
          date={endDate}
          mode="date"
          onConfirm={(date) => {
            setShowEndDatePicker(false)
            setEndDate(date)
          }}
          onCancel={() => {
            setShowEndDatePicker(false)
          }}
        />
      </View>
    </CustomModal>
  );
};

const OrderDetailsModal = ({ visible, onClose, orderDetails }) => {
  const getDeliveryChallan = () => {
    if (orderDetails?.id) {
      GetDataRequest(`orders/generateDCForIdDS/${orderDetails.id}`, null, 'default')
        .then((dcRes) => {
          console.log("Delivery Challan URL response:", dcRes);
          if (dcRes?.status === 200 || dcRes?.status === 201) {
            const dcUrl = dcRes.data.deliveryChallanUrl;
            return GetDataRequest(`orders/getPreSignedUrl/${dcUrl}`, null, 'default');
          } else {
            throw new Error("Failed to get Delivery Challan URL");
          }
        })
        .then((res) => {
          console.log("Pre-signed URL response:", res);
          if (res?.status === 200 || (res?.status === 201 && res.data?.url)) {
            return Linking.openURL(res.data.url);
          } else {
            throw new Error("Invalid pre-signed URL response");
          }
        })
        .then(() => {
          console.log("Successfully opened Delivery Challan URL");
        })
        .catch((error) => {
          console.error("Error in getDeliveryChallan:", error);
          let errorMessage = "Failed to download Delivery Challan";
          if (error.message === "Failed to get Delivery Challan URL") {
            errorMessage = "Unable to retrieve Delivery Challan. Please try again later.";
          } else if (error.message === "Invalid pre-signed URL response") {
            errorMessage = "Error in generating download link. Please contact support.";
          } else if (error.message.includes("EUNSPECIFIED")) {
            errorMessage = "Unable to open Delivery Challan. It may have been downloaded to your device.";
          }
          Alert.alert("Error", errorMessage);
        });
    } else {
      Alert.alert("Info", "No order selected");
    }
  };

  // Render a detail row with label and value
  const renderDetailRow = (label, value) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailColon}>:</Text>
      <Text style={styles.detailValue}>{value || 'N/A'}</Text>
    </View>
  );

  
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{orderDetails?.id}</Text>
            <TouchableOpacity onPress={onClose}>

              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/cancelblack.svg'
                }

                height={30}
                width={30}
              />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            {renderDetailRow('Name', orderDetails?.customerName || null)}
            {renderDetailRow('ProductName', orderDetails?.productName || null)}
            {renderDetailRow('Quantity', orderDetails?.quantityValueDs || null)}
            {renderDetailRow('Bill Amount', orderDetails?.billAmount || null)}
            {renderDetailRow('Pay Mode', orderDetails?.paymentMode || null)}
            {renderDetailRow('Pay Status', orderDetails?.paymentStatus || null)}
            {renderDetailRow('Vehicle No', orderDetails?.vehicleNo || null)}
            {renderDetailRow('Created On', orderDetails?.createdAt || null)}

          </ScrollView>

          <TouchableOpacity style={styles.dcButton} onPress={getDeliveryChallan}>
            <Text style={styles.dcButtonText}>DC</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const SalesAggregates = ({ navigation }) => {
  const [salesData, setSalesData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showAddSale, setShowAddSale] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [currentFilters, setCurrentFilters] = useState(null);
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
  const { branchesList } = useSelector((state) => state.Dash);
  const dispatch = useDispatch();

  // Initial setup based on user role
  // Initial setup when component mounts
  useEffect(() => {
    console.log('Component mounted - initializing data');
    setupByUserRole();

    // Add navigation listener as a backup method
    const unsubscribe = navigation?.addListener('focus', () => {
      if (!isFirstLoad) {
        console.log('Navigation listener: screen focused');
        refreshDataWithoutFilters();
      }
    });

    // Cleanup navigation listener
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [userDetails, BranchesCount]);

  const setupByUserRole = () => {
    const userRole = userDetails?.["custom:role"]?.toLowerCase();
    const stockCompanyId = userDetails?.["custom:companyId"];

    if (userRole === "admin") {
      setIsAdmin(true);
      if (BranchesCount?.[0]?.branchesCount > 1) {
        dispatch(GetBranchesList(
          `companybranches/getBranches/${stockCompanyId}`,
          null,
          'onboard'
        ));
        setShowDropdown(true);
        setSelectedBranch(null); // Set to null for "All" branches
        fetchSalesData(null); // Fetch data for all branches
      } else {
        // Admin with single branch
        const singleBranchId = BranchesCount?.[0]?.branchId;
        setDefaultBranchId(singleBranchId);
        setSelectedBranch(singleBranchId);
        fetchSalesData(singleBranchId);
      }
    } else if (userRole === "manager") {
      // Manager role
      setIsAdmin(false);
      const managerBranchId = userDetails?.["custom:branchId"];
      setDefaultBranchId(managerBranchId);
      fetchSalesData(managerBranchId);
    }
  };

  // React Navigation's useFocusEffect to refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const refreshOnFocus = async () => {
        // Skip refresh on initial mount since useEffect already handles initial data loading
        if (isFirstLoad) {
          setIsFirstLoad(false);
          return;
        }

        console.log('Screen focused - refreshing data without filters');
        await refreshDataWithoutFilters();
      };

      refreshOnFocus();

      return () => {
        // Cleanup when screen loses focus
        console.log('Screen unfocused');
      };
    }, [])  // Empty dependency array ensures it runs on every focus
  );

  // Add useEffect to watch for selectedBranch changes
  useEffect(() => {
    // Only run if not the first load (avoid double data fetch on init)
    if (!isFirstLoad) {
      fetchSalesData(selectedBranch, currentFilters);
    }
  }, [selectedBranch]);

  const handleSaleAdded = () => {
    setLoading(true);
    fetchSalesData(selectedBranch, currentFilters);
  };

  // Function to refresh data without any date filters
  const refreshDataWithoutFilters = async () => {
    console.log('Refreshing data without filters');
    setRefreshing(true);
    setCurrentFilters(null); // Clear any active filters

    try {
      const body = {
        companyId: userDetails?.["custom:companyId"],
        branchId: isAdmin ? selectedBranch : defaultBranchId
      };

      console.log('Fetching fresh data with body:', JSON.stringify(body));
      const response = await PostDataRequest(
        "orders/directSalesAlongWithFilters",
        body,
        'default'
      );

      if (response?.status === 200 || response?.status === 201) {
        console.log('Data refresh successful, items:', response.data.length);
        setSalesData(response.data);
      } else {
        console.log('Data refresh received unexpected status:', response?.status);
      }
    } catch (error) {
      console.error('Error in refreshDataWithoutFilters:', error);
      handleApiError(error, 'Error refreshing sales data');
    } finally {
      setRefreshing(false);
    }

    return true; // Return to indicate completion
  };

  const fetchSalesData = async (branchId, filters = null) => {
    try {
      const body = {
        companyId: userDetails?.["custom:companyId"],
        branchId: isAdmin ? branchId : defaultBranchId,
        ...(filters && {
          startDate: filters.startDate,
          endDate: filters.endDate,
          branch: filters.branch
        })
      };

      setLoading(true);
      const response = await PostDataRequest(
        "orders/directSalesAlongWithFilters",
        body,
        'default'
      );

      if (response?.status === 200 || response?.status === 201) {
        setSalesData(response.data);
      }
    } catch (error) {
      handleApiError(error, 'Error fetching sales data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle pull-to-refresh
  const onRefresh = useCallback(() => {
    console.log('Pull-to-refresh triggered');
    refreshDataWithoutFilters();
  }, []);

  // Transform branches data for dropdown
  const branchesData = [
    { label: "All", value: null },
    ...(branchesList?.map(branch => ({
      label: branch.branchName,
      value: branch.id
    })) || [])
  ];

  const handleOrderPress = (order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const renderSaleItem = ({ item }) => (
    <TouchableOpacity style={styles.saleCard}>
      <View>
        <SvgUri
          uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/whitetruck.svg'}
          height={52}
          width={52}
        />
      </View>
      <View style={styles.saleInfo}>
        <Text style={styles.saleId}>{item.id}</Text>
        <Text style={styles.saleDate}>{item.createdAt}</Text>
      </View>
      <TouchableOpacity
        style={styles.arrowContainer}
        onPress={() => handleOrderPress(item)}
      >
        <SvgUri
          uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/fowardoutline.svg'}
          height={28}
          width={28}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const filteredSales = salesData.filter(sale =>
    sale.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#FFFFFF', '#5372E7']} style={styles.container}>
        <View style={styles.header}>
          <View style={styles.searchContainer}>
            <Image
              source={{ uri: 'search' }}
              style={styles.searchIcon}
              resizeMode="contain"
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              placeholderTextColor="#666"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowFilter(true)}
          >
            <Image
              source={{ uri: 'filters' }}
              style={styles.filterIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddSale(true)}
          >
            <Text style={styles.addButtonText}>Add Sales</Text>
          </TouchableOpacity>
        </View>

        {loading && <Loading />}

        {salesData.length > 0 ? (
          <View style={{ paddingBottom: 80, flex: 1 }}>
            <FlatList
              data={filteredSales}
              renderItem={renderSaleItem}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={['#298573']}
                  tintColor={'#298573'}
                  progressViewOffset={10}
                />
              }
              onEndReachedThreshold={0.5}
            />
          </View>
        ) : (
          <View style={styles.noDataContainer}>
            <ScrollView
              contentContainerStyle={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={['#298573']}
                  tintColor={'#298573'}
                />
              }
            >
              <SvgUri
                uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/nodata.svg'}
                style={styles.noDataImage}
              />
            </ScrollView>
          </View>
        )}

        <OrderDetailsModal
          visible={showOrderDetails}
          onClose={() => setShowOrderDetails(false)}
          orderDetails={selectedOrder}
        />

        <FilterModal
          visible={showFilter}
          onClose={() => setShowFilter(false)}
          branchesData={branchesData}
          showDropdown={isAdmin && BranchesCount?.[0]?.branchesCount > 1}
          onApplyFilters={(filters) => {
            if (filters) {
              setCurrentFilters({
                startDate: filters.startDate,
                endDate: filters.endDate,
              });
              fetchSalesData(filters.branch, {
                startDate: filters.startDate,
                endDate: filters.endDate,
              });
              // Update the selected branch state to keep UI consistent
              setSelectedBranch(filters.branch);
            } else {
              setCurrentFilters(null);
              fetchSalesData(selectedBranch);
            }
          }}
        />

        <AddSaleModal
          visible={showAddSale}
          onClose={() => setShowAddSale(false)}
          onSaleAdded={handleSaleAdded}
        />
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  linear: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 5,
    gap: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    width: 20,
    height: 20,
    tintColor: '#666',
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#000',
    fontSize: 16,
  },
  filterButton: {
    backgroundColor: '#298573',
    padding: 8,
    borderRadius: 8,
    height: 40,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterIcon: {
    width: 24,
    height: 24,
    tintColor: '#FFFFFF',
  },
  addButton: {
    backgroundColor: '#298573',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  saleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  iconContainer: {
    backgroundColor: '#64C882',
    padding: 12,
    borderRadius: 32,
    width: 50,
    height: 50,
  },
  truckIcon: {
    width: 24,
    height: 24,
    tintColor: '#FFFFFF',
  },
  saleInfo: {
    flex: 1,
    marginLeft: 12,
  },
  saleId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  saleDate: {
    fontSize: 14,
    color: '#666',
  },
  arrowContainer: {
    padding: 8,
  },
  arrowIcon: {
    width: 24,
    height: 24,
    tintColor: 'black',
    transform: [{ rotate: "-180deg" }]
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },


  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  closeIcon: {
    width: 28,
    height: 28,
    tintColor: 'black',
  },
  modalBody: {
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    paddingVertical: 8,

  },
  detailLabel: {
    width: 140,
    fontSize: 18,
 
    color: '#333',
    fontWeight: '400',
  },
  detailColon: {
    width: 15,
    fontSize: 18,
    color: '#666',
  },
  detailValue: {
    flex: 1,
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
  },
  dcButton: {
    backgroundColor: '#298573',
    margin: 16,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  dcButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
  filterContainer: {
    padding: 20,
  },
  filterTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    color: '#000',
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  dateInput: {
    backgroundColor: '#F5F6FA',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  filterDropdown: {
    backgroundColor: '#F5F6FA',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  submitButton: {
    backgroundColor: '#298573',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#298573',
  },
  clearButtonText: {
    color: '#298573',
    fontSize: 16,
    fontWeight: '600',
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noDataImage: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },
});

export default SalesAggregates;