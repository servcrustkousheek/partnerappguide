// import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   Platform,
//   RefreshControl,
//   Dimensions,
//   Modal,
//   ScrollView,
//   SafeAreaView,
//   KeyboardAvoidingView,
//   Pressable
// } from 'react-native';
// import { PostDataRequest } from '../../Utils/APIKit';
// import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
// import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../Utils/Dimensions';
// import Loading from '../Loading';
// import { SvgUri } from 'react-native-svg';
// import { BRANDCOLOR } from '../../Utils/Colors';
// // const { width, height } = Dimensions.get('window');

// 5
// const formatDate = (dateString) => {
//   if (!dateString) return '-';
//   const date = new Date(dateString);
//   return date.toLocaleDateString('en-US', {
//     year: 'numeric',
//     month: 'long',
//     day: 'numeric'
//   });
// };

// const LogisticsTab = ({ branchId, companyId }) => {
//   const [loading, setLoading] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);
//   const [selected, setSelected] = useState(null);
//   const [selectedVehicle, setSelectedVehicle] = useState(null);
//   const [modalVisible, setModalVisible] = useState(false);
//   const [logisticsData, setLogisticsData] = useState({
//     bool: false,
//     value: []
//   });

//   const bottomSheetRef = useRef(null);
//   const [isSheetOpen, setIsSheetOpen] = useState(false);
//   // Snap points define the BottomSheet height levels
//   const snapPoints = useMemo(() => ['80%', '80%'], []);
//   const [openModal, setOpenModal] = useState(false);


//   useEffect(() => {
//     console.log('Component mounted with:', { branchId, companyId });
//     if (branchId && companyId) {
//       console.log('Fetching logistics data...');
//       getLogisticsData();
//     } else {
//       console.log('Missing required props:', { branchId, companyId });
//     }
//   }, [branchId, companyId]);

//   const handleApiError = (error) => {
//     console.error('API Error:', error);
//     console.error('Error details:', {
//       message: error.message,
//       status: error.response?.status,
//       data: error.response?.data
//     });
//   };

//   const getLogisticsData = async () => {
//     if (!companyId || !branchId) {
//       console.error('Missing companyId or branchId');
//       return;
//     }

//     setLoading(true);

//     const body = {
//       companyId: companyId,
//       categoryType: "stoneaggregate",
//       branchId: branchId,
//     };
//     console.log("logistic body :: ", body);
//     try {
//       const response = await PostDataRequest('preferences/getPreferencesByBranchId/distance', body, 'default');

//       if (response?.status === 200) {
//         setLogisticsData({ bool: false, value: response.data });
//       }
//     } catch (error) {
//       handleApiError(error, 'Error fetching order counts');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const onRefresh = useCallback(() => {
//     setRefreshing(true);
//     getLogisticsData().finally(() => setRefreshing(false));
//   }, [branchId, companyId]);

//   const ItemRow = ({ head, value, index }) => (
//     <View style={[styles.row, index % 2 !== 0 ? styles.evenRow : styles.oddRow]}>
//       <Text style={styles.rowLabel}>{head}</Text>
//       <Text style={styles.rowValue}>{value}</Text>
//     </View>
//   );

//   // Vehicle icons mapping
//   const vehicleIcons = {
//     'TRACTOR': 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Tractor%20Black.svg',
//     '6WHEEL': 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/6%20Wheel%20Black.svg',
//     '10WHEEL': 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/10%20Wheel%20Black.svg',
//     '12WHEEL': 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/12%20Wheel%20Black.svg'
//   };

//   const renderVehicleCard = ({ item, index }) => {
//     const data = JSON.parse(item?.preferenceValue || '{}');
//     const isFirstItem = index === 0;

//     // Normalize preferenceName for consistent mapping
//     const preferenceName = item?.preferenceName?.trim().toUpperCase();
//     const vehicleIcon = vehicleIcons[preferenceName];

//     // Check if the current item is selected
//     const isSelected = selectedVehicle === preferenceName;

//     return (
//       <TouchableOpacity
//         style={[
//           styles.vehicleCard,
//           { backgroundColor: isSelected ? BRANDCOLOR : '#D9D9D9' } // Change background on selection
//         ]}
//         onPress={() => {
//           setSelected({ ...item, preferenceValue: data });
//           setSelectedVehicle(preferenceName); // Update selected tab
//           setModalVisible(true);
//           setOpenModal(true);
//           bottomSheetRef.current?.expand(); // Open the BottomSheet
//         }}
//       >

//         {/* Render SVG if the vehicleIcon exists, else show a default fallback */}
//         <View>
//           {vehicleIcon ? (
//             <SvgUri
//               uri={vehicleIcon}
//               height={34}
//               width={34}
//             />
//           ) : (
//             <Text style={[
//               styles.vehicleIcon,
//               { color: isFirstItem ? '#FFFFFF' : '#000000' }
//             ]}>
//               🚛
//             </Text>
//           )}
//         </View>
//         {/* </Text> */}
//         <Text style={[styles.vehicleType, { color: isSelected ? '#FFFFFF' : '#000000' }]}>
//           {item?.preferenceName}
//         </Text>
//       </TouchableOpacity>
//     );
//   };
//   if (loading) {
//     return <Loading />;
//   }

//   return (
//     <View style={styles.container}>
//       <FlatList
//         data={logisticsData.value}
//         renderItem={renderVehicleCard}
//         keyExtractor={(item, index) => index.toString()}
//         numColumns={2}
//         columnWrapperStyle={styles.columnWrapper}
//         refreshControl={
//           <RefreshControl
//             refreshing={refreshing}
//             onRefresh={onRefresh}
//             colors={[BRANDCOLOR]}
//             tintColor={BRANDCOLOR}
//           />
//         }
//       />
//       {/* this bottom sheet scrollview problem------ */}
//       {openModal && (
//         <>

//           <View style={styles.overlay}>
//             <Pressable
//               style={styles.transparentBackground}
//               onPress={() => {
//                 setIsSheetOpen(false);
//                 setOpenModal(false);
//                 bottomSheetRef.current?.close();
//               }} />
//           </View>

//           <BottomSheet
//             ref={bottomSheetRef}
//             index={1}
//             snapPoints={snapPoints}
//             handleComponent={null}
//             style={{ paddingHorizontal: 15 }}
//             onChange={(index) => {
//               if (index === -1) {
//                 setOpenModal(false);
//                 setIsSheetOpen(false);
//               }
//             }}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Logistics Details</Text>
//               <TouchableOpacity
//                 onPress={() => {
//                   setIsSheetOpen(false);
//                   bottomSheetRef.current?.close();
//                 }}>
//                 <SvgUri
//                   uri={
//                     'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/cancelblack.svg'
//                   }
//                   height={30}
//                   width={30}
//                 />
//               </TouchableOpacity>
//             </View>



//             <BottomSheetScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetscroll}>

//               {/* add this to code */}

//               <View style={{ paddingBottom: 0 }}> {/* Added container View */}
//                 {selected && (
//                   <>
//                     <ItemRow head="Vehicle Type" value={selected.preferenceName?.toUpperCase()} index={0} />
//                     <ItemRow head="Base Kms Upto" value={selected.preferenceValue?.base_kms} index={1} />
//                     <ItemRow head="Base Charge" value={`₹${selected.preferenceValue?.base_charge}`} index={2} />
//                     <ItemRow head="Slab1 Kms Upto" value={selected.preferenceValue?.slab1_kms} index={3} />
//                     <ItemRow head="Slab1 Charges/Km" value={`₹${selected.preferenceValue?.slab1_charge}`} index={4} />
//                     <ItemRow head="Slab2 Kms Upto" value={selected.preferenceValue?.slab2_kms} index={5} />
//                     <ItemRow head="Slab2 Charges/Km" value={`₹${selected.preferenceValue?.slab2_charge}`} index={6} />
//                     <ItemRow
//                       head="Last Modified Date"
//                       value={selected.updatedAt ? formatDate(selected.updatedAt) : '-'}
//                       index={7}
//                     />
//                     <ItemRow head="Modified By" value={selected.updatedBy || '-'} index={8} />
//                     <ItemRow head="Round Trip" value={selected.preferenceValue?.round_trip_kms} index={9} />
//                   </>
//                 )}
//               </View>




//             </BottomSheetScrollView>
//           </BottomSheet>

//         </>
//       )}
//     </View>

//   )
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: 'transparent',
//   },
//   columnWrapper: {
//     justifyContent: 'space-between',
//     marginBottom: 16
//   },
//   vehicleCard: {
//     flex: 1,
//     marginTop: 5,
//     padding: 2,
//     borderRadius: 12,
//     minHeight: 80,
//     maxWidth: SCREEN_WIDTH / 2.3,
//     marginHorizontal: 15,
//     justifyContent: "center",
//     alignItems: "center"
//   },
//   vehicleIcon: {
//     fontSize: 24,

//   },
//   vehicleType: {
//     fontSize: 16,
//     fontWeight: '500',
//     paddingBottom: 5
//   },

//   closeButton: {
//     padding: 8
//   },
//   row: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     padding: 16,
//     borderBottomWidth: 0.5,
//     borderColor: "gray"

//   },
//   evenRow: {
//     backgroundColor: '#FFF'
//   },
//   oddRow: {
//     backgroundColor: '#FFF'
//   },
//   rowLabel: {
//     fontSize: 15,
//     color: '#000',
//     flex: 1
//   },
//   rowValue: {
//     fontSize: 15,
//     color: '#000',
//     fontWeight: '500'
//   },
//   sheetscroll: {
//     // paddingHorizontal: 15,
//     paddingBottom: 100,
//     // backgroundColor:"green"
//   },
//   overlay: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent overlay
//     justifyContent: "flex-end", // Ensures BottomSheet stays at the bottom
//   },
//   transparentBackground: {
//     flex: 1, // Takes full space above the BottomSheet
//   },
//   closeIconWrapper: {
//     // width: 50,
//     // height: 50,
//     borderRadius: 25,
//     justifyContent: 'flex-start',
//     alignItems: 'flex-end',
//     // backgroundColor: 'white',
//   },
//   closeIcon: {
//     fontSize: 25,
//     fontWeight: 'bold',
//     color: 'white',
//     color: "black"
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingVertical: 15,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
//     // backgroundColor: "red"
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
// });

// export default LogisticsTab;

import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  RefreshControl,
  Dimensions,
  Modal,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Pressable
} from 'react-native';
import { PostDataRequest } from '../../Utils/APIKit';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../Utils/Dimensions';
import Loading from '../Loading';
import { SvgUri } from 'react-native-svg';
import { BRANDCOLOR } from '../../Utils/Colors';
// const { width, height } = Dimensions.get('window');

const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const LogisticsTab = ({ branchId, companyId }) => {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [logisticsData, setLogisticsData] = useState({
    bool: false,
    value: []
  });

  const bottomSheetRef = useRef(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  // Snap points define the BottomSheet height levels
  const snapPoints = useMemo(() => ['80%', '80%'], []);
  const [openModal, setOpenModal] = useState(false);


  useEffect(() => {
    console.log('Component mounted with:', { branchId, companyId });
    if (branchId && companyId) {
      console.log('Fetching logistics data...');
      getLogisticsData();
    } else {
      console.log('Missing required props:', { branchId, companyId });
    }
  }, [branchId, companyId]);

  const handleApiError = (error) => {
    console.error('API Error:', error);
    console.error('Error details:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
  };

  const getLogisticsData = async () => {
    if (!companyId || !branchId) {
      console.error('Missing companyId or branchId');
      return;
    }

    setLoading(true);

    const body = {
      companyId: companyId,
      categoryType: "stoneaggregate",
      branchId: branchId,
    };
    console.log("logistic body :: ", body);
    try {
      const response = await PostDataRequest('preferences/getPreferencesByBranchId/distance', body, 'default');

      if (response?.status === 200) {
        setLogisticsData({ bool: false, value: response.data });
      }
    } catch (error) {
      handleApiError(error, 'Error fetching order counts');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getLogisticsData().finally(() => setRefreshing(false));
  }, [branchId, companyId]);

  const ItemRow = ({ head, value, index }) => (
    <View style={[styles.row, index % 2 !== 0 ? styles.evenRow : styles.oddRow]}>
      <Text style={styles.rowLabel}>{head}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );

  // Vehicle icons mapping
  const vehicleIcons = {
    'TRACTOR': 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Tractor%20Black.svg',
    '6WHEEL': 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/6%20Wheel%20Black.svg',
    '10WHEEL': 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/10%20Wheel%20Black.svg',
    '12WHEEL': 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/12%20Wheel%20Black.svg'
  };

  const renderVehicleCard = ({ item, index }) => {
    const data = JSON.parse(item?.preferenceValue || '{}');
    const isFirstItem = index === 0;

    // Normalize preferenceName for consistent mapping
    const preferenceName = item?.preferenceName?.trim().toUpperCase();
    const vehicleIcon = vehicleIcons[preferenceName];

    // Check if the current item is selected
    const isSelected = selectedVehicle === preferenceName;

    return (
      <TouchableOpacity
        style={[
          styles.vehicleCard,
          { backgroundColor: isSelected ? BRANDCOLOR : '#D9D9D9' } // Change background on selection
        ]}
        onPress={() => {
          setSelected({ ...item, preferenceValue: data });
          setSelectedVehicle(preferenceName); // Update selected tab
          setModalVisible(true);
          setOpenModal(true);
          bottomSheetRef.current?.expand(); // Open the BottomSheet
        }}
      >
        {/* Render SVG if the vehicleIcon exists, else show a default fallback */}
        <View>
          {vehicleIcon ? (
            <SvgUri
              uri={vehicleIcon}
              height={34}
              width={34}
            />
          ) : (
            <Text style={[
              styles.vehicleIcon,
              { color: isFirstItem ? '#FFFFFF' : '#000000' }
            ]}>
              🚛
            </Text>
          )}
        </View>
        
        <Text style={[styles.vehicleType, { color: isSelected ? '#FFFFFF' : '#000000' }]}>
          {item?.preferenceName}
        </Text>
      </TouchableOpacity>
    );
  };
  
  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={logisticsData.value}
        renderItem={renderVehicleCard}
        keyExtractor={(item, index) => index.toString()}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[BRANDCOLOR]}
            tintColor={BRANDCOLOR}
          />
        }
      />
      {/* Bottom sheet */}
      {openModal && (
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
            index={1}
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
              <Text style={styles.modalTitle}>Logistics Details</Text>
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
              {/* Content container */}
              <View style={{ paddingBottom: 0 }}>
                {selected && (
                  <>
                    <ItemRow head="Vehicle Type" value={selected.preferenceName?.toUpperCase()} index={0} />
                    <ItemRow head="Base Kms Upto" value={selected.preferenceValue?.base_kms} index={1} />
                    <ItemRow head="Base Charge" value={`₹${selected.preferenceValue?.base_charge}`} index={2} />
                    <ItemRow head="Slab1 Kms Upto" value={selected.preferenceValue?.slab1_kms} index={3} />
                    <ItemRow head="Slab1 Charges/Km" value={`₹${selected.preferenceValue?.slab1_charge}`} index={4} />
                    <ItemRow head="Slab2 Kms Upto" value={selected.preferenceValue?.slab2_kms} index={5} />
                    <ItemRow head="Slab2 Charges/Km" value={`₹${selected.preferenceValue?.slab2_charge}`} index={6} />
                    <ItemRow
                      head="Last Modified Date"
                      value={selected.updatedAt ? formatDate(selected.updatedAt) : '-'}
                      index={7}
                    />
                    <ItemRow head="Modified By" value={selected.updatedBy || '-'} index={8} />
                    <ItemRow head="Round Trip" value={selected.preferenceValue?.round_trip_kms} index={9} />
                  </>
                )}
              </View>
            </BottomSheetScrollView>
          </BottomSheet>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16
  },
  vehicleCard: {
    flex: 1,
    marginTop: 5,
    padding: 2,
    borderRadius: 12,
    minHeight: 80,
    maxWidth: SCREEN_WIDTH / 2.3,
    marginHorizontal: 15,
    justifyContent: "center",
    alignItems: "center"
  },
  vehicleIcon: {
    fontSize: 24,
  },
  vehicleType: {
    fontSize: 16,
    fontWeight: '500',
    paddingBottom: 5
  },
  closeButton: {
    padding: 8
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 0.5,
    borderColor: "gray"
  },
  evenRow: {
    backgroundColor: '#FFF'
  },
  oddRow: {
    backgroundColor: '#FFF'
  },
  rowLabel: {
    fontSize: 15,
    color: '#000',
    flex: 1
  },
  rowValue: {
    fontSize: 15,
    color: '#000',
    fontWeight: '500'
  },
  sheetscroll: {
    paddingBottom: 100,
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
    borderRadius: 25,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },
  closeIcon: {
    fontSize: 25,
    fontWeight: 'bold',
    color: 'black'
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

export default LogisticsTab;