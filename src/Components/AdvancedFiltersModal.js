import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Dimensions,
  Pressable,
  SafeAreaView,
} from 'react-native';
import React, { useState } from 'react';
import { Picker } from '@react-native-picker/picker';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const AdvancedFiltersModal = ({
  visible,
  onClose,
  onApply,
  saleType = 'directsales',
  onSaleTypeChange,
  initialFilters = {},
}) => {
  const [filters, setFilters] = useState({
    saleType: initialFilters.saleType || saleType,
    financialSettings: initialFilters.financialSettings || 'Rate Card',
    customerType: initialFilters.customerType || 'B2C',
    selectUnit: initialFilters.selectUnit || 'CFT',
    status: initialFilters.status || 'Active',
  });

  const handleClearAll = () => {
    const defaultFilters = {
      saleType: saleType,
      financialSettings: 'Rate Card',
      customerType: 'B2C',
      selectUnit: 'CFT',
      status: 'Active',
    };
    setFilters(defaultFilters);
  };

  const handleApplyFilters = () => {
    onApply(filters);
    onClose();
  };

  const handleSaleTypeChange = (value) => {
    setFilters(prev => ({
      ...prev,
      saleType: value
    }));
    if (onSaleTypeChange) {
      onSaleTypeChange(value);
    }
  };

  const isDirectSales = filters.saleType === 'directsales';

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <Pressable
        style={styles.overlay}
        onPress={onClose}
      >
        <Pressable
          style={styles.modalContent}
          onPress={(e) => e.stopPropagation()}
        >
          <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTitle}>
                <Text style={styles.filterIcon}>⊞</Text>
                <View>
                  <Text style={styles.headerText}>Advanced Filters</Text>
                  <Text style={styles.headerSubtext}>Refine your search results</Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Filters Content */}
            <ScrollView
              style={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <View style={styles.filterContainer}>
                
                {/* Sale Type Filter */}
                <View style={styles.filterGroup}>
                  <Text style={styles.label}>Sale Type</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={filters.saleType}
                      onValueChange={handleSaleTypeChange}
                      style={styles.picker}
                    >
                      <Picker.Item label="E-Sales" value="esales" />
                      <Picker.Item label="Direct Sales" value="directsales" />
                    </Picker>
                  </View>
                </View>

                {/* Financial Settings - Only for Direct Sales */}
                {isDirectSales && (
                  <View style={styles.filterGroup}>
                    <Text style={styles.label}>Financial Settings</Text>
                    <View style={styles.pickerWrapper}>
                      <Picker
                        selectedValue={filters.financialSettings}
                        onValueChange={(value) => setFilters(prev => ({
                          ...prev,
                          financialSettings: value
                        }))}
                        style={styles.picker}
                      >
                        <Picker.Item label="Rate Card" value="Rate Card" />
                        <Picker.Item label="GST Settings" value="GST Settings" />
                      </Picker>
                    </View>
                  </View>
                )}

                {/* Customer Type Filter */}
                <View style={styles.filterGroup}>
                  <Text style={styles.label}>Customer Type</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={filters.customerType}
                      onValueChange={(value) => setFilters(prev => ({
                        ...prev,
                        customerType: value
                      }))}
                      style={styles.picker}
                    >
                      <Picker.Item label="B2C" value="B2C" />
                      <Picker.Item label="B2B" value="B2B" />
                    </Picker>
                  </View>
                </View>

                {/* Select Unit Filter */}
                <View style={styles.filterGroup}>
                  <Text style={styles.label}>Select Unit</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={filters.selectUnit}
                      onValueChange={(value) => setFilters(prev => ({
                        ...prev,
                        selectUnit: value
                      }))}
                      style={styles.picker}
                    >
                      <Picker.Item label="CFT" value="CFT" />
                      <Picker.Item label="TON" value="TON" />
                    </Picker>
                  </View>
                </View>

                {/* Status Filter */}
                <View style={styles.filterGroup}>
                  <Text style={styles.label}>Status</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={filters.status}
                      onValueChange={(value) => setFilters(prev => ({
                        ...prev,
                        status: value
                      }))}
                      style={styles.picker}
                    >
                      <Picker.Item label="Active" value="Active" />
                      <Picker.Item label="In-Active" value="In-Active" />
                    </Picker>
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Footer Buttons */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleClearAll}
                activeOpacity={0.7}
              >
                <Text style={styles.clearButtonText}>Clear All</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyButton}
                onPress={handleApplyFilters}
                activeOpacity={0.85}
              >
                <Text style={styles.applyButtonText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: SCREEN_HEIGHT * 0.85,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: '#008080',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 18,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  filterIcon: {
    fontSize: 20,
    color: '#FFFFFF',
    marginRight: 12,
    marginTop: 2,
  },
  headerText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtext: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  closeIcon: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '300',
    marginTop: -2,
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  filterContainer: {
    gap: 8,
  },
  filterGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    color: '#333',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#FAFAFA',
  },
  clearButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: '#D0D0D0',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  applyButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#008080',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default AdvancedFiltersModal;