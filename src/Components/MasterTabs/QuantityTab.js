
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Pressable } from 'react-native';
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { PostDataRequest } from '../../Utils/APIKit';
import Loading from '../Loading';
import EditQuantity from '../EditQuantity';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../../Utils/Dimensions';
import { SvgUri } from 'react-native-svg';
import { useSelector } from 'react-redux';

const QuantityTab = ({ branchId, companyId }) => {
  const { userDetails } = useSelector(state => state.Auth);
  const [loading, setLoading] = useState(false);
  const [quantities, setQuantities] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [userRole, setUserRole] = useState(null);

  const bottomSheetRef = useRef(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const snapPoints = useMemo(() => ['70%', '70%'], []);

  // Set user role on component mount
  useEffect(() => {
    if (userDetails && userDetails["custom:role"]) {
      setUserRole(userDetails["custom:role"]);
    }
  }, [userDetails]);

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
console.warn("Quantities api hit")
    setLoading(true);
    const body = {
      companyId: companyId,
     // categoryType: "stoneaggregate",
      branchId: branchId
    };
  //  PostDataRequest("quantity/allQuantitiesBasedOnBranch", body, 'default')
  PostDataRequest("tyreType/allTyreTypesBasedOnBranch", body, 'default')
      .then(res => {
        console.log("Quantities api hit",res)
        if (res?.status === 200 || res?.status === 201) {
          const sortedData = sortByStatus(res?.data);
          setQuantities(sortedData);
          console.log("fiter quantity :: ",sortedData)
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
      console.log("sortedbystaus :: ",a.status)
      if (a.status === 'ACTIVE' && b.status !== 'ACTIVE') {
        return -1;
      }
      if (a.status !== 'ACTIVE' && b.status === 'ACTIVE') {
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

  const handleItemPress = (item) => {
    setSelectedItem(item);
    
    // For manager role, directly open edit modal
    if (userRole === "manager") {
      setEditItem(item);
      setEditModalVisible(true);
    } else {
      // For other roles, show details first
      setOpenModal(true);
      setIsSheetOpen(true);
      bottomSheetRef.current?.expand();
    }
  };

  const QuantityCard = ({ item }) => {
    const isActive = item.status === 'ACTIVE';
    return (
      <Pressable
        onPress={() => handleItemPress(item)}
        style={[
          styles.card,
          !isActive && styles.inactiveCard,
          { backgroundColor: item.status === 'ACTIVE' ? '#FFFFFF' : '#18181840' }
        ]}
      >
        <Text style={[
          styles.quantityText,
          !isActive && styles.inactiveText
        ]}>
          {item.tyreTypeName}
        </Text>
        <Text style={[
          styles.statusText,
          !isActive && styles.inactiveText
        ]}>
          CFT: {item.capacityCft}
        </Text>
        <Text style={[
          styles.statusText,
          !isActive && styles.inactiveText
        ]}>
         Ton: {item.capacityTon}
        </Text>
        <Text style={[
          styles.quantityStatus,
          !isActive && styles.inactiveText
        ]}>
          {item.status}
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
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/cancelblack.svg'
                  }
                  height={30}
                  width={30}
                />
              </TouchableOpacity>
            </View>

            <BottomSheetScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetscroll}>
              <View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status</Text>
                  <Text style={styles.detailValue}>{selectedItem.status}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Quantity</Text>
                  <Text style={styles.detailValue}>{selectedItem.tyreTypeName}</Text>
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
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    minHeight: 80,
    maxWidth: SCREEN_WIDTH / 2.3,
  },
  inactiveCard: {
    backgroundColor: '#808080',
  },
  quantityText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  quantityStatus: {
    fontSize: 14,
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
    color: '#000000',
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
    paddingBottom: 40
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
});

export default QuantityTab;