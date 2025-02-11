import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  RefreshControl,
  Modal,
  ImageBackground,
  Alert,
} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';
import {Calendar} from 'react-native-calendars';
import {GetDataRequest, PostDataRequest} from '../../Utils/APIKit';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import moment from 'moment';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import Loading from '../../Components/Loading';
import {useDispatch, useSelector} from 'react-redux';
import {
  GetBranchesList,
  storeDateRange,
  StoreSelectedBranchId,
} from '../../Redux/slices/DashboardSlice';
import {cognitoPool} from '../../Utils/cognito-pool';
import {logoutSuccess} from '../../Redux/slices/AuthSlice';
import Card from '../../Components/Card';
import Container from '../../Components/Container';
import Button from '../../Components/Button';
import {SCREEN_WIDTH} from '../../Utils/Dimensions';
import {SvgUri} from 'react-native-svg';

const DashAggregates = () => {
  const dispatch = useDispatch();
  const {userDetails, BranchesCount} = useSelector(state => state.Auth);
  const {branchesList} = useSelector(state => state.Dash);
  // Add this state variable at the top with your other state declarations
  const [isInitialBranchSetup, setIsInitialBranchSetup] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [showBranchSelector, setShowBranchSelector] = useState(true);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: moment().subtract(3, 'days').format('YYYY-MM-DD'),
    endDate: moment().format('YYYY-MM-DD'),
  });
  const [tempStartDate, setTempStartDate] = useState(null);
  const [notificationCount, setNotificationCount] = useState(0);
  const [companyId, setCompanyId] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [branchesCount, setBranchesCount] = useState(0);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  //----------------------------------------------------------------------imported state
  const [activeTab, setActiveTab] = useState('online');
  const [orderCounts, setOrderCounts] = useState({
    PLACED: 0,
    CONFIRMED: 0,
    DISPATCHED: 0,
    DELIVERED: 0,
    CANCELLED: 0,
    CANCELLEDBYADMIN: 0,
    CANCELLEDBYCUSTOMER: 0,
    CANCELLEDBYSERVCRUST: 0,
    CANCELLEDBYSYSTEM: 0,
    UNPAID: 0,
    CANCELLED: 0,
  });

  // Add these new state variables to your existing state declarations
  const [revenue, setRevenue] = useState({
    aggregate: 0,
    logistics: 0,
    grossRevenue: 0,
  });

  const [rewards, setRewards] = useState({
    totalReferralEarningsPoints: '0.0',
    totalReferralEarningsAmount: '0.0',
  });

  const calculatePercentage = value => {
    const total = revenue.aggregate + revenue.logistics;
    if (!total || total === 0) return '0.0';
    return ((value / total) * 100).toFixed(1);
  };

  //--------------------------------------------Sales condition added from the old code
  const [salesData, setSalesData] = useState({
    quantitySold: 0,
    vehiclesOnboard: 0,
    netBanking: {amount: 0, count: 0},
    upi: {amount: 0, count: 0},
    epod: {amount: 0, count: 0},
    pod: {amount: 0, count: 0},
  });

  const [directSales, setDirectSales] = useState({
    salesVolume: 0,
    upi: {amount: 0, count: 0},
    epod: {amount: 0, count: 0},
    pod: {amount: 0, count: 0},
    credit: {amount: 0, count: 0},
  });

  // Add new state for payment mode data
  const [paymentModeData, setPaymentModeData] = useState({
    netBanking: {amount: 0, count: 0},
    upi: {amount: 0, count: 0},
    epod: {amount: 0, count: 0},
    pod: {amount: 0, count: 0},
  });

  const [dashboardDetails, setDashboardDetails] = useState({
    customerAcquisition: {
      newCustomers: 0,
      repeatCustomersCount: 0,
      totalCustomers: 0,
    },
    modeOfReach: {
      Whatsapp: 0,
      autooms: 0,
      consumerapp: 0,
    },
    paymentModes: {
      CREDIT: {amount: 0, count: 0},
      PAYONDELIVERY: {amount: 0, count: 0},
    },
    topSellingProducts: {},
    totalQtySoldDS: 0,
  });

  const [showRewards, setShowRewards] = useState(false);

  const handleApiError = async (error, customErrorMessage) => {
    if (error.response) {
      console.log('Error Response:', error.response.data);
      console.log('Status Code:', error.response.status);

      // if (error.response.status === 400 && error.response.data.errorMesssge === "Not Authorized" || "NotAuthorized") {
      if (
        error.response.data.errorMesssge ||
        error.response.data.errorMessage === 'Not Authorized' ||
        'NotAuthorized' ||
        'Unauthorized'
      ) {
        Toast.show({
          type: 'error',
          text1: 'Not Authorized',
          text2: 'Please log in again.',
        });
        await logoutUser();
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: error.response.data || customErrorMessage,
        });
      }
    } else if (error.request) {
      console.log('No response received:', error.request);
      Toast.show({
        type: 'error',
        text1: 'Network Error',
        text2: 'No response received from the server.',
      });
    } else {
      console.log('Error setting up the request:', error.message);
      Toast.show({
        type: 'error',
        text1: 'Request Error',
        text2: 'An error occurred while setting up the request.',
      });
    }
  };

  const logoutUser = async () => {
    cognitoPool.getCurrentUser().signOut();
    dispatch(logoutSuccess());
    await AsyncStorage.clear();
  };

  // useEffect(()=>{
  //   setLoading(true)
  //   console.log("first time data : ",userDetails,BranchesCount,branchesList)
  //   fetchLoginResponse()
  // },[])

  // Initialize user data and branch settings
  useEffect(() => {
    initializeUserData();
  }, [userDetails, BranchesCount]);
  // Optional: Reset the initial setup flag when component unmounts or when needed
  useEffect(() => {
    return () => {
      setIsInitialBranchSetup(false);
    };
  }, []);

  // Separate useEffect to handle branchesList updates
  useEffect(() => {
    console.log('branchesList  @@@@@@@@@@ :: ', branchesList?.length);
    if (branchesList?.length > 0) {
      console.log('branchesList2  @@@@@@@@@@ :: ', ' ', branchesList);
      const formattedBranches = [
        {label: 'All', value: null},
        ...branchesList.map(branch => ({
          label: branch.branchName,
          value: branch.id,
        })),
      ];
      setBranches(formattedBranches);
      // Only set default selection if it hasn't been done before
      if (!isInitialBranchSetup) {
        setSelectedBranch(null); // Set to "All" only on initial load
        dispatch(StoreSelectedBranchId(null));
        setIsInitialBranchSetup(true);
      }
    }
  }, [branchesList]);

  const initializeUserData = async () => {
    if (!userDetails) return;

    const role = userDetails['custom:role']?.toLowerCase();
    const defaultBranch = userDetails['custom:branchId'];
    const company = userDetails['custom:companyId'];

    setUserRole(role);
    setDefaultBranchId(defaultBranch);
    setCompanyId(company);
    setBranchesCount(BranchesCount?.data?.[0]?.branchesCount || 0);

    // Determine whether to show branch selector
    const shouldShowBranchSelector =
      role === 'admin' && BranchesCount?.data?.[0]?.branchesCount > 1;
    setShowBranchSelector(shouldShowBranchSelector);

    // Set selected branch based on conditions
    if (shouldShowBranchSelector) {
      await getBranches(company);
      setSelectedBranch(null);
      dispatch(StoreSelectedBranchId(null)); // Set to "All" by default for admin users with multiple branches
    } else {
      setSelectedBranch(defaultBranch);
      dispatch(StoreSelectedBranchId(defaultBranch));
    }
  };

  const fetchAllDashboardData = async () => {
    if (!companyId) return;

    const branchIdForAPI = getBranchIdForAPI();
    if (branchIdForAPI === undefined) return;

    setLoading(true);
    try {
      const apiCalls = [
        fetchOrderCounts(),
        fetchRevenueBreakdown(),
        fetchTotalQtySold(),
        fetchVehiclesSold(),
        fetchDashboardDetails(),
        fetchOrderCountsByPaymentMode(),
      ];

      // Only add fetchRewards to apiCalls if user is not an admin
      const isAdmin = userRole?.toLowerCase() === 'admin';
      if (!isAdmin) {
        apiCalls.push(fetchRewards());
      }

      await Promise.all(apiCalls);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      handleApiError(error, 'Error fetching dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Add refresh on page focus
  useFocusEffect(
    useCallback(() => {
      const refreshPage = async () => {
        try {
          await fetchLoginResponse();
        } catch (error) {
          console.error('Error refreshing on focus:', error);
          handleApiError(error, 'Error refreshing data');
        }
      };

      refreshPage();
      dispatch(
        storeDateRange({
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
        }),
      );
    }, [selectedBranch, defaultBranchId, dateRange]),
  );

  const fetchLoginResponse = useCallback(async () => {
    try {
      console.log('my branch count :: ', BranchesCount);
      console.log('my user details :: ', BranchesCount);
      if (userDetails) {
        setCompanyId(userDetails?.['custom:companyId']);
        setUserRole(userDetails?.['custom:role']);
        setBranchesCount(BranchesCount);
        setDefaultBranchId(userDetails?.['custom:branchId']);

        const isAdmin =
          (userDetails?.['custom:role']).toLowerCase() === 'admin';
        setShowRewards(!isAdmin);
        if (isAdmin) {
          if (BranchesCount !== null && BranchesCount[0].branchesCount > 1) {
            console.log('multi branches');
            await getBranches(userDetails?.['custom:companyId']);
            setShowBranchSelector(true);
          } else {
            setShowBranchSelector(false);
            console.log('default branch :: ', userDetails?.['custom:branchId']);
            setSelectedBranch(userDetails?.['custom:branchId']);
            dispatch(StoreSelectedBranchId(userDetails?.['custom:branchId']));
          }
        } else {
          setShowBranchSelector(false);
          console.log(
            'My default branch :: ',
            userDetails?.['custom:branchId'],
          );
          setSelectedBranch(userDetails?.['custom:branchId']);
          dispatch(StoreSelectedBranchId(userDetails?.['custom:branchId']));
        }
      } else {
        console.log('No user data or branch data found in the responses.');
      }
    } catch (error) {
      console.error('Error fetching login response:', error);
    }
  }, [getBranches]);

  // const fetchLoginResponse = useCallback(async () => {
  //   try {
  //     console.log("M", BranchesCount)
  //     console.log("my branch count :: ",BranchesCount)

  //     if (BranchesCount) {
  //       setCompanyId(userDetails?.["custom:companyId"]);
  //       setUserRole(userDetails?.["custom:role"]);
  //       setBranchesCount(BranchesCount);
  //       setDefaultBranchId(userDetails?.["custom:branchId"]);

  //       if (BranchesCount !== null) {
  //         await getBranches(userDetails?.["custom:companyId"]);
  //         setShowBranchSelector(true);
  //         setShowRewards(false); // Admin with multiple branches
  //       } else if ((userDetails?.["custom:role"]).toLowerCase() !== "admin") {
  //         setShowBranchSelector(false);
  //         setShowRewards(false); // Admin with single branch
  //         console.log("default branch :: ", userDetails?.["custom:branchId"]);
  //         setSelectedBranch(userDetails?.["custom:branchId"]);
  //       } else {
  //         setShowBranchSelector(false);
  //         setShowRewards(true); // Non-admin users
  //         console.log("default branch :: ", userDetails?.["custom:branchId"]);
  //         setSelectedBranch(userDetails?.["custom:branchId"]);
  //       }
  //     }
  //     else {
  //       console.log("No user data or branch data found in the responses.");
  //     }

  //   } catch (error) {
  //     console.error("Error fetching login response:", error);
  //   }
  // }, [getBranches]);

  // const fetchLoginResponse = useCallback(async () => {
  //   try {
  //     console.log("my branch count :: ", BranchesCount)
  //     if (userDetails) {
  //       setCompanyId(userDetails?.["custom:companyId"]);
  //       setUserRole(userDetails?.["custom:role"]);
  //       setBranchesCount(BranchesCount);
  //       setDefaultBranchId(userDetails?.["custom:branchId"]);

  //       const role = (userDetails?.["custom:role"]).toLowerCase() == "admin"

  //       if (role === "admin") {
  //         if (BranchesCount !== null && BranchesCount[0].branchesCount > 1) {
  //           await getBranches(userDetails?.["custom:companyId"]);
  //           setShowBranchSelector(true);
  //           setShowRewards(false); // Admin with multiple branches
  //         } else {
  //           setShowBranchSelector(false);
  //           setShowRewards(false); // Admin with single branch
  //           console.log("default branch :: ", userDetails?.["custom:branchId"]);
  //           setSelectedBranch(userDetails?.["custom:branchId"]);
  //         }

  //       }

  //       else {
  //         setShowBranchSelector(false);
  //         setShowRewards(true); // Non-admin users
  //         console.log("My default branch :: ", userDetails?.["custom:branchId"]);
  //         setSelectedBranch(userDetails?.["custom:branchId"])

  //       }
  //     }
  //     else {
  //       console.log("No user data or branch data found in the responses.");
  //     }

  //   } catch (error) {
  //     console.error("Error fetching login response:", error);
  //   }
  // }, [getBranches]);

  const getBranches = async companyId => {
    if (!companyId) {
      console.error('No companyId provided to getBranches.');
      return;
    }
    try {
      console.log('Fetching branches for company:', companyId);
      dispatch(
        GetBranchesList(
          `companybranches/getBranches/${companyId}`,
          null,
          'onboard',
        ),
      );
      console.log('getbranches res :: ', branchesList);

      // const formattedBranches = [
      //   { label: "All", value: null },
      //   ...(branchesList|| []).map(branch => ({
      //     label: branch.branchName,
      //     value: branch.id
      //   }))
      // ];
      // setBranches(formattedBranches);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const getBranchIdForAPI = useCallback(() => {
    // First check if user is admin (case-insensitive)
    const isAdmin = userRole?.toLowerCase() === 'admin';
    // If user is Admin and has multiple branches, and "All" is selected
    if (isAdmin && branchesCount > 1) {
      // return null;
      return selectedBranch;
    }
    // Otherwise use selected branch or default branch
    return selectedBranch || defaultBranchId;
  }, [userRole, branchesCount, selectedBranch, defaultBranchId]);

  // Add this debug hook to monitor branch selection changes

  // Update the dropdown handler to ensure proper branch selection
  const handleBranchChange = item => {
    console.log('Branch selection changed to:', item);
    setSelectedBranch(item.value); // Will be null for "All" option
    dispatch(StoreSelectedBranchId(item.value));
    setIsInitialBranchSetup(true); // Mark setup as done to prevent override
  };

  const onDayPress = day => {
    if (!tempStartDate) {
      setTempStartDate(day.dateString);
    } else {
      const start = moment(tempStartDate);
      const end = moment(day.dateString);

      if (end.isBefore(start)) {
        setDateRange({
          startDate: end.format('YYYY-MM-DD'),
          endDate: start.format('YYYY-MM-DD'),
        });
      } else {
        setDateRange({
          startDate: start.format('YYYY-MM-DD'),
          endDate: end.format('YYYY-MM-DD'),
        });
      }

      setTempStartDate(null);
      setShowCalendar(false);
    }
  };

  const renderCalendarModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showCalendar}
      onRequestClose={() => {
        setShowCalendar(false);
        setTempStartDate(null);
      }}>
      <View style={styles.modalContainer}>
        <View style={styles.calendarContainer}>
          <Calendar
            onDayPress={onDayPress}
            markedDates={{
              [dateRange.startDate]: {
                startingDay: true,
                color: '#298573',
                textColor: 'white',
              },
              [dateRange.endDate]: {
                endingDay: true,
                color: '#298573',
                textColor: 'white',
              },
              ...(tempStartDate && {
                [tempStartDate]: {
                  startingDay: true,
                  color: '#298573',
                  textColor: 'white',
                },
              }),
            }}
            markingType={'period'}
          />
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              setShowCalendar(false);
              setTempStartDate(null);
            }}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={{
          uri: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Bricks+Bg+Image.png',
        }}
        style={{width: '100%', height: '100%'}}
        resizeMode="stretch">
        {loading && <Loading />}
        {/*-------------------------------------top branchselector code---------------------------------------------  */}
        {/* date and day selector */}
        <View style={styles.dateSelector}>
          {showBranchSelector && (
            <View style={styles.branchSelector}>
              <Dropdown
                style={styles.dropdown}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                iconStyle={styles.iconStyle}
                data={branches}
                search
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Select branch"
                searchPlaceholder="Search..."
                value={selectedBranch}
                onChange={handleBranchChange}
              />
            </View>
          )}
          <TouchableOpacity
            style={[
              styles.dateRange,
              !showBranchSelector && styles.fullWidthDateRange,
            ]}
            onPress={() => setShowCalendar(true)}>
            <Text style={styles.dateRangeText}>
              {`${moment(dateRange.startDate).format('DD/MM/YY')} - ${moment(
                dateRange.endDate,
              ).format('DD/MM/YY')}`}
            </Text>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Calendar.svg'
              }
              height={16}
              width={16}
            />
          </TouchableOpacity>
        </View>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={{paddingBottom: 100}}>
          {/*--------------------------------------cards code------------------------------------------ */}

          <View style={styles.statsGrid}>
            {[
              {
                label: 'Placed',
                value: orderCounts.PLACED,
                color: '#4CAF50',
                image: 'jeep',
                path: 'placedbricksorders',
                name: 'PLACED',
                icon: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/placed.svg',
              },
              {
                label: 'Confirmed',
                value: orderCounts.CONFIRMED,
                color: '#2196F3',
                image: 'vehicle',
                path: 'confirmedbricksorders',
                name: 'CONFIRMED',
                icon: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/confirmed.svg',
              },
              {
                label: 'Dispatched',
                value: orderCounts.DISPATCHED,
                color: '#00BCD4',
                image: 'rmc',
                path: 'dispatchbricksorders',
                name: 'DISPATCHED',
                icon: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/dispatched.svg',
              },
              {
                label: 'Delivered',
                value: orderCounts.DELIVERED,
                color: '#FF9800',
                image: 'stock',
                path: 'deliveredbricksorders',
                name: 'DELIVERED',
                icon: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/delivered.svg',
              },
            ].map(({label, value, color, image, path, name, icon}) => (
              <Card
                key={label}
                bgColor={color}
                height={130}
                width={SCREEN_WIDTH / 2.2}
                onPress={() => navigation.navigate(path, {name: name})}>
                <View style={styles.statCardContent}>
                  <View style={styles.statHeader}>
                    <SvgUri uri={icon} />
                    <SvgUri
                      uri={
                        'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrow%20white.svg'
                      }
                    />
                  </View>
                  <View style={styles.statText}>
                    <Text style={styles.statLabel}>{label}</Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        </ScrollView>
        {renderCalendarModal()}
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#298573',
    padding: 20,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
  },
  headerText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollView: {
    // flex: 1,
    // marginBottom: 100
  },
  loaderContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)', // semi-transparent white
  },
  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    backgroundColor: 'transparent',
    // borderBottomWidth: 1,
    // borderBottomColor: "#e0e0e0",
  },
  branchSelector: {
    flex: 1,
    marginRight: 10,
  },
  dateRange: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'gray',
    borderRadius: 5,
    padding: 10,
    flex: 1,
  },
  fullWidthDateRange: {
    flex: 2,
  },
  dateRangeText: {
    color: '#000000',
    marginRight: 5,
    flex: 1,
  },
  // -----------------------add hdfc------------
  imagebutton: {
    width: '100%',
    height: 100,
    borderRadius: 10,
    overflow: 'hidden',
  },
  backgroundImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    resizeMode: 'contain',
  },

  // ======================================card code
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    justifyContent: 'space-between',
  },
  statCardContent: {
    padding: 15,
    // flex: 1,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // backgroundColor:"red"
  },
  cardImage: {
    height: 42,
    width: 42,
  },
  statText: {
    marginTop: 5,
  },
  statLabel: {
    color: 'white',
    fontSize: 16,
  },
  statValue: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    // marginTop: 10,
  },
  // arrowIcon: {
  //   width: 20,
  //   height: 20,
  //   tintColor: 'white',
  // },

  //---------------------------------------hdfc add container
  button: {
    padding: 10,
    // paddingVertical: 20,
    borderRadius: 10,
    justifyContent: 'center',
    marginVertical: 10,
    height: 'full',
    width: SCREEN_WIDTH / 1.08,
  },
  hdfccard: {
    height: 60,
    width: 60,
    backgroundColor: '#FBFBFB',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    backgroundColor: 'black',
  },
  hdfcIcon: {
    height: 40,
    width: 40,
    backgroundColor: 'white',
    resizeMode: 'contain',
  },
  textcard: {
    height: 25,
    width: '50%',
    backgroundColor: '#C8C8C8',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },

  arrowIcon: {
    width: 20,
    height: 20,
    // tintColor: 'white',
    resizeMode: 'contain',
  },
  arrowcard: {
    height: 20,
    width: 40,
    backgroundColor: '#C8C8C8',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  //-----------------------------------row------------------

  largeContainer: {
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    backgroundColor: 'red',
  },
  cancellationContent: {
    flex: 1,
  },
  cancellationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  cancellationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    color: 'black',
  },
  cancellationTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    color: 'black',
    textAlignVertical: 'center',
  },
  cancellationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 5,
    backgroundColor: 'white',
  },
  cancellationText: {
    fontSize: 13,
    color: '#242A37',
    fontWeight: 700,
  },
  //--------------------------------------REVENUE CODE
  revenueSection: {
    padding: 1,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
    // color:"white"
  },
  revenueCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    // gap: 10,
    // backgroundColor: "red",
  },
  revenueCardContent: {
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    // backgroundColor:"red"
    paddingHorizontal: 20,
  },
  revenueInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  revenueIcon: {
    width: 24,
    height: 24,
    tintColor: 'white',
    backgroundColor: 'black',
  },
  revenueAmount: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  revenueLabel: {
    color: 'white',
    fontSize: 14,
    // marginTop: 5,
    paddingHorizontal: 15,
  },

  //-----------------------------------------BOTTOM CODE

  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    // backgroundColor: "red",
    paddingBottom: 15,
  },
  tabText: {
    fontSize: 16,
    color: '#666',
  },
  activeTabText: {
    color: 'white',
  },
  salesDataRow: {
    // flexDirection:"column",
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
  },
  salesDataInfo: {
    flex: 1,
    flexDirection: 'column',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  salesDataIcon: {
    width: 40,
    height: 40,
    // backgroundColor: "red",
    resizeMode: 'contain',
  },

  //-----------------------------------------------------------REWARDS ICON

  buttonR: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#08776E',
    justifyContent: 'center',
    marginVertical: 10,
    height: 'full',
    width: SCREEN_WIDTH / 1.08,
    // backgroundColor: "red"
  },
  IconR: {
    height: 50,
    width: 40,
    // backgroundColor: "red"
  },
  colorIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 5,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 10,
  },
  infoItem: {
    width: '48%',
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  infoLabel: {
    textAlign: 'center',
    marginTop: 5,
    fontWeight: 600,
  },
  infoValue: {
    fontWeight: 'bold',
    marginTop: 5,
    paddingHorizontal: 30,
  },
  infoIcon: {
    width: 40,
    height: 40,
    marginBottom: 5,
  },

  directSales: {
    margin: 10,
    padding: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#08776E',
  },
  directSalesCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    backgroundColor: '#08776E',
  },
  directSalesContent: {
    flex: 1,
    // backgroundColor:"red"
  },
  directSalesLabel: {
    fontSize: 16,
    color: '#333',
    color: 'white',
  },
  directSalesValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 5,
    // backgroundColor:"blue"
    color: 'white',
  },
  directSalesIcon: {
    width: 50,
    height: 50,
  },
  servcustIcon: {
    width: '40%',
    height: 30,
    resizeMode: 'contain',
  },
  dropdown: {
    height: 45,
    borderColor: 'gray',
    borderWidth: 0.5,
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  icon: {
    marginRight: 5,
  },
  placeholderStyle: {
    fontSize: 16,
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
  searchContainer: {
    margin: 16,
    padding: 8,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  searchInput: {
    height: 40,
    padding: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  calendarContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%',
  },
  closeButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#298573',
    borderRadius: 5,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  notificationBadge: {
    position: 'absolute',
    right: -6,
    top: -3,
    backgroundColor: 'red',
    borderRadius: 9,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationCount: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default DashAggregates;
