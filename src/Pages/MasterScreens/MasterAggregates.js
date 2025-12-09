// MasterAggregates.js
import { View, Text, SafeAreaView, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GetBranchesList } from '../../Redux/slices/DashboardSlice';
import { Dropdown } from 'react-native-element-dropdown';
import ProductsTab from '../../Components/MasterTabs/ProductsTab';
import QuantityTab from '../../Components/MasterTabs/QuantityTab';
import LogisticsTab from '../../Components/MasterTabs/LogisticsTab';
import PrebuyTab from '../../Components/MasterTabs/PrebuyTab';
import DirectSales from '../../Components/DirectSales';
import ESales from '../../Components/MasterTabs/ProductSales/E-Sales';
import LinearGradient from 'react-native-linear-gradient';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../../Utils/Dimensions';


const MasterAggregates = () => {
  const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
  const { branchesList } = useSelector((state) => state.Dash);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [activeTab, setActiveTab] = useState('Products');
  const [salesactiveTab, setSalesActiveTab] = useState('E-Sales');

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
        return  null;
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

  const renderSalesTabContent = () => {
    const currentBranchId = selectedBranch || defaultBranchId;
    const companyId = userDetails?.["custom:companyId"];

    switch (salesactiveTab) {
      case 'E-Sales':
        return <ProductsTab
          branchId={currentBranchId}
          companyId={companyId}
        />;
      case 'Direct Sales':
        return <DirectSales
          branchId={currentBranchId}
          companyId={companyId}
        />;
      default:
        return null;
    }
  };

  const renderSalesTabs = () => {
    const tabs = ['E-Sales', 'Direct Sales'];
    
    return (
      <View style={styles.salesTabsWrapper}>
        <View style={styles.salesTabsContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.salesTab,
                salesactiveTab === tab && styles.activeSalesTab
              ]}
              onPress={() => setSalesActiveTab(tab)}
            >
              <Text
                style={[
                  styles.salesTabText,
                  salesactiveTab === tab && styles.activeSalesTabText
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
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
              {renderSalesTabs()}
              {renderSalesTabContent()}
            </>
          )}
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
  // Sales tabs styles
  salesTabsWrapper: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  salesTabsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  salesTab: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSalesTab: {
    borderColor: '#3B82F6B8',
    backgroundColor:'#EFF6FF',
    borderWidth: 2,
  },
  salesTabText: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '500',
  },
  activeSalesTabText: {
    color: '#333333',
    fontWeight: '600',
  }
});

export default MasterAggregates;