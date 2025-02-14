// // LogisticsTab.js
// import { View, Text, StyleSheet } from 'react-native';
// import React from 'react';

// const LogisticsTab = ({ branchId,companyId }) => {
//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Logistics</Text>
//       <Text>Branch ID: {branchId}</Text>
//       <Text>Company ID: {companyId}</Text>
//       {/* Add your logistics related components here */}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     padding: 16,
//   },
//   title: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 16,
//   },
// });

// export default LogisticsTab;
import React, { useState, useCallback, useEffect } from 'react';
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
  SafeAreaView
} from 'react-native';
import { PostDataRequest } from '../../Utils/APIKit';
import BottomSheet from '../CustomBottomSheet';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../Utils/Dimensions';
import Loading from '../Loading';
import { handleApiError } from '../../ErrorScreens/HandleErrors';
const { width, height } = Dimensions.get('window');
const BRANDCOLOR = '#00695C';
5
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
  const [modalVisible, setModalVisible] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [logisticsData, setLogisticsData] = useState({
    bool: false,
    value: []
  });

  useEffect(() => {
    console.log('Component mounted with:', { branchId, companyId });
    if (branchId && companyId) {
      console.log('Fetching logistics data...');
      getLogisticsData();
    } else {
      console.log('Missing required props:', { branchId, companyId });
    }
  }, [branchId, companyId]);

 
  const getLogisticsData = async () => {
    if (!companyId || !branchId) {
      console.error('Missing companyId or branchId');
      return;
    }

    setLoading(true);

    const body = {
      companyId: companyId,
      categoryType: "bricks",
      branchId: branchId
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
    'TRACTOR': '🚜',
    '6 WHEEL': '🚛',
    '10 WHEEL': '🚚',
    '12 WHEEL': '🚛'
  };

  const renderVehicleCard = ({ item, index }) => {
    const data = JSON.parse(item?.preferenceValue || '{}');
    const isFirstItem = index === 0;

    return (
      <TouchableOpacity
        style={[
          styles.vehicleCard,
          isFirstItem ? { backgroundColor: BRANDCOLOR } : { backgroundColor: '#D9D9D9' }
        ]}
        onPress={() => {
          setSelected({ ...item, preferenceValue: data });
          setModalVisible(true);
          setOpenModal(true);
        }}
      >
        <Text style={[
          styles.vehicleIcon,
          { color: isFirstItem ? '#FFFFFF' : '#000000' }
        ]}>
          {vehicleIcons[item?.preferenceName] || '🚛'}
        </Text>
        <Text style={[
          styles.vehicleType,
          { color: isFirstItem ? '#FFFFFF' : '#000000' }
        ]}>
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

      {/* <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      > */}

      {/* this bottom sheet scrollview problem------ */}
      {openModal && (<BottomSheet setOpenModal={setOpenModal} close={true} closeOnBackdropPress={true}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        >
          <View style={{ height: SCREEN_HEIGHT * 0.45, paddingHorizontal: 15, backgroundColor: "transparent" }}>
            <SafeAreaView style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <ScrollView style={styles.modalScrollContent}>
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
                </ScrollView>
              </View>
            </SafeAreaView>
          </View>
        </ScrollView>
      </BottomSheet>
      )}

      {/* {openModal && (
        <BottomSheet setOpenModal={setOpenModal} close={true} closeOnBackdropPress={true}>
          <View style={{ flex: 1, paddingHorizontal: 15, backgroundColor: "transparent" }}>
            <SafeAreaView style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <ScrollView
                  style={styles.modalScrollContent}
                  nestedScrollEnabled={true}
                  showsVerticalScrollIndicator={false}
                >
                  {selected && (
                    <>
                      <ItemRow head="Vehicle Type" value={selected.preferenceName?.toUpperCase()} index={0} />
                      <ItemRow head="Base Kms Upto" value={selected.preferenceValue?.base_kms} index={1} />
                      <ItemRow head="Base Charge" value={`₹${selected.preferenceValue?.base_charge}`} index={2} />
                      <ItemRow head="Slab1 Kms Upto" value={selected.preferenceValue?.slab1_kms} index={3} />
                      <ItemRow head="Slab1 Charges/Km" value={`₹${selected.preferenceValue?.slab1_charge}`} index={4} />
                      <ItemRow head="Slab2 Kms Upto" value={selected.preferenceValue?.slab2_kms} index={5} />
                      <ItemRow head="Slab2 Charges/Km" value={`₹${selected.preferenceValue?.slab2_charge}`} index={6} />
                      <ItemRow head="Last Modified Date" value={selected.updatedAt ? formatDate(selected.updatedAt) : '-'} index={7} />
                      <ItemRow head="Modified By" value={selected.updatedBy || '-'} index={8} />
                      <ItemRow head="Round Trip" value={selected.preferenceValue?.round_trip_kms} index={9} />
                    </>
                  )}
                </ScrollView>
              </View>
            </SafeAreaView>
          </View>
        </BottomSheet>
      )} */}


    </View >
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    // padding: 5,
    // backgroundColor:"red",
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16
  },
  vehicleCard: {
    flex: 1,
    margin: 8,
    padding: 20,
    // backgroundColor: '#008080',
    borderRadius: 12,
    minHeight: 80,
    maxWidth: SCREEN_WIDTH / 2.3,
    // paddingBottom:50,
    marginHorizontal: 15
  },
  vehicleIcon: {
    fontSize: 24,
    marginBottom: 8
  },
  vehicleType: {
    fontSize: 16,
    fontWeight: '500'
  },
  modalContainer: {
    flex: 1,
    // backgroundColor: 'rgba(0, 0, 0, 0.5)',
    // justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: height * 0.9,
    // backgroundColor:"red"
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(0, 0, 0, 0.87)'
  },
  modalScrollContent: {
    flex: 1
  },
  closeButton: {
    padding: 8
  },
  closeButtonText: {
    fontSize: 20,
    color: '#000'
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  evenRow: {
    backgroundColor: '#FFF'
  },
  oddRow: {
    backgroundColor: '#F4F4F4'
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
  }
});

export default LogisticsTab;