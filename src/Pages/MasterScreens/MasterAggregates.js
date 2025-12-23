// MasterAggregates.js
import { View, Text, SafeAreaView, StyleSheet, TouchableOpacity, ScrollView, TextInput, Modal } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GetBranchesList } from '../../Redux/slices/DashboardSlice';
import { Dropdown } from 'react-native-element-dropdown';
import ProductsTab from '../../Components/MasterTabs/ProductsTab';
import QuantityTab from '../../Components/MasterTabs/QuantityTab';
import LogisticsTab from '../../Components/MasterTabs/LogisticsTab';
import PrebuyTab from '../../Components/MasterTabs/PrebuyTab';
import DirectSales from '../../Components/DirectSales';

import LinearGradient from 'react-native-linear-gradient';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../../Utils/Dimensions';
import { SvgUri } from 'react-native-svg';


// Custom Radio Button Component
const RadioButton = ({ selected, onPress, label }) => (
  <TouchableOpacity
    style={styles.radioButtonContainer}
    onPress={onPress}
  >
    <View style={[styles.radioCircle, selected && styles.radioCircleSelected]}>
      {selected && <View style={styles.radioDot} />}
    </View>
    <Text style={styles.radioLabel}>{label}</Text>
  </TouchableOpacity>
);

// Filter Section Component
const FilterSection = ({ title, children }) => (
  <View style={styles.filterSection}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.optionsContainer}>
      {children}
    </View>
  </View>
);

const MasterAggregates = () => {
  const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
  const { branchesList } = useSelector((state) => state.Dash);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [activeTab, setActiveTab] = useState('Products');
  const [salesactiveTab, setSalesActiveTab] = useState('E-Sales');

  const [searchText, setSearchText] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    saleType: 'E-Sales', // E-Sales | Direct Sales
    // E-Sales filters: unit, status (always available)
    unit: 'CFT', // CFT | TON
    status: 'Active',
    // Direct Sales only filters:
    financialSettings: 'Rate Card', // Rate Card | GST Settings
    customerType: 'B2C', // B2C | B2B
  });

  const [appliedFilters, setAppliedFilters] = useState({
    saleType: 'E-Sales',
    unit: 'CFT',
    status: 'Active',
    financialSettings: 'Rate Card',
    customerType: 'B2C',
  });

  const dispatch = useDispatch();

  useEffect(() => {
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
      } else {
        // Admin with single branch
        const singleBranchId = BranchesCount?.[0]?.branchId;
        setDefaultBranchId(singleBranchId);
        setSelectedBranch(singleBranchId);
      }
    } else if (userRole === "manager") {
      // Manager role
      setIsAdmin(false);
      const managerBranchId = userDetails?.["custom:branchId"];
      setDefaultBranchId(managerBranchId);
    }
  }, [userDetails, BranchesCount]);

  // Transform branches data for dropdown - filter by categoryType
  const branchesData = branchesList
    ?.filter(branch => branch.categoryType === "stoneaggregate")
    ?.map(branch => ({
      label: branch.branchName,
      value: branch.id
    })) || [];

  // Get current branch details to check prebuy eligibility
  const getCurrentBranch = () => {
    const currentBranchId = selectedBranch || defaultBranchId;
    return branchesList?.find(branch => branch.id === currentBranchId);
  };

  // Check if current branch is prebuy eligible
  const isPrebuyEligible = () => {
    const currentBranch = getCurrentBranch();
    return currentBranch?.isPrebuyEligible === "YES";
  };

  const renderTabContent = () => {
    const currentBranchId = selectedBranch || defaultBranchId;
    const companyId = userDetails?.["custom:companyId"];

    switch (activeTab) {
      case 'Products':
        return null;
        // <ProductsTab
        //   branchId={currentBranchId}
        //   companyId={companyId}
        // />;
      case 'Quantity':
        return <QuantityTab
          branchId={currentBranchId}
          companyId={companyId}
        />;
      case 'Logistics':
        return <LogisticsTab
          branchId={currentBranchId}
          companyId={companyId}
        />;
      case 'Prebuy':
        return <PrebuyTab
          branchId={currentBranchId}
          companyId={companyId}
        />;
      default:
        return null;
    }
  };

  const renderSalesContent = () => {
    const currentBranchId = selectedBranch || defaultBranchId;
    const companyId = userDetails?.["custom:companyId"];

    // Common props for all components
    const commonProps = {
      branchId: currentBranchId,
      companyId: companyId,
      searchText: searchText,
      appliedFilters: appliedFilters,
    };

    if (appliedFilters.saleType === 'Direct Sales') {
      return (
        <DirectSales
          {...commonProps}
        />
      );
    }

    // E-Sales
    return (
      <ProductsTab
        {...commonProps}
      />
    );
  };

  const renderSearchAndFilter = () => {
    return (
      <View style={styles.searchRow}>
        {/* Search Input */}
        <View style={styles.searchBox}>
           <SvgUri
                        uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/search.svg'}
                        height={20}
                        width={20}
                        style={styles.searchIcon}
                      />
          <TextInput
            placeholder="Search products"
            value={searchText}
            onChangeText={setSearchText}
            style={styles.searchInput}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Filter Button */}
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <SvgUri
            uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/icon-lucide_sliders-horizontal.svg"
            width={38}
            height={38}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderTabs = () => {
    // Base tabs
    const baseTabs = ['Products', 'Quantity', 'Logistics'];

    // Add Prebuy tab conditionally
    const tabs = isPrebuyEligible()
      ? [...baseTabs, 'Prebuy']
      : baseTabs;

    // Fixed tab width for consistent sizing
    const tabWidth = (SCREEN_WIDTH - 64) / 3.2;
    const isScrollable = tabs.length === 4;

    const tabsContent = (
      <>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              { width: tabWidth },
              activeTab === tab && styles.activeTab,
              index < tabs.length - 1 && styles.tabSpacing
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </>
    );

    return (
      <View style={styles.tabsWrapper}>
        {isScrollable ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollableTabsContainer}
          >
            {tabsContent}
          </ScrollView>
        ) : (
          <View style={styles.tabsContainer}>
            {tabsContent}
          </View>
        )}
      </View>
    );
  };

  // Reset active tab if it's Prebuy and branch changes to non-prebuy eligible
  useEffect(() => {
    if (activeTab === 'Prebuy' && !isPrebuyEligible()) {
      setActiveTab('Products');
    }
  }, [selectedBranch, defaultBranchId, branchesList]);

  const handleClearAll = () => {
    setFilters({
      saleType: 'E-Sales',
      financialSettings: 'Rate Card',
      customerType: 'B2C',
      unit: 'CFT',
      status: 'Active',
    });
  };

  const handleApplyFilters = () => {
    // Update applied filters and reset active tab to Products
    setAppliedFilters({
      saleType: filters.saleType,
      unit: filters.unit,
      status: filters.status,
      financialSettings: filters.financialSettings,
      customerType: filters.customerType,
    });

    // Reset to first sales tab when applying filters
    if (filters.saleType === 'E-Sales') {
      setActiveTab('Products');
    } else {
      setActiveTab('Products'); // DirectSales content is rendered based on saleType
    }

    console.log('Applied Filters:', {
      saleType: filters.saleType,
      unit: filters.unit,
      status: filters.status,
      ...(filters.saleType === 'Direct Sales' && {
        financialSettings: filters.financialSettings,
        customerType: filters.customerType,
      }),
    });

    setShowFilters(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {activeTab === "Prebuy" ? (
        // WHITE BACKGROUND
        <View style={[styles.linear, { backgroundColor: '#FFFFFF' }]}>
          {showDropdown && branchesData.length > 0 && (
            <View style={styles.dropdownContainer}>
              <Dropdown
                style={styles.dropdown}
                data={branchesData}
                labelField="label"
                valueField="value"
                placeholder="Select Branch"
                value={selectedBranch}
                onChange={item => setSelectedBranch(item.value)}
              />
            </View>
          )}

          {!selectedBranch && showDropdown ? (
            <Text style={styles.messageText}>Please select a branch to view data</Text>
          ) : (
            <View style={styles.container}>
              {renderTabs()}
              {renderTabContent()}
            </View>
          )}
        </View>
      ) : (
        // LINEAR GRADIENT BACKGROUND
        <LinearGradient colors={['#FFFFFF', '#5372E7']} style={styles.linear}>
          {showDropdown && branchesData.length > 0 && (
            <View style={styles.dropdownContainer}>
              <Dropdown
                style={styles.dropdown}
                data={branchesData}
                labelField="label"
                valueField="value"
                placeholder="Select Branch"
                value={selectedBranch}
                onChange={item => setSelectedBranch(item.value)}
              />
            </View>
          )}

          {!selectedBranch && showDropdown ? (
            <Text style={styles.messageText}>Please select a branch to view data</Text>
          ) : (
            <View style={styles.container}>
              {renderTabs()}
              {renderTabContent()}

              {activeTab === 'Products' && (
                <>
                  {renderSearchAndFilter()}
                  {renderSalesContent()}
                </>
              )}
            </View>
          )}
        </LinearGradient>
      )}

      {/* Advanced Filters Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent
      >
        <View style={styles.modalOverlay}>
          <View style={styles.filterContainer}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <View style={styles.headerContent}>
                {/* <Text style={styles.filterIcon}>⊳</Text> */}
                  <SvgUri
                              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/lucide_funnel.svg'}
                              height={20}
                              width={20}
                              style={styles.filterIcon}
                            />
                <View>
                  <Text style={styles.filterTitle}>Advanced Filters</Text>
                  <Text style={styles.filterSubtitle}>Refine your search results</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Scrollable Content */}
            <ScrollView
              style={styles.filterContent}
              showsVerticalScrollIndicator={false}
            >
              {/* SALE TYPE */}
              <FilterSection title="SALE TYPE">
                <View style={styles.optionRow}>
                  <RadioButton
                    selected={filters.saleType === 'E-Sales'}
                    onPress={() => setFilters(prev => ({ ...prev, saleType: 'E-Sales' }))}
                    label="E-Sales"
                  />
                  <RadioButton
                    selected={filters.saleType === 'Direct Sales'}
                    onPress={() => setFilters(prev => ({ ...prev, saleType: 'Direct Sales' }))}
                    label="Direct Sales"
                  />
                </View>
              </FilterSection>

              {/* FINANCIAL SETTINGS - Only for Direct Sales */}
              {filters.saleType === 'Direct Sales' && (
                <FilterSection title="FINANCIAL SETTINGS">
                  <View style={styles.optionRow}>
                    <RadioButton
                      selected={filters.financialSettings === 'Rate Card'}
                      onPress={() => setFilters(prev => ({ ...prev, financialSettings: 'Rate Card' }))}
                      label="Rate Card"
                    />
                    <RadioButton
                      selected={filters.financialSettings === 'GST Settings'}
                      onPress={() => setFilters(prev => ({ ...prev, financialSettings: 'GST Settings' }))}
                      label="GST Settings"
                    />
                  </View>
                </FilterSection>
              )}

              {/* CUSTOMER TYPE - Only for Direct Sales */}
              {filters.saleType === 'Direct Sales' && (
                <FilterSection title="CUSTOMER TYPE">
                  <View style={styles.optionRow}>
                    <RadioButton
                      selected={filters.customerType === 'B2C'}
                      onPress={() => setFilters(prev => ({ ...prev, customerType: 'B2C' }))}
                      label="B2C"
                    />
                    <RadioButton
                      selected={filters.customerType === 'B2B'}
                      onPress={() => setFilters(prev => ({ ...prev, customerType: 'B2B' }))}
                      label="B2B"
                    />
                  </View>
                </FilterSection>
              )}

              {/* SELECT UNIT */}
              <FilterSection title="SELECT UNIT">
                <View style={styles.optionRow}>
                  <RadioButton
                    selected={filters.unit === 'CFT'}
                    onPress={() => setFilters(prev => ({ ...prev, unit: 'CFT' }))}
                    label="CFT"
                  />
                  <RadioButton
                    selected={filters.unit === 'TON'}
                    onPress={() => setFilters(prev => ({ ...prev, unit: 'TON' }))}
                    label="TON"
                  />
                </View>
              </FilterSection>

              {/* STATUS */}
              <View style={styles.statusSection}>
                <Text style={styles.sectionTitle}>STATUS</Text>
                <View style={styles.dropdownWrapper}>
                  <Dropdown
                    style={styles.statusDropdown}
                    data={[
                      { label: 'Active', value: 'Active' },
                      { label: 'Inactive', value: 'Inactive' },
                    ]}
                    labelField="label"
                    valueField="value"
                    value={filters.status}
                    onChange={item => setFilters(prev => ({ ...prev, status: item.value }))}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                  />
                </View>
              </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.filterActions}>
              <TouchableOpacity
                onPress={handleClearAll}
                style={styles.clearBtn}
              >
                <Text style={styles.clearBtnText}>Clear All</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleApplyFilters}
                style={styles.applyBtn}
              >
                <Text style={styles.applyBtnText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  linear: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  dropdownContainer: {
    padding: 16,
  },
  dropdown: {
    height: 50,
    backgroundColor: 'white',
    borderRadius: 8,
    borderColor: "#4E4B6659",
    borderWidth: 1.5,
    padding: 12,
  },
  messageText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  tabsWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scrollableTabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#008080',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabSpacing: {
    marginRight: 12,
  },
  activeTab: {
    backgroundColor: '#008080',
    borderWidth: 1,
  },
  tabText: {
    color: '#666',
    fontSize: 14,
  },
  activeTabText: {
    color: '#fff',
  },
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
   searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 45,
    fontSize: 14,
    color: '#333',
  },
  filterButton: {
    width: 44,
    height: 44,
    backgroundColor: '#148B7E',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // MODAL STYLES
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  filterContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '60%',
    height: '95%',
    display: 'flex',
    flexDirection: 'column',
  },

  // Modal Header
  modalHeader: {
    backgroundColor: '#148B7E',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  filterIcon: {
    fontSize: 24,
    color: '#fff',
    marginRight: 12,
    marginTop: 5,
  },
  filterTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  filterSubtitle: {
    fontSize: 14,
    color: '#E0F2F1',
  },
  closeButton: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '300',
    marginTop: -4,
  },

  // Filter Content
  filterContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 80,
  },

  // Filter Sections
  filterSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  optionsContainer: {
    flexDirection: 'column',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  // Radio Button
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingVertical: 6,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: '#148B7E',
    borderWidth: 2,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#148B7E',
  },
  radioLabel: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
  },

  // Status Section
  statusSection: {
    marginBottom: 50,
  },
  dropdownWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 0,
  },
  statusDropdown: {
    height: 56,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  placeholderStyle: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  selectedTextStyle: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
  },

  // Action Buttons
  filterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  clearBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  clearBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  applyBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#148B7E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default MasterAggregates;