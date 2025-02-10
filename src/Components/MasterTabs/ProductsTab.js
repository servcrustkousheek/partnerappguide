// // ProductsTab.js
// import { View, Text, StyleSheet } from 'react-native';
// import React from 'react';

// const ProductsTab = ({ branchId }) => {
//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Products</Text>
//       <Text>Branch ID: {branchId}</Text>
//       {/* Add your products related components here */}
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

// export default ProductsTab;
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Platform,
    Modal,
    Dimensions
  } from 'react-native';
  import React, { useState, useCallback } from 'react';
  import { useFocusEffect } from '@react-navigation/native';
  import Toast from 'react-native-toast-message';
  import Loading from '../Loading';
  import { PostDataRequest } from '../../Utils/APIKit';
  import EditProduct from '../EditProduct';

  const { width } = Dimensions.get('window');
  
  const ProductsTab = ({ branchId, companyId }) => {
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);

    const handleApiError = (error) => {
      if (error.response) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: error.response.data.errorMessage || 'Something went wrong',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Network Error',
          text2: 'Please check your internet connection',
        });
      }
    };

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
            // Sort products: ACTIVE first, then INACTIVE
            const sortedProducts = [...res.data].sort((a, b) => {
              if (a.productStatus === 'ACTIVE' && b.productStatus !== 'ACTIVE') return -1;
              if (a.productStatus !== 'ACTIVE' && b.productStatus === 'ACTIVE') return 1;
              return a.productName.localeCompare(b.productName);
            });
            setProducts(sortedProducts);
          }
        })
        .catch((err) => {
          handleApiError(err);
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
  
    const onRefresh = useCallback(() => {
      setRefreshing(true);
      getProducts().finally(() => setRefreshing(false));
    }, [getProducts]);

    const handleEditPress = () => {
      setModalVisible(false);
      setEditModalVisible(true);
    };

    const ProductDetailsModal = () => (
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedProduct?.productName}</Text>
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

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

            {selectedProduct?.pricePerUnitExclPfCharges !== 0 ? (
              <TouchableOpacity 
                style={styles.editButton}
                onPress={handleEditPress}
              >
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.disabledText}>Due to Price Per Unit 0 we can't Edit</Text>
            )}
          </View>
        </View>
      </Modal>
    );
  
    const renderProductItem = ({ item }) => (
      <TouchableOpacity
        style={[
          styles.productCard,
          { opacity: item.productStatus === 'ACTIVE' ? 1 : 0.5 }
        ]}
        onPress={() => {
          setSelectedProduct(item);
          setModalVisible(true);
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
        <ProductDetailsModal />
        <EditProduct
          onClose={() => {
            setEditModalVisible(false);
          }}
          onConfirm={() => {
            setEditModalVisible(false);
            getProducts(); // Refresh the products list after edit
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
      </View>
    );
  };
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F5F6FA'
    },
    productGrid: {
      padding: 8
    },
    productCard: {
      flex: 1,
      margin: 8,
      padding: 16,
      backgroundColor: '#FFF',
      borderRadius: 12,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      minHeight: 100
    },
    productName: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 8
    },
    productStatus: {
      fontSize: 14,
      color: '#666'
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center'
    },
    modalContent: {
      width: width * 0.9,
      backgroundColor: 'white',
      borderRadius: 12,
      padding: 20
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '600'
    },
    closeButton: {
      padding: 8
    },
    closeButtonText: {
      fontSize: 20,
      color: '#666'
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
    disabledText: {
      textAlign: 'center',
      marginTop: 20,
      color: '#666'
    }
  });
  
  export default ProductsTab;