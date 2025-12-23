import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { PostDataRequest } from '../Utils/APIKit';
import { handleApiError } from '../ErrorScreens/HandleErrors';
import EditRCard from './EditRCard';
import EditGST from './EditGST';

const DirectSales = ({ branchId, companyId, searchText = '', appliedFilters = {} }) => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedGST, setSelectedGST] = useState(null);
  const [editGSTModalVisible, setEditGSTModalVisible] = useState(false);
  const [gstSettings, setGstSettings] = useState([]);
  const [editModalVisible, setEditModalVisible] = useState(false);

  // Get the selected screen type from filters
  const selectedScreen = appliedFilters?.financialSettings || 'Rate Card';
  const selectedCustomerType = appliedFilters?.customerType || 'B2C';
  const selectedUnit = appliedFilters?.unit || 'CFT';
  const selectedStatus = appliedFilters?.status || 'Active'; // Get status from filters

  // Filter products based on search text AND status
  const filteredProducts = products.filter(product => {
    // Search filter
    const matchesSearch = product.productName.toLowerCase().includes(searchText.toLowerCase());
    
    // Status filter
    const statusValue = selectedStatus === 'Active' ? 'ACTIVE' : 'INACTIVE';
    const matchesStatus = product.priceStatus === statusValue;
    
    return matchesSearch && matchesStatus;
  });

  // Filter GST settings based on search text AND status
  const filteredGstSettings = gstSettings.filter(gst => {
    // Search filter
    const matchesSearch = gst.preferenceDisplayname.toLowerCase().includes(searchText.toLowerCase());
    
    // Status filter - GST settings use preferenceStatus 'YES' for active, 'NO' for inactive
    const statusValue = selectedStatus === 'Active' ? 'YES' : 'NO';
    const matchesStatus = gst.preferenceStatus === statusValue;
    
    return matchesSearch && matchesStatus;
  });

  const getProducts = useCallback(() => {
    if (!branchId || !companyId) return;

    setLoading(true);
    const body = {
      companyId: companyId,
      branchId: branchId,
      customerType: selectedCustomerType.toLowerCase()
    };

    PostDataRequest("products/allForProductsScreenByBranchForDirectSales", body, 'default')
      .then((res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("direct sales products :: ", res.data);
          setProducts(res.data);
        }
      })
      .catch((err) => {
        handleApiError(err, 'Error fetching products');
      })
      .finally(() => setLoading(false));
  }, [branchId, companyId, selectedCustomerType]);

  const getGSTSettings = useCallback(() => {
    if (!branchId || !companyId) return;

    setLoading(true);
    const body = {
      companyId: companyId,
      categoryType: "stoneAggregate",
      branchId: branchId,
      customerType: selectedCustomerType.toLowerCase()
    };

    PostDataRequest("preferences/getPreferencesByBranchIdNew/e_gst_ds", body, 'default')
      .then((res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("GST settings :: ", res.data);
          setGstSettings(res.data);
        }
      })
      .catch((err) => {
        handleApiError(err, 'Error fetching GST settings');
      })
      .finally(() => setLoading(false));
  }, [branchId, companyId, selectedCustomerType]);

  useEffect(() => {
    if (selectedScreen === 'Rate Card') {
      getProducts();
    } else if (selectedScreen === 'GST Settings') {
      getGSTSettings();
    }
  }, [selectedScreen, selectedCustomerType, branchId, companyId]);

  const ProductCard = ({ product }) => {
    const isActive = product.priceStatus === 'ACTIVE';
    const displayPrice = selectedUnit === 'TON' 
      ? (product.priceInTONs || product.pricePerUnit)
      : product.pricePerUnit;

    return (
      <View style={[
        styles.card,
        { borderLeftColor: isActive ? '#22c55e' : '#ef4444', borderLeftWidth: 4 }
      ]}>
        <TouchableOpacity
          onPress={() => {
            setSelectedProduct(product);
            setEditModalVisible(true);
          }}>
          <View>
            <View style={styles.cardHeader}>
              <Text style={styles.productName}>{product.productName}</Text>
              <View style={[
                styles.statusBadge,
                { backgroundColor: isActive ? '#dcfce7' : '#fee2e2' }
              ]}>
                <Text style={[
                  styles.statusText,
                  { color: isActive ? '#16a34a' : '#dc2626' }
                ]}>
                  {isActive ? 'Active' : 'In-Active'}
                </Text>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.unitText}>₹/{selectedUnit}</Text>
              <Text style={styles.priceText}>{displayPrice}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const GSTCard = ({ gstSetting }) => {
    const isActive = gstSetting.preferenceStatus === 'YES';

    return (
      <View style={[
        styles.gstCard,
        { borderLeftColor: isActive ? '#22c55e' : '#ef4444', borderLeftWidth: 4 }
      ]}>
        <TouchableOpacity
          onPress={() => {
            setSelectedGST(gstSetting);
            setEditGSTModalVisible(true);
          }}>
          <View style={styles.gstCardContent}>
            <View style={styles.gstHeader}>
              <Text style={styles.gstTitle}>{gstSetting.preferenceDisplayname}</Text>
              <Text style={styles.gstValue}>{gstSetting.preferenceValue} %</Text>
            </View>

            <View style={[
              styles.gstStatusBadge,
              { backgroundColor: isActive ? '#dcfce7' : '#fee2e2' }
            ]}>
              <Text style={[
                styles.gstStatusText,
                { color: isActive ? '#16a34a' : '#dc2626' }
              ]}>
                {isActive ? 'Active' : 'In-Active'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const RateCardScreen = () => (
    <View style={styles.contentContainer}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#148B7E" />
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product, index) => (
              <ProductCard key={product.id || index} product={product} />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {products.length > 0 
                  ? 'No products found' 
                  : 'No products available'}
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );

  const GSTSettingsScreen = () => (
    <View style={styles.contentContainer}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#148B7E" />
          <Text style={styles.loadingText}>Loading GST settings...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {filteredGstSettings.length > 0 ? (
            filteredGstSettings.map((gstSetting, index) => (
              <GSTCard key={gstSetting.id || index} gstSetting={gstSetting} />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {gstSettings.length > 0 
                  ? `No GST settings found for "${searchText}"` 
                  : 'No GST settings available'}
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );

  // Show the appropriate screen based on financialSettings filter
  const renderContent = () => {
    if (selectedScreen === 'Rate Card') {
      return <RateCardScreen />;
    } else if (selectedScreen === 'GST Settings') {
      return <GSTSettingsScreen />;
    }
    return <RateCardScreen />;
  };

  return (
    <View style={styles.container}>
      {/* Header with filter info */}
      <View style={styles.filterInfoContainer}>
        <Text style={styles.filterInfoText}>
          Showing: {selectedScreen} • {selectedCustomerType} • {selectedUnit} • {selectedStatus}
        </Text>
      </View>

      {/* Content Area */}
      {renderContent()}

      {/* Edit Rate Card Modal */}
      <EditRCard
        visible={editModalVisible}
        item={selectedProduct}
        onClose={() => {
          setEditModalVisible(false);
          setSelectedProduct(null);
        }}
        onSave={() => {
          getProducts();
          setEditModalVisible(false);
          setSelectedProduct(null);
        }}
      />

      {/* Edit GST Modal */}
      <EditGST
        visible={editGSTModalVisible}
        item={selectedGST}
        onClose={() => {
          setEditGSTModalVisible(false);
          setSelectedGST(null);
        }}
        onSave={() => {
          getGSTSettings();
          setEditGSTModalVisible(false);
          setSelectedGST(null);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  filterInfoContainer: {
    backgroundColor: '#E0F2F1',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  filterInfoText: {
    fontSize: 13,
    color: '#148B7E',
    fontWeight: '500',
  },
  contentContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
  },

  // Product Card Styles
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  unitText: {
    fontSize: 14,
    color: '#666',
  },
  priceText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
  },

  // GST Card Styles
  gstCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  gstCardContent: {
    gap: 12,
  },
  gstHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gstTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  gstValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
  },
  gstStatusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  gstStatusText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default DirectSales;