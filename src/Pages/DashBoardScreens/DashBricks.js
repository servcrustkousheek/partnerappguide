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
import {handleApiError} from '../../ErrorScreens/HandleErrors';
import LinearGradient from 'react-native-linear-gradient';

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
      <LinearGradient colors={['#FFFFFF', '#FFBBAD']} style={styles.linear}>
        {/* <ImageBackground
        source={{
          uri: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Bricks+Bg+Image.png',
        }}
        style={{width: '100%', height: '100%'}}
        resizeMode="stretch"> */}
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
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  linear: {
    flex: 1,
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


// import React, { useEffect, useState, useCallback } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   Image,
//   SafeAreaView,
//   RefreshControl,
//   Modal,
//   ImageBackground,
//   Alert,
// } from 'react-native';
// import { Dropdown } from 'react-native-element-dropdown';
// import { Calendar } from 'react-native-calendars';
// import { GetDataRequest, PostDataRequest } from '../../Utils/APIKit';
// import { useFocusEffect, useNavigation } from '@react-navigation/native';
// import moment from 'moment';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import Toast from 'react-native-toast-message';
// import Loading from '../../Components/Loading';
// import { useDispatch, useSelector } from 'react-redux';
// import {
//   GetBranchesList,
//   storeDateRange,
//   StoreSelectedBranchId,
// } from '../../Redux/slices/DashboardSlice';
// import { cognitoPool } from '../../Utils/cognito-pool';
// import { logoutSuccess } from '../../Redux/slices/AuthSlice';
// import Card from '../../Components/Card';
// import Container from '../../Components/Container';
// import Button from '../../Components/Button';
// import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../Utils/Dimensions';
// import { SvgUri } from 'react-native-svg';
// import LinearGradient from 'react-native-linear-gradient';
// import { handleApiError } from '../../ErrorScreens/HandleErrors';
// const calculatePercentage = (value, total) => {
//   if (!total || total === 0) return '0.0';
//   return ((value / total) * 100).toFixed(1);
// };

// const DashAggregates = () => {
//   const dispatch = useDispatch();
//   const { userDetails, BranchesCount } = useSelector(state => state.Auth);
//   const { branchesList } = useSelector(state => state.Dash);
//   // Add this state variable at the top with your other state declarations
//   const [isInitialBranchSetup, setIsInitialBranchSetup] = useState(false);

//   const [refreshing, setRefreshing] = useState(false);
//   const [showBranchSelector, setShowBranchSelector] = useState(true);
//   const [branches, setBranches] = useState([]);
//   const [selectedBranch, setSelectedBranch] = useState(null);
//   const [showCalendar, setShowCalendar] = useState(false);
//   const [dateRange, setDateRange] = useState({
//     startDate: moment().subtract(3, 'days').format('YYYY-MM-DD'),
//     endDate: moment().format('YYYY-MM-DD'),
//   });
//   const [tempStartDate, setTempStartDate] = useState(null);
//   const [notificationCount, setNotificationCount] = useState(0);
//   const [companyId, setCompanyId] = useState(null);
//   const [userRole, setUserRole] = useState(null);
//   const [branchesCount, setBranchesCount] = useState(0);
//   const [defaultBranchId, setDefaultBranchId] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const navigation = useNavigation();

//   //----------------------------------------------------------------------imported state
//   const [activeTab, setActiveTab] = useState('online');
//   const [orderCounts, setOrderCounts] = useState({
//     PLACED: 0,
//     CONFIRMED: 0,
//     DISPATCHED: 0,
//     DELIVERED: 0,
//     CANCELLED: 0,
//     CANCELLEDBYADMIN: 0,
//     CANCELLEDBYCUSTOMER: 0,
//     CANCELLEDBYSERVCRUST: 0,
//     CANCELLEDBYSYSTEM: 0,
//     UNPAID: 0,
//     CANCELLED: 0,
//   });

//   // Add these new state variables to your existing state declarations
//   const [revenue, setRevenue] = useState({
//     aggregate: 0,
//     logistics: 0,
//     grossRevenue: 0,
//   });

//   const [rewards, setRewards] = useState({
//     totalReferralEarningsPoints: '0.0',
//     totalReferralEarningsAmount: '0.0',
//   });

//   const calculatePercentage = value => {
//     const total = revenue.aggregate + revenue.logistics;
//     if (!total || total === 0) return '0.0';
//     return ((value / total) * 100).toFixed(1);
//   };

//   //--------------------------------------------Sales condition added from the old code
//   const [salesData, setSalesData] = useState({
//     quantitySold: 0,
//     vehiclesOnboard: 0,
//     netBanking: { amount: 0, count: 0 },
//     upi: { amount: 0, count: 0 },
//     epod: { amount: 0, count: 0 },
//     pod: { amount: 0, count: 0 },
//   });

//   const [directSales, setDirectSales] = useState({
//     salesVolume: 0,
//     upi: { amount: 0, count: 0 },
//     epod: { amount: 0, count: 0 },
//     pod: { amount: 0, count: 0 },
//     credit: { amount: 0, count: 0 },
//   });

//   // Add new state for payment mode data
//   const [paymentModeData, setPaymentModeData] = useState({
//     netBanking: { amount: 0, count: 0 },
//     upi: { amount: 0, count: 0 },
//     epod: { amount: 0, count: 0 },
//     pod: { amount: 0, count: 0 },
//   });

//   const [dashboardDetails, setDashboardDetails] = useState({
//     customerAcquisition: {
//       newCustomers: 0,
//       repeatCustomersCount: 0,
//       totalCustomers: 0,
//     },
//     modeOfReach: {
//       Whatsapp: 0,
//       autooms: 0,
//       consumerapp: 0,
//     },
//     paymentModes: {
//       CREDIT: { amount: 0, count: 0 },
//       PAYONDELIVERY: { amount: 0, count: 0 },
//     },
//     topSellingProducts: {},
//     totalQtySoldDS: 0,
//   });

//   const [showRewards, setShowRewards] = useState(false);




//   // useEffect(()=>{
//   //   setLoading(true)
//   //   console.log("first time data : ",userDetails,BranchesCount,branchesList)
//   //   fetchLoginResponse()
//   // },[])

//   // Initialize user data and branch settings
//   useEffect(() => {
//     initializeUserData();
//   }, [userDetails, BranchesCount]);
//   // Optional: Reset the initial setup flag when component unmounts or when needed
//   useEffect(() => {
//     return () => {
//       setIsInitialBranchSetup(false);
//     };
//   }, []);

//   // Separate useEffect to handle branchesList updates
//   useEffect(() => {
//     console.log('branchesList  @@@@@@@@@@ :: ', branchesList?.length);
//     if (branchesList?.length > 0) {
//       console.log('branchesList2  @@@@@@@@@@ :: ', ' ', branchesList);
//       const formattedBranches = [
//         { label: 'All', value: null },
//         ...branchesList.map(branch => ({
//           label: branch.branchName,
//           value: branch.id,
//         })),
//       ];
//       setBranches(formattedBranches);

//       // Only set default selection if it hasn't been done before
//       if (!isInitialBranchSetup && userRole?.toLowerCase() === 'admin' && BranchesCount?.[0]?.branchesCount > 1) {
//         setSelectedBranch(null);
//         dispatch(StoreSelectedBranchId(null));
//         setIsInitialBranchSetup(true);
//       }
//     }
//   }, [branchesList, isInitialBranchSetup, userRole, BranchesCount]);

//   const initializeUserData = async () => {
//     if (!userDetails) return;

//     const role = userDetails['custom:role']?.toLowerCase();
//     const defaultBranch = userDetails['custom:branchId'];
//     const company = userDetails['custom:companyId'];

//     const branchCount = BranchesCount?.[0]?.branchesCount || 0;
//     setUserRole(role);
//     setDefaultBranchId(defaultBranch);
//     setCompanyId(company);
//     setBranchesCount(branchesCount);


//     const isAdmin = role === 'admin';
//     const hasMultipleBranches = branchCount > 1;

//     // Show branch selector only for admin with multiple branches
//     setShowBranchSelector(isAdmin && hasMultipleBranches);

//     // Set selected branch based on conditions
//     if (isAdmin && hasMultipleBranches) {
//       await getBranches(company);
//       setSelectedBranch(null);
//       dispatch(StoreSelectedBranchId(null)); // Set to "All" by default for admin users with multiple branches
//     } else {
//       setSelectedBranch(defaultBranch);
//       dispatch(StoreSelectedBranchId(defaultBranch));
//     }
//   };

//   const fetchAllDashboardData = async () => {
//     if (!companyId) return;

//     const branchIdForAPI = getBranchIdForAPI();
//     if (branchIdForAPI === undefined) return;

//     setLoading(true);
//     try {
//       const apiCalls = [
//         fetchOrderCounts(),
//         fetchRevenueBreakdown(),
//         fetchTotalQtySold(),
//         fetchVehiclesSold(),
//         fetchDashboardDetails(),
//         fetchOrderCountsByPaymentMode(),
//       ];

//       // Only add fetchRewards to apiCalls if user is not an admin
//       const isAdmin = userRole?.toLowerCase() === 'admin';
//       if (!isAdmin) {
//         apiCalls.push(fetchRewards());
//       }

//       await Promise.all(apiCalls);
//     } catch (error) {
//       console.error('Error fetching dashboard data:', error);
//       handleApiError(error, 'Error fetching dashboard data');
//     } finally {
//       setLoading(false);
//     }
//   };
//   const onRefresh = useCallback(async () => {
//     setLoading(true);
//     try {
//       await fetchLoginResponse();
//       await fetchAllDashboardData();
//     } catch (error) {
//       console.error('Error during refresh:', error);
//       handleApiError(error, 'Error refreshing data');
//     } finally {
//       setLoading(false);
//     }
//   }, [companyId, selectedBranch, defaultBranchId, dateRange]);

//   // Add refresh on page focus
//   useFocusEffect(
//     useCallback(() => {
//       const refreshPage = async () => {
//         try {
//           await fetchLoginResponse();
//           await fetchAllDashboardData();
//         } catch (error) {
//           console.error('Error refreshing on focus:', error);
//           handleApiError(error, 'Error refreshing data');
//         }
//       };

//       refreshPage();
//       dispatch(
//         storeDateRange({
//           startDate: dateRange.startDate,
//           endDate: dateRange.endDate,
//         }),
//       );
//     }, [selectedBranch, defaultBranchId, dateRange]),
//   );

//   const fetchLoginResponse = useCallback(async () => {
//     try {
//       console.log('my branch count :: ', BranchesCount);
//       console.log('my user details :: ', BranchesCount);
//       if (userDetails) {
//         setCompanyId(userDetails?.['custom:companyId']);
//         setUserRole(userDetails?.['custom:role']);
//         setBranchesCount(BranchesCount);
//         setDefaultBranchId(userDetails?.['custom:branchId']);

//         const isAdmin =
//           (userDetails?.['custom:role']).toLowerCase() === 'admin';
//         setShowRewards(!isAdmin);
//         if (isAdmin) {
//           if (BranchesCount !== null && BranchesCount[0].branchesCount > 1) {
//             console.log('multi branches');
//             await getBranches(userDetails?.['custom:companyId']);
//             setShowBranchSelector(true);
//           } else {
//             setShowBranchSelector(false);
//             console.log('default branch :: ', userDetails?.['custom:branchId']);
//             setSelectedBranch(userDetails?.['custom:branchId']);
//             dispatch(StoreSelectedBranchId(userDetails?.['custom:branchId']));
//           }
//         } else {
//           setShowBranchSelector(false);
//           console.log(
//             'My default branch :: ',
//             userDetails?.['custom:branchId'],
//           );
//           setSelectedBranch(userDetails?.['custom:branchId']);
//           dispatch(StoreSelectedBranchId(userDetails?.['custom:branchId']));
//         }
//       } else {
//         console.log('No user data or branch data found in the responses.');
//       }
//     } catch (error) {
//       console.error('Error fetching login response:', error);
//     }
//   }, [getBranches]);

//   // const fetchLoginResponse = useCallback(async () => {
//   //   try {
//   //     console.log("M", BranchesCount)
//   //     console.log("my branch count :: ",BranchesCount)

//   //     if (BranchesCount) {
//   //       setCompanyId(userDetails?.["custom:companyId"]);
//   //       setUserRole(userDetails?.["custom:role"]);
//   //       setBranchesCount(BranchesCount);
//   //       setDefaultBranchId(userDetails?.["custom:branchId"]);

//   //       if (BranchesCount !== null) {
//   //         await getBranches(userDetails?.["custom:companyId"]);
//   //         setShowBranchSelector(true);
//   //         setShowRewards(false); // Admin with multiple branches
//   //       } else if ((userDetails?.["custom:role"]).toLowerCase() !== "admin") {
//   //         setShowBranchSelector(false);
//   //         setShowRewards(false); // Admin with single branch
//   //         console.log("default branch :: ", userDetails?.["custom:branchId"]);
//   //         setSelectedBranch(userDetails?.["custom:branchId"]);
//   //       } else {
//   //         setShowBranchSelector(false);
//   //         setShowRewards(true); // Non-admin users
//   //         console.log("default branch :: ", userDetails?.["custom:branchId"]);
//   //         setSelectedBranch(userDetails?.["custom:branchId"]);
//   //       }
//   //     }
//   //     else {
//   //       console.log("No user data or branch data found in the responses.");
//   //     }

//   //   } catch (error) {
//   //     console.error("Error fetching login response:", error);
//   //   }
//   // }, [getBranches]);

//   // const fetchLoginResponse = useCallback(async () => {
//   //   try {
//   //     console.log("my branch count :: ", BranchesCount)
//   //     if (userDetails) {
//   //       setCompanyId(userDetails?.["custom:companyId"]);
//   //       setUserRole(userDetails?.["custom:role"]);
//   //       setBranchesCount(BranchesCount);
//   //       setDefaultBranchId(userDetails?.["custom:branchId"]);

//   //       const role = (userDetails?.["custom:role"]).toLowerCase() == "admin"

//   //       if (role === "admin") {
//   //         if (BranchesCount !== null && BranchesCount[0].branchesCount > 1) {
//   //           await getBranches(userDetails?.["custom:companyId"]);
//   //           setShowBranchSelector(true);
//   //           setShowRewards(false); // Admin with multiple branches
//   //         } else {
//   //           setShowBranchSelector(false);
//   //           setShowRewards(false); // Admin with single branch
//   //           console.log("default branch :: ", userDetails?.["custom:branchId"]);
//   //           setSelectedBranch(userDetails?.["custom:branchId"]);
//   //         }

//   //       }

//   //       else {
//   //         setShowBranchSelector(false);
//   //         setShowRewards(true); // Non-admin users
//   //         console.log("My default branch :: ", userDetails?.["custom:branchId"]);
//   //         setSelectedBranch(userDetails?.["custom:branchId"])

//   //       }
//   //     }
//   //     else {
//   //       console.log("No user data or branch data found in the responses.");
//   //     }

//   //   } catch (error) {
//   //     console.error("Error fetching login response:", error);
//   //   }
//   // }, [getBranches]);

//   const getBranches = async companyId => {
//     if (!companyId) {
//       console.error('No companyId provided to getBranches.');
//       return;
//     }
//     try {
//       console.log('Fetching branches for company:', companyId);
//       dispatch(
//         GetBranchesList(
//           `companybranches/getBranches/${companyId}`,
//           null,
//           'onboard',
//         ),
//       );
//       console.log('getbranches res :: ', branchesList);

//       // const formattedBranches = [
//       //   { label: "All", value: null },
//       //   ...(branchesList|| []).map(branch => ({
//       //     label: branch.branchName,
//       //     value: branch.id
//       //   }))
//       // ];
//       // setBranches(formattedBranches);
//     } catch (error) {
//       console.error('Error fetching branches:', error);
//     }
//   };

//   const getBranchIdForAPI = useCallback(() => {
//     // First check if user is admin (case-insensitive)
//     const isAdmin = userRole?.toLowerCase() === 'admin';
//     const hasMultipleBranches = BranchesCount?.[0]?.branchesCount > 1;
//     // If user is Admin and has multiple branches, and "All" is selected
//     if (isAdmin && hasMultipleBranches) {
//       // return null;
//       return selectedBranch || null;
//     }
//     // Otherwise use selected branch or default branch
//     return selectedBranch || defaultBranchId;
//   }, [userRole, BranchesCount, selectedBranch, defaultBranchId]);

//   // Add this debug hook to monitor branch selection changes
//   useEffect(() => {
//     console.log('Branch Selection Changed:', {
//       selectedBranch,
//       resultingBranchId: getBranchIdForAPI(),
//       userRole,
//       branchesCount,
//     });
//   }, [selectedBranch, userRole, branchesCount]);

//   // Update the dropdown handler to ensure proper branch selection
//   const handleBranchChange = item => {
//     console.log('Branch selection changed to:', item);
//     const newBranchId = item.value; // Will be null for "All" option
//     setSelectedBranch(newBranchId); // Will be null for "All" option
//     dispatch(StoreSelectedBranchId(newBranchId));
//     setIsInitialBranchSetup(true); // Mark setup as done to prevent override
//   };

//   const fetchOrderCounts = async () => {
//     try {
//       const params = {
//         companyId: companyId,
//         categoryType: "bricks",
//         startDate: dateRange.startDate,
//         endDate: dateRange.endDate,
//         branchId: getBranchIdForAPI(),
//       };
//       console.log('fetchOrderCounts data :: ', params);
//       const res = await PostDataRequest(
//         'dashBoard/fetchOrderCountsStatusForDashBoard',
//         params,
//         'default',
//       );
//       if (res && (res.status === 200 || res.status === 201)) {
//         console.log('Order counts data:', res);
//         if (res.data && res.data.orderscountonstatus) {
//           setOrderCounts(res.data.orderscountonstatus);
//         }
//       } else {
//         throw new Error('Unexpected response from server');
//       }
//     } catch (err) {
//       console.error('PostDataRequest error:', err);
//       handleApiError(err, 'Error fetching order counts');
//     }
//   };

//   // Add these new functions to fetch data from different endpoints
//   const fetchRevenueBreakdown = async () => {
//     try {
//       const params = {
//         companyId: companyId,
//         categoryType: "bricks",
//         startDate: dateRange.startDate,
//         endDate: dateRange.endDate,
//         branchId: getBranchIdForAPI(),
//       };

//       console.log('fetchRevenueBreakdown data :: ', params);

//       const res = await PostDataRequest(
//         'dashBoard/dataForRevenueBreakDown',
//         params,
//         'default',
//       );
//       if (res && (res.status === 200 || res.status === 201)) {
//         console.log('Revenue breakdown data:', res.data);
//         if (res.data) {
//           setRevenue({
//             aggregate: res.data.MiningCompanyRevenue || 0,
//             logistics: res.data.LogisticsRevenue || 0,
//             grossRevenue: res.data.GrossRevenue || 0,
//           });
//         }
//       }
//     } catch (err) {
//       console.error('Revenue breakdown error:', err);
//       handleApiError(err, 'Error fetching revenue breakdown');
//     }
//   };

//   const fetchTotalQtySold = async () => {
//     try {
//       const params = {
//         companyId: companyId,
//         categoryType: "bricks",
//         startDate: dateRange.startDate,
//         endDate: dateRange.endDate,
//         branchId: getBranchIdForAPI(),
//       };
//       console.log('fetchTotalQtySold data :: ', params);

//       const res = await PostDataRequest(
//         'dashBoard/fetchTotalQtySoldForDashBoard',
//         params,
//         'default',
//       );
//       if (res && (res.status === 200 || res.status === 201)) {
//         console.log('Total quantity sold data:', res.data);
//         if (res.data) {
//           setSalesData(prevState => ({
//             ...prevState,
//             quantitySold: res.data.totalQtySold || 0,
//           }));
//         }
//       }
//     } catch (err) {
//       console.error('Total quantity sold error:', err);
//       handleApiError(err, 'Error fetching total quantity sold');
//     }
//   };

//   const fetchVehiclesSold = async () => {
//     try {
//       const params = {
//         companyId: companyId,
//         categoryType: "bricks",
//         startDate: dateRange.startDate,
//         endDate: dateRange.endDate,
//         branchId: getBranchIdForAPI(),
//       };
//       console.log('fetchVehiclesSold data :: ', params);

//       const res = await PostDataRequest(
//         'dashBoard/fetchAllVehiclesSoldForDashBoard',
//         params,
//         'default',
//       );
//       if (res && (res.status === 200 || res.status === 201)) {
//         console.log('Vehicles sold data:', res.data);
//         if (res.data) {
//           setSalesData(prevState => ({
//             ...prevState,
//             vehiclesOnboard: res.data.vehiclesOnboarded || 0,
//           }));
//         }
//       }
//     } catch (err) {
//       console.error('Vehicles sold error:', err);
//       handleApiError(err, 'Error fetching vehicles sold');
//     }
//   };

//   const fetchDashboardDetails = async () => {
//     try {
//       const params = {
//         companyId: companyId,
//         categoryType: "bricks",
//         startDate: dateRange.startDate,
//         endDate: dateRange.endDate,
//         branchId: getBranchIdForAPI(),
//       };
//       console.log('fetchDashboardDetails data :: ', params);

//       const res = await PostDataRequest(
//         'dashBoard/newDashBoardDetails',
//         params,
//         'default',
//       );
//       if (res && (res.status === 200 || res.status === 201)) {
//         console.log('Dashboard details:', res.data);
//         if (res.data) {
//           // Parse payment mode data
//           const parsedPaymentModes = {};
//           Object.entries(res.data.ordersCountOnPaymentModeDS || {}).forEach(
//             ([key, value]) => {
//               if (!value) return;

//               const [amount, count] = value.split('/');
//               parsedPaymentModes[key] = {
//                 amount: parseFloat(amount) || 0,
//                 count: parseInt(count) || 0,
//               };
//             },
//           );

//           setDashboardDetails({
//             customerAcquisition: {
//               newCustomers: res.data.customersAcquisition?.newCustomers || 0,
//               repeatCustomersCount:
//                 res.data.customersAcquisition?.repeatCustomersCount || 0,
//               totalCustomers:
//                 res.data.customersAcquisition?.totalCustomers || 0,
//             },
//             modeOfReach: {
//               Whatsapp: res.data.modeOfReach?.Whatsapp || 0,
//               autooms: res.data.modeOfReach?.autooms || 0,
//               consumerapp: res.data.modeOfReach?.consumerapp || 0,
//             },
//             paymentModes: parsedPaymentModes,
//             topSellingProducts: res.data.topSellingProducts || {},
//             totalQtySoldDS: parseFloat(res.data.totalQtySoldDS || 0),
//           });

//           // Update direct sales with all available payment modes
//           // setDirectSales({
//           //   salesVolume: parseFloat(res.data.totalQtySoldDS || 0),
//           //   credit: parsedPaymentModes.CREDIT || { amount: 0, count: 0 },
//           //   pod: parsedPaymentModes.PAYONDELIVERY || { amount: 0, count: 0 },
//           //   upi: parsedPaymentModes.UPI || { amount: 0, count: 0 },
//           //   epod: parsedPaymentModes.EPOD || { amount: 0, count: 0 }
//           // });
//         }
//       }
//     } catch (err) {
//       console.error('Dashboard details error:', err);
//       handleApiError(err, 'Error fetching dashboard details');
//     }
//   };

//   // Add the new API call function
//   const fetchOrderCountsByPaymentMode = async () => {
//     try {
//       const params = {
//         companyId: companyId,
//         categoryType: "bricks",
//         startDate: dateRange.startDate,
//         endDate: dateRange.endDate,
//         branchId: getBranchIdForAPI(),
//       };

//       console.log('fetchOrderCountsByPaymentMode data :: ', params);

//       const res = await PostDataRequest(
//         'dashBoard/fetchOrderCountsOnPaymentModeForDashBoard',
//         params,
//         'default',
//       );
//       if (res && (res.status === 200 || res.status === 201)) {
//         console.log('Payment mode data:', res.data);
//         if (res.data && res.data.ordersCountOnPaymentMode) {
//           // Parse the response data
//           const parsedData = {};
//           Object.entries(res.data.ordersCountOnPaymentMode).forEach(
//             ([key, value]) => {
//               if (!value) return;

//               const [amountStr, countStr] = value.split('/');
//               const amount = parseFloat(amountStr.trim()) || 0;
//               const count = parseInt(countStr.trim()) || 0;

//               parsedData[key] = {
//                 amount,
//                 count,
//               };
//             },
//           );

//           // Update payment mode data for the info grid section
//           setPaymentModeData({
//             netBanking: parsedData.OTHERS || { amount: 0, count: 0 },
//             upi: parsedData.UPI || { amount: 0, count: 0 },
//             epod: parsedData.EPOD || { amount: 0, count: 0 },
//             pod: parsedData.PAYONDELIVERY || { amount: 0, count: 0 },
//           });
//           // Update salesData for consistency
//           setSalesData(prevState => ({
//             ...prevState,
//             netBanking: parsedData.OTHERS || { amount: 0, count: 0 },
//             upi: parsedData.UPI || { amount: 0, count: 0 },
//             epod: parsedData.EPOD || { amount: 0, count: 0 },
//             pod: parsedData.PAYONDELIVERY || { amount: 0, count: 0 },
//           }));
//         }
//       }
//     } catch (err) {
//       console.error('Payment mode data error:', err);
//       handleApiError(err, 'Error fetching payment mode data');
//     }
//   };

//   // const fetchRewards = async () => {
//   //   // Only fetch rewards if showRewards is true (non-admin users)
//   //   if (!showRewards) return;

//   //   try {
//   //     const res = await GetDataRequest("dashBoard/operatorRewardsForDashBoard", null, 'default');
//   //     if (res && (res.status === 200 || res.status === 201)) {
//   //       console.log("Rewards data:", res.data);
//   //       if (res.data && res.data.operatorRewardsJson) {
//   //         setRewards(res.data.operatorRewardsJson);
//   //       }
//   //     }
//   //   } catch (err) {
//   //     console.error("Rewards data error:", err);
//   //     handleApiError(err, "Error fetching rewards data");
//   //   }
//   // };
//   const fetchRewards = async () => {
//     // Only fetch rewards if showRewards is true (non-admin users)
//     // Only fetch rewards if user is NOT an admin
//     const isAdmin = userRole?.toLowerCase() === 'admin';
//     if (isAdmin) {
//       setShowRewards(false);
//       return;
//     }

//     try {
//       const res = await GetDataRequest(
//         'dashBoard/operatorRewardsForDashBoard',
//         null,
//         'default',
//       );
//       if (res && (res.status === 200 || res.status === 201)) {
//         console.log('Rewards data:', res.data);
//         if (res.data && res.data.operatorRewardsJson) {
//           setRewards(res.data.operatorRewardsJson);
//         }
//       }
//     } catch (err) {
//       console.error('Rewards data error:', err);

//       handleApiError(err, 'Error fetching rewards data');
//     }
//   };
//   const onDayPress = day => {
//     if (!tempStartDate) {
//       setTempStartDate(day.dateString);
//     } else {
//       const start = moment(tempStartDate);
//       const end = moment(day.dateString);

//       if (end.isBefore(start)) {
//         setDateRange({
//           startDate: end.format('YYYY-MM-DD'),
//           endDate: start.format('YYYY-MM-DD'),
//         });
//       } else {
//         setDateRange({
//           startDate: start.format('YYYY-MM-DD'),
//           endDate: end.format('YYYY-MM-DD'),
//         });
//       }

//       setTempStartDate(null);
//       setShowCalendar(false);
//     }
//   };

//   const renderCalendarModal = () => (
//     <Modal
//       animationType="slide"
//       transparent={true}
//       visible={showCalendar}
//       onRequestClose={() => {
//         setShowCalendar(false);
//         setTempStartDate(null);
//       }}>
//       <View style={styles.modalContainer}>
//         <View style={styles.calendarContainer}>
//           <Calendar
//             onDayPress={onDayPress}
//             markedDates={{
//               [dateRange.startDate]: {
//                 startingDay: true,
//                 color: '#298573',
//                 textColor: 'white',
//               },
//               [dateRange.endDate]: {
//                 endingDay: true,
//                 color: '#298573',
//                 textColor: 'white',
//               },
//               ...(tempStartDate && {
//                 [tempStartDate]: {
//                   startingDay: true,
//                   color: '#298573',
//                   textColor: 'white',
//                 },
//               }),
//             }}
//             markingType={'period'}
//           />
//           <TouchableOpacity
//             style={styles.closeButton}
//             onPress={() => {
//               setShowCalendar(false);
//               setTempStartDate(null);
//             }}>
//             <Text style={styles.closeButtonText}>Close</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </Modal>
//   );

//   const handleNotificationPress = () => {
//     setNotificationCount(0);
//     navigation.navigate('NotificationsScreen');
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* <ImageBackground
//         source={{
//           uri: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Aggregates.png',
//         }}
//         style={{ width: '100%', height: '100%' }}
//         resizeMode="stretch"> */}

//       <LinearGradient colors={['#FFFFFF', '#5372E7']} style={{ flex: 1 }} >
//         {loading && <Loading />}
//         {/*-------------------------------------top branchselector code---------------------------------------------  */}
//         {/* date and day selector */}
//         <View style={styles.dateSelector}>
//           {showBranchSelector && (
//             <View style={styles.branchSelector}>
//               <Dropdown
//                 style={styles.dropdown}
//                 placeholderStyle={styles.placeholderStyle}
//                 selectedTextStyle={styles.selectedTextStyle}
//                 inputSearchStyle={styles.inputSearchStyle}
//                 iconStyle={styles.iconStyle}
//                 data={branches}
//                 search
//                 maxHeight={300}
//                 labelField="label"
//                 valueField="value"
//                 placeholder="Select branch"
//                 searchPlaceholder="Search..."
//                 value={selectedBranch}
//                 onChange={handleBranchChange}
//               />
//             </View>
//           )}
//           {/* <View style={[
//             // styles.dateRange,
//             // !showBranchSelector && styles.fullWidthDateRange,
//           ]}> */}
//           <TouchableOpacity
//             style={[
//               styles.dateRange,
//               !showBranchSelector && styles.fullWidthDateRange,
//             ]}
//             // style={[styles.dateRange, { width: showBranchSelector ? SCREEN_WIDTH * 0.6 : SCREEN_WIDTH * 0.9 }]}
//             onPress={() => setShowCalendar(true)}>
//             <Text style={styles.dateRangeText}>
//               {`${moment(dateRange.startDate).format('DD/MM/YY')} - ${moment(
//                 dateRange.endDate,
//               ).format('DD/MM/YY')}`}
//             </Text>
//             <SvgUri
//               uri={
//                 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Calendar.svg'
//               }
//               height={16}
//               width={16}
//             // style={{ backgroundColor: "red",marginRight:5 }}
//             />
//           </TouchableOpacity>
//           {/* </View> */}

//         </View>
//         <ScrollView
//           style={styles.scrollView}
//           contentContainerStyle={{ paddingBottom: 100 }}
//           refreshControl={
//             <RefreshControl
//               refreshing={refreshing}
//               onRefresh={onRefresh}
//               colors={['#298573']} // Match your app's theme color
//               tintColor="#298573"
//             />
//           }>
//           {/* .......................TOP add container................... */}

//           <View
//             style={{
//               justifyContent: 'center',
//               alignItems: 'center',
//               marginTop: 5,
//             }}>
//             <Container disabled={true}>
//               <View
//                 style={{
//                   justifyContent: 'center',
//                   alignItems: "center",
//                   borderRadius: 12,
//                   padding: 0,
//                 }}>
//                 <View
//                   style={styles.imagebutton}
//                 // onPress={() => Alert.alert('Image  pressed!')}
//                 >
//                   <SvgUri
//                     uri={
//                       'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/banner01.svg'
//                     }
//                     width={SCREEN_WIDTH}
//                     height={SCREEN_HEIGHT}
//                   />
//                 </View>
//               </View>

//             </Container>
//           </View>


//           {/*--------------------------------------cards code------------------------------------------ */}

//           <View style={styles.statsGrid}>
//             {[
//               {
//                 label: 'Placed',
//                 value: orderCounts.PLACED,
//                 color: '#4CAF50',
//                 image: 'jeep',
//                 path: 'placedbricksorders',
//                 name: 'PLACED',
//                 icon: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/placed.svg',
//               },
//               {
//                 label: 'Confirmed',
//                 value: orderCounts.CONFIRMED,
//                 color: '#2196F3',
//                 image: 'vehicle',
//                 path: 'confirmedbricksorders',
//                 name: 'CONFIRMED',
//                 icon: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/confirmed.svg',
//               },
//               {
//                 label: 'Dispatched',
//                 value: orderCounts.DISPATCHED,
//                 color: '#00BCD4',
//                 image: 'rmc',
//                 path: 'dispatchbricksorders',
//                 name: 'DISPATCHED',
//                 icon: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/dispatched.svg',
//               },
//               {
//                 label: 'Delivered',
//                 value: orderCounts.DELIVERED,
//                 color: '#FF9800',
//                 image: 'stock',
//                 path: 'deliveredbricksorders',
//                 name: 'DELIVERED',
//                 icon: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/delivered.svg',
//               },
//             ].map(({ label, value, color, image, path, name, icon }) => (
//               <Card
//                 key={label}
//                 bgColor={color}
//                 height={130}
//                 width={SCREEN_WIDTH / 2.2}
//                 onPress={() => navigation.navigate(path, { name: name })}>
//                 <View style={styles.statCardContent}>
//                   <View style={styles.statHeader}>
//                     <SvgUri uri={icon}
//                       height={42}
//                       width={42} />
//                     <SvgUri
//                       uri={
//                         'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrow%20white.svg'
//                       }
//                       height={42}
//                       width={42}
//                     />
//                   </View>
//                   <View style={styles.statText}>
//                     <Text style={styles.statLabel}>{label}</Text>
//                     <Text style={styles.statValue}>{value || 0}</Text>
//                   </View>
//                 </View>
//               </Card>
//             ))}
//           </View>

//           {/* <View style={styles.statsGrid}>
//   {[
//     { label: "Placed", value: orderCounts.PLACED, color: "#4CAF50", image: "jeep1" },
//     { label: "Confirmed", value: orderCounts.CONFIRMED, color: "#2196F3", image: "jeep2" },
//     { label: "Dispatched", value: orderCounts.DISPATCHED, color: "#00BCD4", image: "jeep1" },
//     { label: "Delivered", value: orderCounts.DELIVERED, color: "#FF9800", image: "jeep2" }
//   ].map(({ label, value, color, image }) => (
//     <Card key={label} bgColor={color} height={130} width={SCREEN_WIDTH / 2.2}
//       onPress={() => Alert.alert('Add navigation to the respective page')}>
//       <View style={styles.statCardContent}>
//         <View style={styles.statHeader}>
//           <Image source={{ uri: image }} style={styles.cardImage} />
//           <Image source={{ uri: 'arrow' }} style={styles.arrowIcon} />
//         </View>
//         <View style={styles.statText}>
//           <Text style={styles.statLabel}>{label}</Text>
//           <Text style={styles.statValue}>{value || 0}</Text>
//         </View>
//       </View>
//     </Card>
//   ))}
// </View> */}

//           {/* ....................HDFC add container........................ */}
//           <View
//             style={{
//               justifyContent: 'center',
//               alignItems: 'center',
//               marginBottom: 10,
//             }}>
//             <Container bgColor={'white'} disabled={true} >
//               <View
//                 style={[styles.button, { backgroundColor: 'white' }]}>
//                 <View
//                   style={{
//                     flexDirection: 'row',
//                     justifyContent: 'space-between',
//                     alignItems: 'center',
//                   }}>
//                   {/*  HDFC card and text */}
//                   <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                     {/* HDFC card */}
//                     <View style={styles.hdfccard}>
//                       <SvgUri
//                         uri={
//                           'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/hdfclogo.svg'
//                         }
//                         height={24}
//                         width={24}
//                       />
//                     </View>

//                     {/* Text Section */}
//                     <View style={{ marginLeft: 10 }}>
//                       <View style={styles.textcard}>
//                         <Text>HDFC Bank</Text>
//                       </View>
//                       <Text
//                         style={{
//                           fontWeight: '500',
//                           fontSize: 16,
//                           color: 'black',
//                           marginTop: 5,
//                         }}>
//                         Exclusive Personal Loan
//                       </Text>
//                     </View>
//                   </View>

//                   {/*  Arrow */}
//                   <View style={styles.arrowcard}>
//                     <SvgUri
//                       uri={
//                         'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrowgreen.svg'
//                       }
//                     />
//                   </View>
//                 </View>

//                 {/* saparate tag for text */}
//                 <View
//                   style={{
//                     flexDirection: 'row',
//                     justifyContent: 'space-between',
//                   }}>
//                   <Text style={{ marginLeft: 70, color: '#0A858F' }}>
//                     hassle free & pre approved up to
//                   </Text>
//                   <Text>200,000</Text>
//                 </View>
//               </View>
//             </Container>
//           </View>




//           {!showRewards && (
//             <>
//               {/* Cancellation Stats */}
//               <View style={{ paddingHorizontal: 15 }}>
//                 <Container
//                   bgColor="#FFE0E0"
//                   height={230}
//                   style={styles.largeContainer}
//                   disabled={true}
//                 >
//                   <View style={styles.cancellationContent}>
//                     {/* Small Container */}
//                     <View style={{ marginVertical: -5 }}>
//                       <Container bgColor="#FF9D89" height={50} disabled={true}>
//                         <View style={styles.cancellationHeader}>
//                           <Text style={styles.cancellationTitle}>
//                             Total Cancelled
//                           </Text>
//                           <Text style={styles.cancellationTotal}>
//                             {orderCounts.CANCELLED + orderCounts.UNPAID}
//                           </Text>
//                         </View>
//                       </Container>
//                     </View>
//                     {/* Cancellation Breakdown */}
//                     {[
//                       {
//                         label: 'Cancelled by Admin',
//                         value: orderCounts.CANCELLEDBYADMIN,
//                       },
//                       {
//                         label: 'Cancelled by Customer',
//                         value: orderCounts.CANCELLEDBYCUSTOMER,
//                       },
//                       {
//                         label: 'Cancelled by System',
//                         value: orderCounts.CANCELLEDBYSYSTEM,
//                       },
//                       {
//                         label: 'Cancelled by Servcrust',
//                         value: orderCounts.CANCELLEDBYSERVCRUST,
//                       },
//                       { label: 'UnPaid', value: orderCounts.UNPAID },
//                     ].map(({ label, value }) => (
//                       <View key={label} style={styles.cancellationRow}>
//                         <Text style={styles.cancellationText}>{label}</Text>
//                         <Text style={styles.cancellationText}>{value}</Text>
//                       </View>
//                     ))}
//                     <TouchableOpacity
//                       onPress={() =>
//                         navigation.navigate('cancelledbricksorders', {
//                           name: 'CANCELLEDBYADMIN',
//                         })
//                       }
//                       style={{
//                         justifyContent: 'center',
//                         alignItems: 'center',
//                         padding: 10,
//                         borderBottomEndRadius: 12,
//                         borderBottomStartRadius: 12,
//                         // backgroundColor: "#FFE0E0"
//                         backgroundColor: "transparent"
//                       }}>
//                       <Text >View all</Text>
//                     </TouchableOpacity>
//                   </View>
//                 </Container>
//               </View>


//               {/*---------------------------------REVENUE CARDS-----------------------------------------*/}
//               {/* Revenue Section */}
//               <View style={{ paddingHorizontal: 15 }}>
//                 <Container height={150} style={styles.largeContainer} disabled={true}>
//                   <View style={styles.revenueSection}>
//                     <Text style={styles.sectionTitle}>Revenue</Text>
//                     <View style={styles.revenueCards}>
//                       <Card
//                         bgColor="#4CAF50"
//                         height={80}
//                         width={SCREEN_WIDTH / 2.3}
//                         disabled={true}>
//                         <View style={styles.revenueCardContent}>
//                           <View style={styles.revenueInfo}>
//                             <Text style={styles.revenueAmount}>
//                               ₹{revenue.aggregate.toLocaleString()}
//                             </Text>
//                           </View>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/rupee.svg'
//                             }
//                             height={34}
//                             width={34}
//                           />
//                         </View>
//                         <Text style={styles.revenueLabel}>
//                           Bricks / {calculatePercentage(revenue.aggregate)}%
//                         </Text>
//                       </Card>
//                       <Card
//                         bgColor="#2196F3"
//                         height={80}
//                         width={SCREEN_WIDTH / 2.3}
//                         disabled={true}>
//                         <View style={styles.revenueCardContent}>
//                           <View style={styles.revenueInfo}>
//                             <Text style={styles.revenueAmount}>
//                               ₹{revenue.logistics.toLocaleString()}
//                             </Text>
//                           </View>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/tipper.svg'
//                             }
//                             height={34}
//                             width={34}
//                           />
//                         </View>
//                         <Text style={styles.revenueLabel}>
//                           Logistics / {calculatePercentage(revenue.logistics)}%
//                         </Text>
//                       </Card>
//                     </View>
//                   </View>
//                 </Container>
//               </View>

//               {/*--------------------------------------- Sales Tabs----------------------------------------------------- */}
//               <View style={{ paddingHorizontal: 0 }}>
//                 <View style={styles.tabContainer}>
//                   <Button
//                     bgColor={activeTab === 'online' ? '#0A858F' : 'transparent'}
//                     width={SCREEN_WIDTH / 1.1}
//                     height={40}
//                     onPress={() => setActiveTab('online')}
//                     borderRadius={30}
//                     borderWidth={activeTab === 'online' ? 0 : 1.2}
//                     borderColor={activeTab === 'online' ? 'transparent' : 'white'}>
//                     <Text
//                       style={[
//                         styles.tabText,
//                         activeTab === 'online' && styles.activeTabText,
//                       ]}>
//                       Online Sales
//                     </Text>
//                   </Button>
//                   {/* <Button
//                     bgColor={activeTab === 'direct' ? '#0A858F' : 'transparent'}
//                     width={SCREEN_WIDTH / 2.2}
//                     height={40}
//                     borderRadius={30}
//                     borderWidth={activeTab === 'direct' ? 0 : 1.2}
//                     borderColor={activeTab === 'direct' ? 'transparent' : 'white'}
//                     onPress={() => setActiveTab('direct')}>
//                     <Text
//                       style={[
//                         styles.tabText,
//                         activeTab === 'direct' && styles.activeTabText,
//                       ]}>
//                       Direct Sales
//                     </Text>
//                   </Button> */}
//                 </View>
//               </View>
//               {/* Sales Data */}

//               {/*------------------------------OLD CODE-----------------------------------------------------------------------  */}
//               <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                 {activeTab === 'online' ? (
//                   <View>
//                     {/* <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/hand.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View
//                               style={{ backgroundColor: '', paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>
//                                 Quantity Sold in Tons
//                               </Text>
//                             </View>
//                             <View style={{ paddingHorizontal: 0 }}>
//                               <Text style={styles.infoValue}>
//                                 {salesData.quantitySold}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View> */}
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/tipper%20loaded.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>Vehicle Onboard</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 {salesData.vehiclesOnboard}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/upi.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>UPI</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 ₹{paymentModeData.upi.amount.toLocaleString()} /
//                                 {paymentModeData.upi.count}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/netbanking.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>Net Banking</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 ₹
//                                 {paymentModeData.netBanking.amount.toLocaleString()}{' '}
//                                 /{paymentModeData.netBanking.count}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/epod.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>EPOD</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 ₹{paymentModeData.epod.amount.toLocaleString()} /
//                                 {paymentModeData.epod.count}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/complete%20pod.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>POD</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 ₹{paymentModeData.pod.amount.toLocaleString()} /
//                                 {paymentModeData.pod.count}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                   </View>
//                 ) : (
//                   <View>
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/salesup.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>Sales Volume</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 {' '}
//                                 {dashboardDetails.totalQtySoldDS}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/upi.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>UPI</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 ₹
//                                 {dashboardDetails.paymentModes.UPI?.amount?.toLocaleString() ||
//                                   0}
//                                 /{dashboardDetails.paymentModes.UPI?.count || 0}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/epod.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>EPOD</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 {dashboardDetails.paymentModes.EPOD?.amount?.toLocaleString() ||
//                                   0}
//                                 /{dashboardDetails.paymentModes.EPOD?.count || 0}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/complete%20pod.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>POD</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 {dashboardDetails.paymentModes.PAYONDELIVERY?.amount?.toLocaleString() ||
//                                   0}
//                                 /
//                                 {dashboardDetails.paymentModes.PAYONDELIVERY
//                                   ?.count || 0}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                     <View style={{ justifyContent: 'center', alignItems: 'center' }}>
//                       <Container height={70} bgColor="white" disabled={true}>
//                         <View style={styles.salesDataRow}>
//                           <SvgUri
//                             uri={
//                               'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/credit.svg'
//                             }
//                             height={42}
//                             width={42}
//                           />
//                           <View style={styles.salesDataInfo}>
//                             <View style={{ paddingHorizontal: 15 }}>
//                               <Text style={styles.infoLabel}>Credit</Text>
//                             </View>
//                             <View>
//                               <Text style={styles.infoValue}>
//                                 {dashboardDetails.paymentModes.CREDIT?.amount?.toLocaleString() ||
//                                   0}
//                                 /{dashboardDetails.paymentModes.CREDIT?.count || 0}
//                               </Text>
//                             </View>
//                           </View>
//                         </View>
//                       </Container>
//                     </View>
//                   </View>
//                 )}
//               </View>
//             </>)}
//           {/*--------------------------------rewards page--------------------------------------------------*/}
//           {/* {showRewards && (
//             <View style={styles.directSales}>
//               <Text style={styles.sectionTitle}>Rewards</Text>
//               <View style={styles.directSalesCard}>
//                 <View style={styles.directSalesContent}>
//                   <Text style={styles.directSalesLabel}>Total Reward Amount</Text>
//                   <Text style={styles.directSalesValue}>
//                     ₹{parseFloat(rewards.totalReferralEarningsAmount).toFixed(2)}
//                   </Text>
//                 </View> */}
//           {/* <Image
//                   source={{ uri: "https://picsum.photos/id/237/200/300" }}
//                   style={{ tintColor: "#298573", height: 40, width: 40 }}
//                   resizeMode="contain"
//                 /> */}
//           {/* <Image source={{ uri: 'reward' }} style={styles.IconR} />

//               </View> */}
//           {/* <View style={styles.directSalesCard}>
//                 <View style={styles.directSalesContent}>
//                   <Text style={styles.directSalesLabel}>Total Referral Points</Text>
//                   <Text style={styles.directSalesValue}>
//                     {parseFloat(rewards.totalReferralEarningsPoints).toFixed(1)}
//                   </Text>
//                 </View>
//                 <Image source={{ uri: 'reward' }} style={styles.IconR} />
//               </View> */}
//           {/* 
//             </View>
//           )} */}

//           {/* .........................Reward container................. */}
//           {showRewards && (
//             <View
//               style={{
//                 justifyContent: 'center',
//                 alignItems: 'center',
//                 marginBottom: 20,
//               }}>
//               <Container bgColor={'#08776E'}>
//                 <TouchableOpacity
//                   style={styles.buttonR}

//                   onPress={() =>
//                     navigation.navigate('profile', {
//                       name: 'Profile',
//                     })}
//                 >


//                   <View
//                     style={{
//                       flexDirection: 'row',
//                       justifyContent: 'space-between',
//                       alignItems: 'center',
//                       paddingHorizontal: 20,
//                     }}>
//                     <Text
//                       style={{ fontWeight: '500', color: 'white', fontSize: 24 }}>
//                       Rewards
//                     </Text>
//                     <SvgUri
//                       uri={
//                         'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/rewardcup.svg'
//                       }
//                       height={60}
//                       width={60}
//                     />
//                   </View>
//                 </TouchableOpacity>
//               </Container>
//             </View>
//           )}
//         </ScrollView>
//         {renderCalendarModal()}
//         {/* </ImageBackground > */}
//       </LinearGradient>

//     </SafeAreaView >
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f5f5f5',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     backgroundColor: '#298573',
//     padding: 20,
//     borderBottomLeftRadius: 15,
//     borderBottomRightRadius: 15,
//   },
//   headerText: {
//     color: 'white',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   scrollView: {
//     // flex: 1,
//     // marginBottom: 100
//   },
//   loaderContainer: {
//     position: 'absolute',
//     left: 0,
//     right: 0,
//     top: 0,
//     bottom: 0,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: 'rgba(255, 255, 255, 0.7)', // semi-transparent white
//   },
//   dateSelector: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 15,
//     backgroundColor: 'transparent',
//   },
//   branchSelector: {
//     flex: 1,
//     marginRight: 10,
//     // backgroundColor: "blue"
//   },
//   dateRange: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     borderWidth: 0.5,
//     borderColor: 'gray',
//     borderRadius: 5,
//     // padding:11,
//     paddingVertical: 11,
//     padding: 5,
//     flex: 1,
//     // gap:5,
//     justifyContent: "space-between"
//     // backgroundColor: "green"
//   },
//   fullWidthDateRange: {
//     flex: 2,
//   },
//   dateRangeText: {
//     color: '#000000',
//     // backgroundColor:"red",
//     // paddingLeft: 10,
//     flex: 1,
//   },


//   // -----------------------add hdfc------------
//   imagebutton: {
//     width: '100%',
//     height: 100,
//     borderRadius: 10,
//     overflow: 'hidden',
//     justifyContent: "center",
//     alignItems: "center",
//     // backgroundColor: "black"
//   },
//   backgroundImage: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     resizeMode: 'contain',
//   },

//   // ======================================card code
//   statsGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     padding: 10,
//     justifyContent: 'space-between',
//   },
//   statCardContent: {
//     padding: 15,
//     // flex: 1,
//   },
//   statHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     // backgroundColor:"red"
//   },
//   cardImage: {
//     height: 42,
//     width: 42,
//   },
//   statText: {
//     marginTop: 5,
//   },
//   statLabel: {
//     color: 'white',
//     fontSize: 16,
//   },
//   statValue: {
//     color: 'white',
//     fontSize: 24,
//     fontWeight: 'bold',
//     // marginTop: 10,
//   },
//   // arrowIcon: {
//   //   width: 20,
//   //   height: 20,
//   //   tintColor: 'white',
//   // },

//   //---------------------------------------hdfc add container
//   button: {
//     padding: 10,
//     // paddingVertical: 20,
//     borderRadius: 10,
//     justifyContent: 'center',
//     marginVertical: 10,
//     height: 'full',
//     width: SCREEN_WIDTH / 1.08,
//   },
//   hdfccard: {
//     height: 60,
//     width: 60,

//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   hdfcIcon: {
//     height: 40,
//     width: 40,

//     resizeMode: 'contain',
//   },
//   textcard: {
//     height: 25,
//     width: '50%',
//     backgroundColor: '#C8C8C8',
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderRadius: 15,
//   },

//   arrowIcon: {
//     width: 20,
//     height: 20,
//     // tintColor: 'white',
//     resizeMode: 'contain',
//   },
//   arrowcard: {
//     height: 20,
//     width: 40,

//     alignItems: 'center',
//     justifyContent: 'center',
//     borderRadius: 15,
//   },
//   //-----------------------------------row------------------

//   largeContainer: {
//     padding: 15,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'transparent',
//     backgroundColor: 'red',
//   },
//   cancellationContent: {
//     flex: 1,
//   },
//   cancellationHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     width: '100%',
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//   },
//   cancellationTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#fff',
//     color: 'black',
//   },
//   cancellationTotal: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#fff',
//     color: 'black',
//     textAlignVertical: 'center',
//   },
//   cancellationRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     paddingHorizontal: 20,
//     paddingVertical: 5,
//     backgroundColor: 'white',
//   },
//   cancellationText: {
//     fontSize: 13,
//     color: '#242A37',
//     fontWeight: 700,
//   },
//   //--------------------------------------REVENUE CODE
//   revenueSection: {
//     padding: 1,
//   },
//   sectionTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     marginBottom: 10,
//     color: '#333',
//     // color:"white"
//   },
//   revenueCards: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     // gap: 10,
//     // backgroundColor: "red",
//   },
//   revenueCardContent: {
//     padding: 10,
//     flexDirection: 'row',
//     alignItems: 'center',
//     // backgroundColor:"red"
//     paddingHorizontal: 20,
//   },
//   revenueInfo: {
//     flex: 1,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   revenueIcon: {
//     width: 24,
//     height: 24,
//     tintColor: 'white',
//     backgroundColor: 'black',
//   },
//   revenueAmount: {
//     color: 'white',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   revenueLabel: {
//     color: 'white',
//     fontSize: 14,
//     // marginTop: 5,
//     paddingHorizontal: 15,
//     paddingBottom: 5
//   },

//   //-----------------------------------------BOTTOM CODE

//   tabContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     paddingHorizontal: 15,
//     // backgroundColor: "red",
//     paddingBottom: 15,
//   },
//   tabText: {
//     fontSize: 16,
//     color: '#666',
//   },
//   activeTabText: {
//     color: 'white',
//   },
//   salesDataRow: {
//     // flexDirection:"column",
//     flexDirection: 'row',
//     padding: 15,
//     alignItems: 'center',
//   },
//   salesDataInfo: {
//     flex: 1,
//     flexDirection: 'column',
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   salesDataIcon: {
//     width: 40,
//     height: 40,
//     // backgroundColor: "red",
//     resizeMode: 'contain',
//   },

//   //-----------------------------------------------------------REWARDS ICON

//   buttonR: {
//     padding: 10,
//     borderRadius: 10,
//     backgroundColor: '#08776E',
//     justifyContent: 'center',
//     marginVertical: 10,
//     height: 'full',
//     width: SCREEN_WIDTH / 1.08,
//     // backgroundColor: "red"
//   },
//   IconR: {
//     height: 50,
//     width: 40,
//     // backgroundColor: "red"
//   },
//   colorIndicator: {
//     width: 10,
//     height: 10,
//     borderRadius: 5,
//     marginRight: 5,
//   },
//   infoGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//     padding: 10,
//   },
//   infoItem: {
//     width: '48%',
//     backgroundColor: 'white',
//     padding: 15,
//     marginBottom: 10,
//     borderRadius: 5,
//     alignItems: 'center',
//   },
//   infoLabel: {
//     textAlign: 'center',
//     marginTop: 5,
//     fontWeight: 600,
//   },
//   infoValue: {
//     fontWeight: 'bold',
//     marginTop: 5,
//     paddingHorizontal: 30,
//   },
//   infoIcon: {
//     width: 40,
//     height: 40,
//     marginBottom: 5,
//   },

//   directSales: {
//     margin: 10,
//     padding: 10,
//     borderRadius: 5,
//     borderWidth: 2,
//     borderColor: '#08776E',
//   },
//   directSalesCard: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     borderRadius: 8,
//     padding: 15,
//     marginBottom: 10,
//     backgroundColor: '#08776E',
//   },
//   directSalesContent: {
//     flex: 1,
//     // backgroundColor:"red"
//   },
//   directSalesLabel: {
//     fontSize: 16,
//     color: '#333',
//     color: 'white',
//   },
//   directSalesValue: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#000',
//     marginTop: 5,
//     // backgroundColor:"blue"
//     color: 'white',
//   },
//   directSalesIcon: {
//     width: 50,
//     height: 50,
//   },
//   servcustIcon: {
//     width: '40%',
//     height: 30,
//     resizeMode: 'contain',
//   },
//   dropdown: {
//     height: 45,
//     borderColor: 'gray',
//     borderWidth: 0.5,
//     borderRadius: 8,
//     paddingHorizontal: 8,
//   },
//   icon: {
//     marginRight: 5,
//   },
//   placeholderStyle: {
//     fontSize: 16,
//   },
//   selectedTextStyle: {
//     fontSize: 16,
//   },
//   iconStyle: {
//     width: 20,
//     height: 20,
//   },
//   inputSearchStyle: {
//     height: 40,
//     fontSize: 16,
//   },
//   searchContainer: {
//     margin: 16,
//     padding: 8,
//     backgroundColor: '#F5F5F5',
//     borderRadius: 8,
//   },
//   searchInput: {
//     height: 40,
//     padding: 8,
//   },
//   modalContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//   },
//   calendarContainer: {
//     backgroundColor: 'white',
//     borderRadius: 10,
//     padding: 20,
//     width: '90%',
//   },
//   closeButton: {
//     marginTop: 10,
//     padding: 10,
//     backgroundColor: '#298573',
//     borderRadius: 5,
//     alignItems: 'center',
//   },
//   closeButtonText: {
//     color: 'white',
//     fontWeight: 'bold',
//   },
//   notificationBadge: {
//     position: 'absolute',
//     right: -6,
//     top: -3,
//     backgroundColor: 'red',
//     borderRadius: 9,
//     width: 18,
//     height: 18,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   notificationCount: {
//     color: 'white',
//     fontSize: 12,
//     fontWeight: 'bold',
//   },
// });

// export default DashAggregates;