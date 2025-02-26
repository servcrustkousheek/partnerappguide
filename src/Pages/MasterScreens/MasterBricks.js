// MasterAggregates.js
import { View, Text, SafeAreaView, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GetBranchesList } from '../../Redux/slices/DashboardSlice';
import { Dropdown } from 'react-native-element-dropdown';
import ProductsTab from '../../Components/MasterBrickTab/ProductsTab';
import QuantityTab from '../../Components/MasterBrickTab/QuantityTab';
import LogisticsTab from '../../Components/MasterBrickTab/LogisticsTab';
import LinearGradient from 'react-native-linear-gradient';
import { SCREEN_WIDTH } from '../../Utils/Dimensions';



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
  const branchesData = branchesList?.map(branch => ({
    label: branch.branchName,
    value: branch.id
  })) || [];

  const renderTabContent = () => {
    const currentBranchId = selectedBranch || defaultBranchId;
    const companyId = userDetails?.["custom:companyId"];

    switch (activeTab) {
      case 'Products':
        return <ProductsTab
          branchId={currentBranchId}
          companyId={companyId}  // Fixed prop name from comapany to companyId
        />;
      case 'QUANTITY':
        return <QuantityTab
          branchId={currentBranchId}
          companyId={companyId}
        />;
      case 'LOGISTICS':
        return <LogisticsTab
          branchId={currentBranchId}
          companyId={companyId}
        />;
      default:
        return null;
    }
  };

  const renderTabs = () => {
    // const tabs = ['Products', 'QUANTITY', 'LOGISTICS'];
    const tabs = ['Products', 'Quantity', 'Logistics'];

    return (
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              activeTab === tab && styles.activeTab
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
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={['#FFFFFF', '#FFBBAD']} style={styles.linear} >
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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    // backgroundColor: '#fff',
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
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 8,
    // backgroundColor: "red",
    width: SCREEN_WIDTH,
    justifyContent: 'space-between', // Ensures equal spacing
    alignItems: 'center',
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    // marginRight: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#008080',
    // backgroundColor: "blue",
    width: (SCREEN_WIDTH - 64) / 3, // Adjusting for padding and spacing
    alignItems: 'center',
    justifyContent: 'center',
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
  }
});

export default MasterBricks;