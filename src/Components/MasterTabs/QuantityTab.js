// // // QuantityTab.js
// // import { View, Text, StyleSheet } from 'react-native';
// // import React from 'react';

// // const QuantityTab = ({ branchId ,companyId}) => {
// //   return (
// //     <View style={styles.container}>
// //       <Text style={styles.title}>Quantity</Text>
// //       <Text>Branch ID: {branchId}</Text>
// //       <Text>comapany ID: {companyId}</Text>
// //       {/* Add your quantity related components here */}
// //     </View>
// //   );
// // };

// // const styles = StyleSheet.create({
// //   container: {
// //     flex: 1,
// //     padding: 16,
// //   },
// //   title: {
// //     fontSize: 18,
// //     fontWeight: 'bold',
// //     marginBottom: 16,
// //   },
// // });

// // export default QuantityTab;

// // QuantityTab.js
// // QuantityTab.js
// import { View, Text, StyleSheet, FlatList, RefreshControl, Modal, TouchableOpacity, Pressable, ScrollView } from 'react-native';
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

//   // const [modalVisible, setModalVisible] = useState(false);
//   const [openModal, setOpenModal] = useState(false);

//   // const [editModalVisible, setEditModalVisible] = useState(false);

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
//           const sortedData = sortByStatus(res?.data);
//           setQuantities(sortedData);
//         }
//       })
//       .catch(err => {
//         console.error("Error fetching quantities:", err);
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
//           !isActive && styles.inactiveCard,
//           { backgroundColor: item.quantityStatus === 'ACTIVE' ? '#FFFFFF' : '#18181840' }
//         ]}
//       >
//         <Text style={[
//           styles.quantityText,
//           !isActive && styles.inactiveText
//         ]}>
//           {item.quantityValue}
//         </Text>
//         <Text style={[
//           styles.statusText,
//           !isActive && styles.inactiveText
//         ]}>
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

//       {openModal && (<BottomSheet setOpenModal={setOpenModal} close={true} closeOnBackdropPress={true}>
//         <ScrollView showsVerticalScrollIndicator={false}>
//           <View style={{ height: SCREEN_HEIGHT * 0.45, paddingHorizontal: 15, backgroundColor: "transparent" }}>


//             <View>
//               <View style={styles.detailRow}>
//                 <Text style={styles.detailLabel}>Status</Text>
//                 <Text style={styles.detailValue}>{selectedItem.quantityStatus}</Text>
//               </View>

//               <View style={styles.detailRow}>
//                 <Text style={styles.detailLabel}>Quantity</Text>
//                 <Text style={styles.detailValue}>{selectedItem.quantityValue}</Text>
//               </View>

//               <View style={styles.detailRow}>
//                 <Text style={styles.detailLabel}>Last Modified Date</Text>
//                 <Text style={styles.detailValue}>{formatDate(selectedItem.updatedAt)}</Text>
//               </View>

//               <View style={styles.detailRow}>
//                 <Text style={styles.detailLabel}>Time</Text>
//                 <Text style={styles.detailValue}>{formatTime(selectedItem.updatedAt)}</Text>
//               </View>

//               <View style={styles.detailRow}>
//                 <Text style={styles.detailLabel}>Modified By</Text>
//                 <Text style={styles.detailValue}>{selectedItem.updatedBy}</Text>
//               </View>

//               <View style={styles.detailRow}>
//                 <Text style={styles.detailLabel}>Created on</Text>
//                 <Text style={styles.detailValue}>{formatDate(selectedItem.createdAt)}</Text>
//               </View>
//               <TouchableOpacity
//                 style={styles.editButton}
//                 onPress={() => {
//                   setEditItem(selectedItem);
//                   setEditModalVisible(true);
//                   setOpenModal(false);
//                 }}
//               >
//                 <Text style={styles.editButtonText}>Edit</Text>
//               </TouchableOpacity>
//             </View>


//           </View>

//         </ScrollView >
//       </BottomSheet>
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
//     // backgroundColor: '#008080',
//     backgroundColor: "green",
//     borderRadius: 12,
//     minHeight: 80,
//     maxWidth: SCREEN_WIDTH / 2.3,
//     // paddingBottom:50
//   },
//   inactiveCard: {
//     backgroundColor: '#F5F5F5',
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
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalContent: {
//     backgroundColor: 'white',
//     borderRadius: 20,
//     padding: 20,
//     width: '80%',
//     maxHeight: '80%',
//   },
//   closeButton: {
//     position: 'absolute',
//     right: 10,
//     top: 10,
//     padding: 10,
//   },
//   closeButtonText: {
//     fontSize: 24,
//     color: '#666',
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

import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Pressable, ScrollView } from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import { PostDataRequest } from '../../Utils/APIKit';
import Loading from '../Loading';
import EditQuantity from '../EditQuantity';
import BottomSheet from '../CustomBottomSheet';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../../Utils/Dimensions';

const QuantityTab = ({ branchId, companyId }) => {
  const [loading, setLoading] = useState(false);
  const [quantities, setQuantities] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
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
          // Filter out quantities with value 0 and then sort by status
          const filteredData = res?.data.filter(item => item.quantityValue !== 0);
          const sortedData = sortByStatus(filteredData);
          setQuantities(sortedData);
        }
      })
      .catch(err => {
        console.error("Error fetching quantities:", err);
        handleApiError(err, 'Error fetching order counts');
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
        }}
        style={[
          styles.card,
          { backgroundColor: isActive ? '#FFFFFF' : '#18181840' }
        ]}
      >
        <Text style={[styles.quantityText, !isActive && styles.inactiveText]}>
          {item.quantityValue}
        </Text>
        <Text style={[styles.statusText, !isActive && styles.inactiveText]}>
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
        <BottomSheet setOpenModal={setOpenModal} close={true} closeOnBackdropPress={true}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={{ height: SCREEN_HEIGHT * 0.45, paddingHorizontal: 15, backgroundColor: "transparent" }}>
              <View>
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
                  }}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </BottomSheet>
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
    borderRadius: 12,
    minHeight: 80,
    maxWidth: SCREEN_WIDTH / 2.3,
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
});

export default QuantityTab;