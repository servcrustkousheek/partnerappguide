import { View, Text, SafeAreaView, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GetBranchesList } from '../../Redux/slices/DashboardSlice';
import { Dropdown } from 'react-native-element-dropdown';
import ProductsTab from '../../Components/MasterBrickTab/ProductsTab';

import TyreTypeTab from '../../Components/MasterBrickTab/TyreTypeTab'; // Updated import
import LogisticsTab from '../../Components/MasterBrickTab/LogisticsTab';
import LinearGradient from 'react-native-linear-gradient';
import { SCREEN_WIDTH } from '../../Utils/Dimensions';
import PrebuyTab from '../../Components/MasterBrickTab/PrebuyTab';

const MasterBricks = () => {
  const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
  const { branchesList } = useSelector((state) => state.Dash);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [activeTab, setActiveTab] = useState('Products');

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

  // Transform branches data for dropdown
  const branchesData = branchesList
  ?.filter(branch => branch.categoryType === "bricks")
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
        return <ProductsTab
          branchId={currentBranchId}
          companyId={companyId}
        />;
      case 'TyreType':
        return <TyreTypeTab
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

  const renderTabs = () => {
    // Base tabs
    const baseTabs = ['Products', 'TyreType', 'Logistics'];
    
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
      <LinearGradient colors={['#FFFFFF', '#5372E7']} style={{ flex: 1 }} >
        {showDropdown && branchesData.length > 0 && (
          <View style={styles.dropdownContainer}>
            <Dropdown
              style={styles.dropdown}
              data={branchesData}
              labelField="label"
              valueField="value"
              placeholder="Select Branch"
              value={selectedBranch}
              onChange={item => {
                setSelectedBranch(item.value);
              }}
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
      </LinearGradient>
            )}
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

export default MasterBricks;