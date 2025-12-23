import {
  View,
  Text,

  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Modal,
  Pressable,
  Alert,
  Linking,
} from 'react-native';
import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GetBranchesList } from '../Redux/slices/DashboardSlice';
import Loading from './Loading';
import { Dropdown } from 'react-native-element-dropdown';
import { PostDataRequest, GetDataRequest } from '../Utils/APIKit';
import { handleApiError } from '../ErrorScreens/HandleErrors';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgUri } from 'react-native-svg';


// Map report types to readable names
const REPORT_TYPE_MAP = {
  'ESALESDAILY': 'E-Sales Daily Report',
  'ESALESBOS': 'E-Sales Monthly Report',
  'DIRECTSALESDAILY': 'Direct Sales Daily Report',
  'DIRECTSALESBOS': 'Direct Sales Monthly Report',
};

// Filter option mappings
const SALE_TYPE_OPTIONS = [
  { label: 'E-Sales', value: 'esales' },
  { label: 'Direct Sales', value: 'direct' },
];

const CUSTOMER_TYPE_OPTIONS = [
  { label: 'B2C', value: 'b2c' },
  { label: 'B2B', value: 'b2b' },
];

const getReportTypeOptions = (saleType) => {
  if (saleType === 'esales') {
    return [
      { label: 'Daily', value: 'ESALESDAILY' },
      { label: 'Monthly', value: 'ESALESBOS' },
    ];
  } else {
    return [
      { label: 'Daily', value: 'DIRECTSALESDAILY' },
      { label: 'Monthly', value: 'DIRECTSALESBOS' },
    ];
  }
};

// Utility function to get yesterday's date in yyyy-mm-dd format
const getYesterdayDate = () => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const year = yesterday.getFullYear();
  const month = String(yesterday.getMonth() + 1).padStart(2, '0');
  const day = String(yesterday.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};

const transformReportData = (apiReports) => {
  if (!apiReports || !Array.isArray(apiReports)) return [];
  
  return apiReports.map(report => ({
    id: report.id,
    reportName: REPORT_TYPE_MAP[report.reportType] || report.reportType || 'Sales Report',
    reportDate: report.dateRange || report.reportDate || '',
    requestedData: `Company: ${report.companyName}`,
    companyName: report.companyName,
    branchName: report.branchName,
    createdDateTime: new Date(report.createdAt).toLocaleDateString('en-GB'),
    createdBy: report.createdBy,
    downloadUrl: report.downloadUrl,
    fileName: report.fileName,
    reportType: report.reportType,
    customerType: report.customerType,
  }));
};

const ReportHub = () => {
  // Redux selectors
  const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
  const { branchesList } = useSelector((state) => state.Dash);
  const dispatch = useDispatch();

  // State management
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [reportsList, setReportsList] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [filtersApplied, setFiltersApplied] = useState(false);
  
  // Filter states
  const [selectedSaleType, setSelectedSaleType] = useState('esales');
  const [selectedReportType, setSelectedReportType] = useState('ESALESDAILY');
  const [selectedCustomerType, setSelectedCustomerType] = useState('b2c');
  const [selectedDateRange, setSelectedDateRange] = useState(getYesterdayDate());



  // Transform branches data for dropdown
  const branchesData = branchesList
    ?.filter(branch => branch.categoryType === "stoneaggregate")
    ?.map(branch => ({
      label: branch.branchName,
      value: branch.id
    })) || [];

  // Initialize branch selection based on user role
  useEffect(() => {
    const userRole = userDetails?.["custom:role"]?.toLowerCase();
    const stockCompanyId = userDetails?.["custom:companyId"];

    if (userRole === "admin") {
      setIsAdmin(true);

      if (BranchesCount?.[0]?.branchesCount > 1) {
        dispatch(
          GetBranchesList(
            `companybranches/getBranches/${stockCompanyId}`,
            null,
            'onboard'
          )
        );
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
      setSelectedBranch(managerBranchId);
    }
  }, [userDetails, BranchesCount, dispatch]);

  // Fetch report when branch or sale type changes (default params)
  useEffect(() => {
    if (selectedBranch || defaultBranchId) {
      // Only include default params when branch changes or initial load
      fetchReportDetails(false);
    }
  }, [selectedBranch, defaultBranchId, selectedSaleType]);

  // Fetch reports from API
  const fetchReportDetails = async (includeFilters = false) => {
    try {
      setLoading(true);
      setError(null);

      const branchId = selectedBranch || defaultBranchId;
      
      if (!branchId) {
        setLoading(false);
        setError('Please select a branch');
        return;
      }

      // Default params (always included)
      const params = {
        companyId: userDetails['custom:companyId'],
        branchId: branchId,
        typeOfSales: selectedSaleType,
      };

      // Add filter params only if filters are explicitly applied
      if (includeFilters) {
        params.reportType = selectedReportType;
        params.dateRange = selectedDateRange;

        // Add customerType only for esales
        if (selectedSaleType === 'esales') {
          params.customerType = selectedCustomerType;
        }
      }

      console.log('fetchReportDetails params :: ', params);
      console.log('Filters applied:', includeFilters);

      const res = await PostDataRequest(
        'reports/fetchLatestReportsForHub',
        params,
        'default',
      );

      if (res && (res.status === 200 || res.status === 201)) {
        console.log('fetchReportDetails data:', res.data);
        
        if (res.data?.reports) {
          const transformedReports = transformReportData(res.data.reports);
          setReportsList(transformedReports);
          setFilteredReports(transformedReports);
          setError(null);
        } else {
          setReportsList([]);
          setFilteredReports([]);
        }
      }
    } catch (err) {
      console.error('Report fetch error:', err);
      handleApiError(err, 'Error fetching reports');
      setError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };




  // Handle file download
  const handleDownloadReport = async (report) => {
    if (!report.downloadUrl) {
      Toast.show({
        type: 'error',
        text1: 'Download Error',
        text2: 'Download URL not available',
      });
      return;
    }

    try {
      setDownloadingId(report.id);
      const Reportdownload = report.downloadUrl
      // Construct the download URL
    
      
      console.log('Downloading from:', Reportdownload);

      // Make the API request to get the file
       const response = await GetDataRequest(
        `orders/getAttachment/${Reportdownload}`,
        null,
         'default',
      );
 console.log('download url :', response);
      if (response && (response.status === 200 || response.status === 201)) {
        // If your API returns a URL or direct download, handle it here
        Toast.show({
          type: 'success',
          text1: 'Download Started',
          text2: `${report.fileName}`,
        });

        // If the response contains a download URL, open it
        if (response.data?.url) {
          await Linking.openURL(response.data.url);
        } else if (typeof response === 'string') {
          // Handle direct URL response
          await Linking.openURL(response);
        }

        console.log('Download report:', report);
      }
    } catch (err) {
      console.error('Download error:', err);
      Toast.show({
        type: 'error',
        text1: 'Download Failed',
        text2: 'Unable to download the report',
      });
      handleApiError(err, 'Error downloading report');
    } finally {
      setDownloadingId(null);
    }
  };

  // Filter reports based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredReports(reportsList);
    } else {
      const filtered = reportsList.filter(report =>
        report.reportName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.reportType?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredReports(filtered);
    }
  }, [searchQuery, reportsList]);

  // Handle pull-to-refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    
    setTimeout(async () => {
      try {
        // Refresh with current filter state
        await fetchReportDetails(filtersApplied);
        Toast.show({
          type: 'success',
          text1: 'Refreshed',
          text2: 'Reports updated',
        });
      } catch (err) {
        console.error("Refresh error:", err);
        setError("Failed to refresh reports");
      } finally {
        setRefreshing(false);
      }
    }, 300);
  }, [selectedBranch, defaultBranchId, filtersApplied]);

  // Clear all filters and fetch with defaults
  const handleClearFilters = () => {
    setSelectedSaleType('esales');
    setSelectedReportType('ESALESDAILY');
    setSelectedCustomerType('b2c');
    setSelectedDateRange(getYesterdayDate());
    setFiltersApplied(false);
    setShowFilterModal(false);
  };

  // Generate filtered report (apply filters)
  const handleGenerateReport = () => {
    // Validate that dateRange is provided
    if (!selectedDateRange || selectedDateRange.trim() === '') {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please select a date range',
      });
      return;
    }

    setFiltersApplied(true);

    const message = selectedSaleType === 'esales' 
      ? `E-Sales ${selectedReportType === 'ESALESDAILY' ? 'Daily' : 'Monthly'} Report - ${selectedCustomerType.toUpperCase()}`
      : `Direct Sales ${selectedReportType === 'DIRECTSALESDAILY' ? 'Daily' : 'Monthly'} Report`;
    
    Toast.show({
      type: 'success',
      text1: 'Filters Applied',
      text2: `${message} (Date: ${selectedDateRange})`,
    });

    console.log('Applied filters:', {
      saleType: selectedSaleType,
      reportType: selectedReportType,
      customerType: selectedSaleType === 'esales' ? selectedCustomerType : 'N/A',
      dateRange: selectedDateRange,
    });

    // Fetch with filters applied
    fetchReportDetails(true);
    setShowFilterModal(false);
  };

  // Render individual report card
  const renderReportCard = (report, index) => {
    const isDownloading = downloadingId === report.id;
    
    return (
      <View key={index} style={styles.reportCard}>
        <View style={styles.reportHeader}>
          <Text style={styles.reportTitle}>{report.reportName}</Text>
          <TouchableOpacity 
            onPress={() => handleDownloadReport(report)}
            disabled={isDownloading}
          >
            {isDownloading ? (
              <ActivityIndicator size="small" color="#08776E" />
            ) : (
             <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/icon-_lucide_download.svg'}
              height={24}
              width={24}
            />
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.reportDate}>Report Date: {report.reportDate}</Text>

        <Text style={styles.sectionLabel}>Report Description:</Text>

        <View style={styles.detailsSection}>
          <Text style={styles.detailLabel}>Requested Data:</Text>
          <Text style={styles.detailValue}>{report.requestedData}</Text>

          <Text style={styles.detailLabel}>Company:</Text>
          <Text style={styles.detailValue}>{report.companyName}</Text>

          <Text style={styles.detailLabel}>Branch Name:</Text>
          <Text style={styles.detailValue}>{report.branchName}</Text>

          <Text style={styles.detailLabel}>Created date and time:</Text>
          <Text style={styles.detailValue}>{report.createdDateTime}</Text>

          <Text style={styles.detailLabel}>Created By:</Text>
          <Text style={styles.detailValue}>{report.createdBy}</Text>
        </View>
      </View>
    );
  };

  // Render reports list
  const renderReportsContent = () => {
    if (filteredReports.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {searchQuery ? 'No reports match your search' : 'No reports available'}
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        contentContainerStyle={{ paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#25786D']}
            tintColor="#08776E"
          />
        }
      >
        <View style={styles.reportsContainer}>
          {filteredReports.map((report, index) => renderReportCard(report, index))}
        </View>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#FFFFFF', '#5372E7']}
        style={styles.safeArea}
      >
        {loading && <Loading />}

        {/* Branch Dropdown */}
        {showDropdown && branchesData.length > 0 && (
          <View style={styles.dropdownContainer}>
            <Dropdown
              style={styles.dropdown}
              data={branchesData}
              labelField="label"
              valueField="value"
              placeholder="Select Branch"
              value={selectedBranch}
              onChange={(item) => {
                setSelectedBranch(item.value);
                setSearchQuery('');
                setFiltersApplied(false);
              }}
              activeColor="#E8F5E9"
            />
          </View>
        )}

        {/* Search Bar with Filter */}
        {(selectedBranch || defaultBranchId) && (
          <View style={styles.searchBarWrapper}>
            <View style={styles.searchContainer}>
             <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/search.svg'}
              height={20}
              width={20}
            />
              <TextInput
                style={styles.searchInput}
                placeholder="Search report type"
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#999"
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Text>✕</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            <TouchableOpacity 
              //style={styles.filterButton}
              onPress={() => setShowFilterModal(!showFilterModal)}
            >
              {/* <Text style={{ color: 'white' }}>⚙️</Text> */}
   <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/icon-lucide_sliders-horizontal.svg'}
              height={45}
              width={45}
            />

            </TouchableOpacity>
          </View>
        )}

        {/* No Branch Selected Message */}
        {showDropdown && !selectedBranch ? (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>
              Please select a branch to view reports
            </Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => fetchReportDetails(filtersApplied)}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.contentContainer}>
            {loading && filteredReports.length === 0 ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#08776E" />
                <Text style={styles.loadingText}>Loading reports...</Text>
              </View>
            ) : (
              renderReportsContent()
            )}
          </View>
        )}
      </LinearGradient>

      {/* Advanced Filters Modal */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/lucide_funnel.svg'}
              height={20}
              width={20}
            />
                <Text style={styles.modalTitle}>Advanced Filters</Text>
              </View>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Vector.svg'}
              height={20}
              width={20}
            />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>Refine your search results</Text>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* SALE TYPE */}
              <View style={styles.filterSection}>
                <Text style={styles.sectionTitle}>SALE TYPE</Text>
                <View style={styles.optionsContainer}>
                  {SALE_TYPE_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      style={styles.radioOption}
                      onPress={() => {
                        setSelectedSaleType(option.value);
                        // Reset report type based on sale type
                        if (option.value === 'esales') {
                          setSelectedReportType('ESALESDAILY');
                        } else {
                          setSelectedReportType('DIRECTSALESDAILY');
                        }
                      }}
                    >
                      <View
                        style={[
                          styles.radioCircle,
                          selectedSaleType === option.value && styles.radioCircleSelected,
                        ]}
                      >
                        {selectedSaleType === option.value && (
                          <View style={styles.radioInner} />
                        )}
                      </View>
                      <Text style={styles.optionLabel}>{option.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* REPORT TYPE */}
              <View style={styles.filterSection}>
                <Text style={styles.sectionTitle}>REPORT TYPE</Text>
                <View style={styles.optionsContainer}>
                  {getReportTypeOptions(selectedSaleType).map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      style={styles.radioOption}
                      onPress={() => setSelectedReportType(option.value)}
                    >
                      <View
                        style={[
                          styles.radioCircle,
                          selectedReportType === option.value &&
                            styles.radioCircleSelected,
                        ]}
                      >
                        {selectedReportType === option.value && (
                          <View style={styles.radioInner} />
                        )}
                      </View>
                      <Text style={styles.optionLabel}>{option.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* CUSTOMER TYPE - Only for E-Sales */}
              {selectedSaleType === 'esales' && (
                <View style={styles.filterSection}>
                  <Text style={styles.sectionTitle}>CUSTOMER TYPE</Text>
                  <View style={styles.optionsContainer}>
                    {CUSTOMER_TYPE_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={styles.radioOption}
                        onPress={() => setSelectedCustomerType(option.value)}
                      >
                        <View
                          style={[
                            styles.radioCircle,
                            selectedCustomerType === option.value &&
                              styles.radioCircleSelected,
                          ]}
                        >
                          {selectedCustomerType === option.value && (
                            <View style={styles.radioInner} />
                          )}
                        </View>
                        <Text style={styles.optionLabel}>{option.label}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* DATE RANGE - Required */}
              <View style={styles.filterSection}>
                <View style={styles.sectionTitleContainer}>
                  <Text style={styles.sectionTitle}>DATE RANGE</Text>
                  <Text style={styles.requiredIndicator}>*</Text>
                </View>
                <View style={styles.dateRangeContainer}>
                  
                  <TextInput
                    style={styles.dateInput}
                    placeholder="yyyy-mm-dd"
                    value={selectedDateRange}
                    onChangeText={setSelectedDateRange}
                    placeholderTextColor="#999"
                  />
                   <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/lucide_calendar.svg'}
              height={24}
              width={24}
            />
                </View>
                <Text style={styles.dateHint}>Enter date in yyyy-mm-dd format</Text>

              </View>
            </ScrollView>

            {/* Modal Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleClearFilters}
              >
                <Text style={styles.clearButtonText}>Clear All</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.generateButton,
                  (!selectedDateRange || selectedDateRange.trim() === '') && styles.generateButtonDisabled
                ]}
                onPress={handleGenerateReport}
                disabled={!selectedDateRange || selectedDateRange.trim() === ''}
              >
                <Text style={styles.generateButtonText}>Generate Report</Text>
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
  dropdownContainer: {
    padding: 16,
   // backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  dropdownLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  dropdown: {
    height: 50,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  searchBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchContainer: {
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
    backgroundColor: '#08776E',
    width: 45,
    height: 45,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  messageText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  reportsContainer: {
    paddingBottom: 20,
  },
  reportCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    flex: 1,
    paddingRight: 8,
  },
  downloadIcon: {
    fontSize: 18,
  },
  reportDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 12,
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  detailsSection: {
    marginTop: 8,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginTop: 8,
  },
  detailValue: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
    lineHeight: 18,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#D32F2F',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#08776E',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '85%',
    paddingBottom: 20,
  },
  modalHeader: {
    backgroundColor: '#08776E',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#999',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    fontWeight: '500',
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: '60%',
  },
  filterSection: {
    marginBottom: 24,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#333',
    letterSpacing: 0.5,
  },
  requiredIndicator: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D32F2F',
    marginLeft: 4,
  },
  dateHint: {
    fontSize: 11,
    color: '#999',
    marginTop: 6,
    fontStyle: 'italic',
  },
  optionsContainer: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D0D0D0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioCircleSelected: {
    borderColor: '#08776E',
    backgroundColor: '#E8F5E9',
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#08776E',
  },
  optionLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  dateRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dateIcon: {
    marginRight: 8,
  },
  dateInput: {
    flex: 1,
    height: 45,
    fontSize: 14,
    color: '#333',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  clearButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#08776E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#08776E',
  },
  generateButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#08776E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  generateButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  generateButtonDisabled: {
    backgroundColor: '#BDBDBD',
    opacity: 0.6,
  },
});

export default ReportHub;