// //  QuantityTab.js;

// import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Pressable, ScrollView } from 'react-native';
// import React, { useState, useEffect, useCallback } from 'react';
// import { PostDataRequest } from '../../Utils/APIKit';
// import Loading from '../Loading';
// import EditQuantity from '../EditQuantity';
// import BottomSheet from '../CustomBottomSheet';
// import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../../Utils/Dimensions';

// const QuantityTab = ({ branchId, companyId }) => {
//   const [loading, setLoading] = useState(false);
//   const [quantities, setQuantities] = useState([]);
//   const [refreshing, setRefreshing] = useState(false);
//   const [selectedItem, setSelectedItem] = useState(null);
//   const [modalVisible, setModalVisible] = useState(false);
//   const [editItem, setEditItem] = useState(null);
//   const [editModalVisible, setEditModalVisible] = useState(false);
//   const [openModal, setOpenModal] = useState(false);

//   const handleEditSuccess = () => {
//     setEditModalVisible(false);
//     setEditItem(null);
//     getQuantities(); // Refresh the list
//   };

//   const getQuantities = useCallback(() => {
//     if (!companyId || !branchId) {
//       console.error("Missing companyId or branchId");
//       return;
//     }

//     setLoading(true);
//     const body = {
//       companyId: companyId,
//       categoryType: "stoneaggregate",
//       branchId: branchId
//     };

//     PostDataRequest("quantity/allQuantitiesBasedOnBranch", body, 'default')
//       .then(res => {
//         if (res?.status === 200 || res?.status === 201) {
//           // Filter out quantities with value 0 and then sort by status
//           const filteredData = res?.data.filter(item => item.quantityValue !== 0);
//           const sortedData = sortByStatus(filteredData);
//           setQuantities(sortedData);
//         }
//       })
//       .catch(err => {
//         console.error("Error fetching quantities:", err);
//         handleApiError(err, 'Error fetching order counts');
//       })
//       .finally(() => {
//         setLoading(false);
//         setRefreshing(false);
//       });
//   }, [branchId, companyId]);

//   const sortByStatus = (data) => {
//     return [...data].sort((a, b) => {
//       if (a.quantityStatus === 'ACTIVE' && b.quantityStatus !== 'ACTIVE') {
//         return -1;
//       }
//       if (a.quantityStatus !== 'ACTIVE' && b.quantityStatus === 'ACTIVE') {
//         return 1;
//       }
//       return 0;
//     });
//   };

//   useEffect(() => {
//     getQuantities();
//   }, [getQuantities]);

//   const onRefresh = useCallback(() => {
//     setRefreshing(true);
//     getQuantities();
//   }, [getQuantities]);

//   const formatDate = (dateString) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString();
//   };

//   const formatTime = (dateString) => {
//     const date = new Date(dateString);
//     return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
//   };

//   const QuantityCard = ({ item }) => {
//     const isActive = item.quantityStatus === 'ACTIVE';
//     return (
//       <Pressable
//         onPress={() => {
//           setSelectedItem(item);
//           setModalVisible(true);
//           setOpenModal(true);
//         }}
//         style={[
//           styles.card,
//           { backgroundColor: isActive ? '#FFFFFF' : '#18181840' }
//         ]}
//       >
//         <Text style={[styles.quantityText, !isActive && styles.inactiveText]}>
//           {item.quantityValue}
//         </Text>
//         <Text style={[styles.statusText, !isActive && styles.inactiveText]}>
//           {item.quantityStatus}
//         </Text>
//       </Pressable>
//     );
//   };

//   if (loading && !refreshing) {
//     return <Loading />;
//   }

//   return (
//     <>
//       <View style={styles.container}>
//         <FlatList
//           data={quantities}
//           renderItem={({ item }) => <QuantityCard item={item} />}
//           keyExtractor={(item) => item.id}
//           numColumns={2}
//           contentContainerStyle={styles.listContainer}
//           refreshControl={
//             <RefreshControl
//               refreshing={refreshing}
//               onRefresh={onRefresh}
//               colors={['#0000FF']}
//             />
//           }
//         />
//       </View>

//       {openModal && (
//         <BottomSheet setOpenModal={setOpenModal} close={true} closeOnBackdropPress={true}>
//           <ScrollView showsVerticalScrollIndicator={false}>
//             <View style={{ height: SCREEN_HEIGHT * 0.45, paddingHorizontal: 15, backgroundColor: "transparent" }}>
//               <View>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Status</Text>
//                   <Text style={styles.detailValue}>{selectedItem.quantityStatus}</Text>
//                 </View>

//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Quantity</Text>
//                   <Text style={styles.detailValue}>{selectedItem.quantityValue}</Text>
//                 </View>

//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Last Modified Date</Text>
//                   <Text style={styles.detailValue}>{formatDate(selectedItem.updatedAt)}</Text>
//                 </View>

//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Time</Text>
//                   <Text style={styles.detailValue}>{formatTime(selectedItem.updatedAt)}</Text>
//                 </View>

//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Modified By</Text>
//                   <Text style={styles.detailValue}>{selectedItem.updatedBy}</Text>
//                 </View>

//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Created on</Text>
//                   <Text style={styles.detailValue}>{formatDate(selectedItem.createdAt)}</Text>
//                 </View>

//                 <TouchableOpacity
//                   style={styles.editButton}
//                   onPress={() => {
//                     setEditItem(selectedItem);
//                     setEditModalVisible(true);
//                     setOpenModal(false);
//                   }}
//                 >
//                   <Text style={styles.editButtonText}>Edit</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </ScrollView>
//         </BottomSheet>
//       )}

//       <EditQuantity
//         visible={editModalVisible}
//         item={editItem}
//         onClose={() => {
//           setEditModalVisible(false);
//           setEditItem(null);
//         }}
//         onSave={handleEditSuccess}
//       />
//     </>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: 'transparent',
//   },
//   listContainer: {
//     padding: 16,
//   },
//   card: {
//     flex: 1,
//     margin: 8,
//     padding: 20,
//     borderRadius: 12,
//     minHeight: 80,
//     maxWidth: SCREEN_WIDTH / 2.3,
//   },
//   quantityText: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#000',
//     marginBottom: 4,
//   },
//   statusText: {
//     fontSize: 14,
//     color: '#000',
//     textTransform: 'uppercase',
//   },
//   inactiveText: {
//     color: '#999',
//   },
//   detailRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: '#EEEEEE',
//   },
//   detailLabel: {
//     fontSize: 16,
//     color: '#666',
//   },
//   detailValue: {
//     fontSize: 16,
//     color: '#000',
//     fontWeight: '500',
//   },
//   editButton: {
//     backgroundColor: '#008080',
//     padding: 15,
//     borderRadius: 8,
//     marginTop: 20,
//     alignItems: 'center',
//   },
//   editButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//   },
// });

// export default QuantityTab;



// QuantityTab.js
// QuantityTab.js
import { View, Text, StyleSheet, FlatList, RefreshControl, Modal, TouchableOpacity, Pressable, ScrollView } from 'react-native';
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { PostDataRequest } from '../../Utils/APIKit';
import Loading from '../Loading';
import EditQuantity from '../EditQuantity';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../../Utils/Dimensions';
import { SvgUri } from 'react-native-svg';

const QuantityTab = ({ branchId, companyId }) => {
  const [loading, setLoading] = useState(false);
  const [quantities, setQuantities] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const bottomSheetRef = useRef(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  // Snap points define the BottomSheet height levels
  const snapPoints = useMemo(() => ['70%', '70%'], []);
  const [openModal, setOpenModal] = useState(false);

  const handleEditSuccess = () => {
    setEditModalVisible(false);
    setEditItem(null);
    getQuantities(); // Refresh the list
  };

  const getQuantities = useCallback(() => {
    if (!companyId || !branchId) {
      console.error("Missing companyId or branchId");
      return;
    }

    setLoading(true);
    const body = {
      companyId: companyId,
      categoryType: "stoneaggregate",
      branchId: branchId
    };
    PostDataRequest("quantity/allQuantitiesBasedOnBranch", body, 'default')
      .then(res => {
        if (res?.status === 200 || res?.status === 201) {
          const sortedData = sortByStatus(res?.data);
          setQuantities(sortedData);
        }
      })
      .catch(err => {
        console.error("Error fetching quantities:", err);
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, [branchId, companyId]);

  const sortByStatus = (data) => {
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
    getQuantities();
  }, [getQuantities]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getQuantities();
  }, [getQuantities]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const QuantityCard = ({ item }) => {
    const isActive = item.quantityStatus === 'ACTIVE';
    return (
      <Pressable
        onPress={() => {
          setSelectedItem(item);
          setModalVisible(true);
          setOpenModal(true);
          setIsSheetOpen(true);
          bottomSheetRef.current?.expand(); // Open the BottomSheet
        }}
        style={[
          styles.card,
          !isActive && styles.inactiveCard,
          { backgroundColor: item.quantityStatus === 'ACTIVE' ? '#FFFFFF' : '#18181840' }
        ]}
      >
        <Text style={[
          styles.quantityText,
          !isActive && styles.inactiveText
        ]}>
          {item.quantityValue}
        </Text>
        <Text style={[
          styles.statusText,
          !isActive && styles.inactiveText
        ]}>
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
          data={quantities}
          renderItem={({ item }) => <QuantityCard item={item} />}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#0000FF']}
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
              <Text style={styles.modalTitle}>Quantity Details</Text>
              <TouchableOpacity
                onPress={() => {
                  setIsSheetOpen(false);
                  bottomSheetRef.current?.close();
                }}>
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/compressclose.svg'
                  }
                  height={32}
                  width={32}
                />
              </TouchableOpacity>
            </View>




            <BottomSheetScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetscroll}>

              {/* add this to code */}
              <View >
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status</Text>
                  <Text style={styles.detailValue}>{selectedItem.quantityStatus}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Quantity</Text>
                  <Text style={styles.detailValue}>{selectedItem.quantityValue}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Last Modified Date</Text>
                  <Text style={styles.detailValue}>{formatDate(selectedItem.updatedAt)}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Time</Text>
                  <Text style={styles.detailValue}>{formatTime(selectedItem.updatedAt)}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Modified By</Text>
                  <Text style={styles.detailValue}>{selectedItem.updatedBy}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Created on</Text>
                  <Text style={styles.detailValue}>{formatDate(selectedItem.createdAt)}</Text>
                </View>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => {
                    setEditItem(selectedItem);
                    setEditModalVisible(true);
                    setOpenModal(false);
                    bottomSheetRef.current?.close();
                  }}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
              </View>

            </BottomSheetScrollView>

          </BottomSheet>


        </>
      )}

      <EditQuantity
        visible={editModalVisible}
        item={editItem}
        onClose={() => {
          setEditModalVisible(false);
          setEditItem(null);
        }}
        onSave={handleEditSuccess}
      />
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
    backgroundColor: "green",
    borderRadius: 12,
    minHeight: 80,
    maxWidth: SCREEN_WIDTH / 2.3,
  },
  inactiveCard: {
    backgroundColor: '#F5F5F5',
  },
  quantityText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    color: '#000',
    textTransform: 'uppercase',
  },
  inactiveText: {
    color: '#999',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
  },
  detailValue: {
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
  },
  editButton: {
    backgroundColor: '#008080',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  sheetscroll: {
    // paddingHorizontal: 15,
    paddingBottom: 40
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
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    // backgroundColor: 'black',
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

export default QuantityTab;