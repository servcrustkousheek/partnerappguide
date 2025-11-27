import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { PostDataRequest } from '../Utils/APIKit';
import { handleApiError } from '../ErrorScreens/HandleErrors';
import EditRCard from './EditRCard';
import EditGST from './EditGST';
const DirectSales = ({ branchId, companyId }) => {
  const [loading, setLoading] = useState(false);
  const [selectedScreen, setSelectedScreen] = useState('Rate Card');
  const [selectedCustomerType, setSelectedCustomerType] = useState('B2C');
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // const [gst, setGst] = useState([]);
  const [selectedGST, setSelectedGST] = useState(null);
  const [editGSTModalVisible, setEditGSTModalVisible] = useState(false);

  const [gstSettings, setGstSettings] = useState([]);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [showScreenDropdown, setShowScreenDropdown] = useState(false);
  const [showCustomerTypeDropdown, setShowCustomerTypeDropdown] = useState(false);

  const screenOptions = ['Rate Card', 'GST Settings'];
  const customerTypeOptions = ['B2C', 'B2B'];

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
          console.log("direct sales page :: ", res.data);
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
          console.log("GST settings page :: ", res.data);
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
  }, [selectedScreen, selectedCustomerType]);

  const Dropdown = ({ options, selected, onSelect, isOpen, setIsOpen }) => (
    <View style={styles.dropdownContainer}>
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text style={styles.dropdownButtonText}>{selected}</Text>
        <Text style={styles.dropdownIcon}>{isOpen ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {isOpen && (
        <View style={styles.dropdownList}>
          {options.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.dropdownItem,
                selected === option && styles.dropdownItemSelected
              ]}
              onPress={() => {
                onSelect(option);
                setIsOpen(false);
              }}
            >
              <Text style={styles.dropdownItemText}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const ProductCard = ({ product }) => {
    const isActive = product.priceStatus === 'ACTIVE';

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
              <Text style={styles.unitText}>₹/CFT</Text>
              <Text style={styles.priceText}>{product.pricePerUnit}</Text>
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
          <Text>Loading...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {products.length > 0 ? (
            products.map((product, index) => (
              <ProductCard key={product.id || index} product={product} />
            ))
          ) : (
            <Text style={styles.emptyText}>No products available</Text>
          )}
        </ScrollView>
      )}
    </View>
  );

  const GSTSettingsScreen = () => (
    <View style={styles.contentContainer}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {gstSettings.length > 0 ? (
            gstSettings.map((gstSetting, index) => (
              <GSTCard key={gstSetting.id || index} gstSetting={gstSetting} />
            ))
          ) : (
            <Text style={styles.emptyText}>No GST settings available</Text>
          )}
        </ScrollView>
      )}
    </View>

  );

  return (
    <View style={styles.container}>
      {/* Dropdowns Row */}
      <View style={styles.dropdownRow}>
        <Dropdown
          options={screenOptions}
          selected={selectedScreen}
          onSelect={setSelectedScreen}
          isOpen={showScreenDropdown}
          setIsOpen={setShowScreenDropdown}
        />

        <Dropdown
          options={customerTypeOptions}
          selected={selectedCustomerType}
          onSelect={setSelectedCustomerType}
          isOpen={showCustomerTypeDropdown}
          setIsOpen={setShowCustomerTypeDropdown}
        />
      </View>

      {/* Content Area */}
      {selectedScreen === 'Rate Card' ? <RateCardScreen /> : <GSTSettingsScreen />}


        {/* Update EditRCard component call at the bottom */}
      <EditRCard
        visible={editModalVisible}
        item={selectedProduct}
        onClose={() => {
          setEditModalVisible(false);
          setSelectedProduct(null);
        }}
        onSave={() => {
          getProducts(); // Refresh the products list
          setEditModalVisible(false);
          setSelectedProduct(null);
        }}
      />

      <EditGST
        visible={editGSTModalVisible}
        item={selectedGST}
        onClose={() => {
          setEditGSTModalVisible(false);
          setSelectedGST(null);
        }}
        onSave={() => {
          getGSTSettings(); // Refresh the products list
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
    // backgroundColor: '#f5f5f5',
  },
  dropdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
    zIndex: 1000,
  },
  dropdownContainer: {
    flex: 1,
    position: 'relative',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#000',
  },
  dropdownIcon: {
    fontSize: 12,
    color: '#666',
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1001,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemSelected: {
    backgroundColor: '#f5f5f5',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#000',
  },
  contentContainer: {
    flex: 1,
    zIndex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginTop: 40,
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