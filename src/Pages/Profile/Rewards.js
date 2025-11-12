import React, {useState, useEffect, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {BRANDCOLOR} from '../../Utils/Colors';
import {SvgUri} from 'react-native-svg';
import {SCREEN_HEIGHT, SCREEN_WIDTH} from '../../Utils/Dimensions';
import CustomCalendar from '../../Components/CustomCalender';
import CalendarModal from './CalendarModal';
import AnimatedBox from './AnimatedBox';
import {
  fetchRewardsByDate,
  redeemReward,
} from '../../Redux/slices/ProfileSlice';
import Loading from '../../Components/Loading';
import {ConsecutiveNumbers} from '@shopify/flash-list/dist/recyclerview/helpers/ConsecutiveNumbers';
const PAGE_SIZE = 3; // how many items per page
const Rewards = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [isCalenderVisible, setCalenderVisible] = useState(false);

  const [expandedId, setExpandedId] = useState(null); // for date cards
  const [expandedOrderId, setExpandedOrderId] = useState(null); // for individual orders
  const RS = '\u20B9';

  const [data, setData] = useState([]); // data to render
  const [page, setPage] = useState(1); // current page
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const {
    filterRewardsData,
    filterRewardsLoaded,
    filterRewardsError,
    rewardsData,
    Linking,
  } = useSelector(state => state.Profile);
  // Convert the main object to array for FlatList
  const sampleData = Object.entries(filterRewardsData);

  // Simulate fetching paginated data (API call)
  const fetchData = async () => {
    if (loading || !hasMore) return;

    setLoading(true);

    // simulate API delay
    setTimeout(() => {
      const start = (page - 1) * PAGE_SIZE;
      const end = start + PAGE_SIZE;
      const newData = sampleData.slice(start, end);

      setData(prev => [...prev, ...newData]);
      setHasMore(end < sampleData.length); // check if more data exists
      setLoading(false);
    });
  };

  // initial load + load on page change
  useEffect(() => {
    fetchData();
  }, [page]);

  const renderItem = ({item, index}) => {
    const [plinkKey, plinkData] = item;

    const isExpanded = expandedId === plinkKey;
    const cardBorderColor =
      plinkData.considerForRedeem === 'LINKGENERATED' ? 'green' : 'orange';

    // Helper function to parse custom date format
    const parseCustomDate = dateStr => {
      if (!dateStr) return new Date(0);

      try {
        const [datePart, timePart, ampm] = dateStr.split(' ');
        const [year, month, day] = datePart.split('-');
        const [hours, minutes, seconds] = timePart.split(':');

        let hour24 = parseInt(hours);
        if (ampm === 'PM' && hour24 !== 12) hour24 += 12;
        if (ampm === 'AM' && hour24 === 12) hour24 = 0;

        return new Date(year, month - 1, day, hour24, minutes, seconds);
      } catch (error) {
        console.warn('Date parsing error:', dateStr);
        return new Date(0);
      }
    };

    // Sort orders by date in descending order (latest first)
    const sortedOrders = Object.entries(plinkData.orders).sort(
      ([, a], [, b]) => {
        const dateA = parseCustomDate(a.ordCreatedAt);
        const dateB = parseCustomDate(b.ordCreatedAt);
        return dateB.getTime() - dateA.getTime();
      },
    );
    console.log('sortedOrders in the render items function', sortedOrders);
    return (
      <View style={{alignItems: 'center'}}>
        <AnimatedBox
          visible={true}
          animation="slide"
          slideFrom="bottom"
          index={index}
          duration={600}
          delay={index * 100}
          key={plinkKey}
          style={[styles.card, {borderColor: cardBorderColor}]}>
          {/* Top Row (Date & Amount) */}
          <View style={styles.row}>
            <Text allowFontScaling={false} style={styles.date}>
              {plinkData?.createdAt?.split(' ')[0]}
            </Text>
            <Text allowFontScaling={false} style={styles.amount}>
              {RS}
              {plinkData.totalPlinkAmount}
            </Text>
          </View>
          {/* Progress Info */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <Text allowFontScaling={false} style={styles.progressText}>
              Redemption Progress{' '}
            </Text>
            <Text
              allowFontScaling={false}
              style={{color: '#666', fontSize: 12}}>
              {plinkData.totalPlinkAmount > 200
                ? `${plinkData.totalPlinkAmount}/${plinkData.totalPlinkAmount}`
                : `${plinkData.totalPlinkAmount}/200`}
            </Text>
          </View>
          <View style={styles.progressBarBackground}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${
                    plinkData.totalPlinkAmount > 200
                      ? 100
                      : (plinkData.totalPlinkAmount / 200) * 100
                  }%`,
                  backgroundColor: cardBorderColor,
                },
              ]}
            />
          </View>
          {/* Button */}

          {plinkData.considerForRedeem === 'NO' && (
            <TouchableOpacity
              style={[styles.redeemButton, {backgroundColor: 'grey'}]}
              activeOpacity={1}>
              <Text allowFontScaling={false} style={styles.redeemText}>
                Redeem {RS}
                {plinkData.totalPlinkAmount}
              </Text>
            </TouchableOpacity>
          )}
          {plinkData.considerForRedeem === 'YES' && (
            <View style={styles.redeemButton}>
              <Text
                allowFontScaling={false}
                style={[styles.redeemText, {color: 'green'}]}>
                You have redeemed successfully
              </Text>
            </View>
          )}
          {plinkData.considerForRedeem === 'LINKGENERATED' && (
            <TouchableOpacity
              style={[styles.redeemButton, {backgroundColor: 'green'}]}
              onPress={() => {
                dispatch(redeemReward(plinkData.plinkId));
              }}>
              <Text allowFontScaling={false} style={styles.redeemText}>
                Redeem {RS}
                {plinkData.totalPlinkAmount}
              </Text>
            </TouchableOpacity>
          )}
          {/* Expand Button */}
          <TouchableOpacity
            onPress={() => {
              setExpandedOrderId(null);
              setExpandedId(isExpanded ? null : plinkKey);
            }}>
            <Text allowFontScaling={false} style={styles.expandText}>
              {isExpanded ? 'Hide Details ▲' : 'See Full Details ▼'}
            </Text>
          </TouchableOpacity>
          {/* Expanded Details */}
          {isExpanded && (
            <View style={styles.detailsBox}>
              {sortedOrders.map(([orderKey, orderData], orderIndex) =>
                renderOrder(orderKey, orderData, orderIndex, plinkKey),
              )}
            </View>
          )}
        </AnimatedBox>
      </View>
    );
  };

  const renderOrder = (orderKey, orderData, i, plinkKey) => {
    const isExpanded = expandedOrderId === orderKey;

    // Check if order is cancelled based on actions

    const cancelAction = orderData?.actions?.find(
      a => a?.action?.toLowerCase().includes('cancel') || !a?.action?.trim(),
    );

    const cancelStatus = orderData?.orderStatus
      ?.toLowerCase()
      .includes('cancel')
      ? orderData.orderStatus
      : cancelAction
      ? cancelAction.action?.trim() || 'Cancelled'
      : null;

    const isCancelled = !!cancelStatus;
    const delivarypending =
      orderData?.orderStatus?.toUpperCase() === 'DELIVERYUNDERREVIEW'
        ? true
        : false;

    // Helper function to parse custom date format
    const parseCustomDate = dateStr => {
      if (!dateStr) return new Date(0);

      try {
        const [datePart, timePart, ampm] = dateStr.split(' ');
        const [year, month, day] = datePart.split('-');
        const [hours, minutes, seconds] = timePart.split(':');

        let hour24 = parseInt(hours);
        if (ampm === 'PM' && hour24 !== 12) hour24 += 12;
        if (ampm === 'AM' && hour24 === 12) hour24 = 0;

        return new Date(year, month - 1, day, hour24, minutes, seconds);
      } catch (error) {
        console.warn('Date parsing error:', dateStr);
        return new Date(0);
      }
    };

    console.log(
      'orderData.actions status in orders function for status',
      orderData.orderStatus,
      orderKey,
    );

    const sortedActions = orderData.actions
      ? [...orderData.actions].sort((a, b) => {
          const dateA = parseCustomDate(a.actionAt);
          const dateB = parseCustomDate(b.actionAt);
          return dateB.getTime() - dateA.getTime();
        })
      : [];
    console.log('sortedActions', sortedActions);
    return (
      <AnimatedBox
        visible={true}
        animation="slide"
        slideFrom="fade"
        index={i}
        key={orderKey}
        duration={600}
        delay={i * 100}
        style={[
          styles.orderBox,
          {borderLeftColor: isCancelled ? 'red' : 'green'},
        ]}>
        <TouchableOpacity
          onPress={() => setExpandedOrderId(isExpanded ? null : orderKey)}>
          <View style={styles.orderRow}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <View style={{marginRight: 10}}>
                <SvgUri
                  uri={`https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/${
                    isCancelled ? 'cancel' : 'tick mark'
                  }.svg`}
                />
              </View>
              <View>
                <Text allowFontScaling={false} style={styles.orderId}>
                  #{orderKey}
                </Text>
                {(isCancelled || delivarypending) && (
                  <Text
                    allowFontScaling={false}
                    style={{
                      color: isCancelled ? '#d86767ff' : '#f3c776ff',
                      fontSize: 12,
                      fontWeight: '400',
                      fontStyle: 'italic',
                    }}>
                    {orderData.orderStatus}
                  </Text>
                )}
                <Text allowFontScaling={false} style={styles.orderDate}>
                  {orderData.ordCreatedAt?.split(' ')[0]}
                </Text>
              </View>
            </View>

            <View
              style={{
                alignItems: 'center',
                flexDirection: 'row',
              }}>
              <Text
                allowFontScaling={false}
                style={[
                  styles.orderAmount,
                  // {color: isCancelled ? 'red' : 'green'},
                  {
                    color: isCancelled
                      ? '#FF0000'
                      : delivarypending
                      ? '#f3c776ff'
                      : '#008000',
                  },
                ]}>
                {isCancelled ? 'Null' : `${RS}${orderData.totalAmount}`}
              </Text>
              <SvgUri
                uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/small%20down%20arrow.svg"
                style={{marginTop: 4}}
              />
            </View>
          </View>
        </TouchableOpacity>

        {/* Show breakdown when expanded */}

        {isExpanded && sortedActions.length > 0 && (
          <AnimatedBox
            visible={true}
            animation="flip"
            style={styles.receivedBox}>
            <Text allowFontScaling={false} style={styles.breakdownTitle}>
              REWARDS BREAKDOWN
            </Text>
            {sortedActions.map((action, actionIndex) => (
              <View
                key={`${plinkKey}-${orderKey}-${actionIndex}`}
                style={styles.breakdownRow}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <View
                    style={[
                      styles.statusDot,
                      {
                        backgroundColor: isCancelled ? 'red' : 'green',
                      },
                    ]}
                  />
                  <View>
                    <Text allowFontScaling={false} style={styles.receivedText}>
                      {action.action?.trim() ? action.action : 'Cancelled'}
                    </Text>

                    <Text allowFontScaling={false} style={styles.actionDate}>
                      {action.actionAt}
                    </Text>
                  </View>
                </View>

                <Text
                  allowFontScaling={false}
                  style={[
                    styles.receivedAmount,
                    {color: isCancelled ? 'red' : 'green'},
                  ]}>
                  {isCancelled ? `${RS}0` : `${RS}${action.actionAmount}`}
                </Text>
              </View>
            ))}
          </AnimatedBox>
        )}
      </AnimatedBox>
    );
  };

  const today = new Date();
  const formatDate = date => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const getDefaultRange = () => {
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    return {
      startDate: formatDate(startDate),
      endDate: formatDate(today),
    };
  };

  const [selectedDates, setSelectedDates] = useState(getDefaultRange());
  const [tempRange, setTempRange] = useState(getDefaultRange());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Always use tempRange for API call
    dispatch(
      fetchRewardsByDate({
        startDate: tempRange.startDate,
        endDate: tempRange.endDate,
      }),
    );
    setRefreshing(false);
  }, [refreshing]);

  // Reset everything on refresh
  const onRefresh = useCallback(() => {
    const defaultRange = getDefaultRange();
    setSelectedDates(defaultRange);
    setTempRange(defaultRange);
    setPage(1);
    setRefreshing(true);
  }, [dispatch]);

  // Reset dates when screen mounts (first load)
  useEffect(() => {
    const defaultRange = getDefaultRange();
    setSelectedDates(defaultRange);
    setTempRange(defaultRange);
    setPage(1);
    setRefreshing(true);
  }, []);

  const closeCalendar = () => {
    setCalenderVisible(false);
  };

  const tempRangeRef = useRef(tempRange);
  tempRangeRef.current = tempRange;

  const handleSubmit = useCallback(async () => {
    setCalenderVisible(false);
    const currentTempRange = tempRangeRef.current;

    // ✅ If endDate is missing, set it equal to startDate
    const finalRange = {
      startDate: currentTempRange.startDate,
      endDate: currentTempRange.endDate || currentTempRange.startDate,
    };

    setSelectedDates(finalRange);

    console.log('currentTempRange', currentTempRange);
    console.log('finalRange (submitted)', finalRange);

    try {
      await dispatch(
        fetchRewardsByDate({
          startDate: finalRange.startDate,
          endDate: finalRange.endDate,
        }),
      );
    } catch (error) {
      console.log('Error fetching rewards:', error);
    }

    setCalenderVisible(false);
  }, [dispatch]);

  const getEmptyComponent = () => {
    if (loading) return null;

    if (filterRewardsError) {
      return (
        <View style={styles.emptyContainer}>
          <Text allowFontScaling={false} style={{color: 'red'}}>
            ⚠ {filterRewardsError}
          </Text>
        </View>
      );
    }

    if (sampleData.length === 0 && !filterRewardsLoaded) {
      return (
        <View style={styles.emptyContainer}>
          <Text allowFontScaling={false} style={{color: 'gray'}}>
            No rewards available
          </Text>
        </View>
      );
    }

    return null;
  };

  const formatRewardsDate = dateStr => {
    if (!dateStr || typeof dateStr !== 'string' || dateStr.length < 4) {
      return 'No updates';
    }
    try {
      // Split input "2025-08-29 06:18:15 PM"
      const [datePart, timePart, ampm] = dateStr.split(' ');
      const [year, month, day] = datePart.split('-');
      const [hours, minutes] = timePart.split(':');

      let hour24 = parseInt(hours);
      if (ampm === 'PM' && hour24 !== 12) hour24 += 12;
      if (ampm === 'AM' && hour24 === 12) hour24 = 0;

      const parsedDate = new Date(year, month - 1, day, hour24, minutes);

      // Compare with today/yesterday
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);

      const inputDay = new Date(
        parsedDate.getFullYear(),
        parsedDate.getMonth(),
        parsedDate.getDate(),
      );

      let dateLabel;
      if (inputDay.getTime() === today.getTime()) {
        dateLabel = 'Today';
      } else if (inputDay.getTime() === yesterday.getTime()) {
        dateLabel = 'Yesterday';
      } else {
        dateLabel = `${year}-${month}-${day}`;
      }

      // Format time → hh:mm AM/PM
      const options = {hour: 'numeric', minute: '2-digit', hour12: true};
      const timeStr = parsedDate.toLocaleTimeString([], options);

      return `${dateLabel}, ${timeStr}`;
    } catch (error) {
      console.warn('Date formatting error:', dateStr, error);
      return dateStr;
    }
  };

  return (
    <>
      {(Linking || filterRewardsLoaded) && <Loading />}
      {/* Headers */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/chevron-left.svg'
            }
          />
        </TouchableOpacity>
        <Text allowFontScaling={false} style={styles.headerText}>
          Rewards
        </Text>
      </View>
      <View style={{alignItems: 'center'}}>
        <View style={styles.rewardsContainer}>
          <View
            style={{
              paddingVertical: 8,
            }}>
            {/* Image */}
            <View style={styles.image}>
              <View style={styles.contentRow}>
                {/* Right Side - Text */}
                <View style={styles.textContainer1}>
                  <Text allowFontScaling={false} style={styles.rewardsTitle}>
                    Total Rewards Amount
                  </Text>
                  <Text allowFontScaling={false} style={styles.rewardsAmount}>
                    {RS}
                    {rewardsData.rewardJson.totalRewards}
                  </Text>

                  <Text allowFontScaling={false} style={styles.lastUpdated}>
                    Last updated :{' '}
                    {formatRewardsDate(rewardsData.rewardJson.latestCreatedAt)}
                  </Text>
                </View>
                {/* Left Side - SVG */}
                <View style={styles.svgContainer}>
                  <SvgUri
                    uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/Driver+App/rewards_image.svg"
                    width="100%"
                    height="100%"
                    preserveAspectRatio="xMidYMid meet"
                  />
                </View>
              </View>
            </View>

            {/* Details */}
            <View style={styles.row2}>
              <View style={styles.block}>
                <Text
                  allowFontScaling={false}
                  style={{fontSize: 20, color: 'green'}}>
                  {RS}
                  {rewardsData.rewardJson.claimedRewards}
                </Text>
                <Text allowFontScaling={false} style={styles.blockText}>
                  Claimed Rewards
                </Text>
              </View>
              <View style={styles.block}>
                <Text
                  allowFontScaling={false}
                  style={{fontSize: 20, color: 'green'}}>
                  {' '}
                  {RS}
                  {rewardsData.rewardJson.unClaimedRewards}
                </Text>
                <Text allowFontScaling={false} style={styles.blockText}>
                  Unclaimed Rewards
                </Text>
              </View>
            </View>

            <View style={styles.row1}>
              <View style={styles.block1}>
                <Text
                  allowFontScaling={false}
                  style={{fontSize: 20, color: 'black'}}>
                  {rewardsData.monthlyRewardJson.claimedCount}
                </Text>
                <Text allowFontScaling={false} style={styles.blockText}>
                  Claimed
                </Text>
              </View>
              <View style={styles.block1}>
                <Text
                  allowFontScaling={false}
                  style={{fontSize: 20, color: 'black'}}>
                  {rewardsData.monthlyRewardJson.pendingCount}
                </Text>
                <Text allowFontScaling={false} style={styles.blockText}>
                  Ready to
                </Text>
              </View>
              <View style={styles.block1}>
                <Text
                  allowFontScaling={false}
                  style={{fontSize: 20, color: 'black'}}>
                  {RS}
                  {rewardsData.weeklyReward}
                </Text>
                <Text allowFontScaling={false} style={styles.blockText}>
                  This Week
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
      <View style={styles.filterCard}>
        <Text
          allowFontScaling={false}
          style={{fontSize: 20, fontWeight: 'bold', color: '#000'}}>
          Recent Orders
        </Text>
        <TouchableOpacity onPress={() => setCalenderVisible(true)}>
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/calender.svg'
            }
          />
        </TouchableOpacity>
      </View>

      <FlatList
        data={sampleData}
        keyExtractor={item => item[0]}
        renderItem={renderItem}
        contentContainerStyle={{padding: 10}}
        onEndReached={() => {
          if (!loading && hasMore) {
            setPage(prev => prev + 1);
          }
        }}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.3}
        ListFooterComponent={
          loading ? (
            <ActivityIndicator
              size="large"
              color="green"
              style={{margin: 10}}
            />
          ) : null
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={getEmptyComponent()}
      />

      <CalendarModal
        isVisible={isCalenderVisible}
        onBackdropPress={closeCalendar}>
        <CustomCalendar
          onDateSelect={range => setTempRange(range)}
          initialRange={tempRange}
        />

        <TouchableOpacity
          style={{
            marginTop: 10,
            backgroundColor: '#128C7E',
            padding: 10,
            borderRadius: 6,
          }}
          onPress={handleSubmit}>
          <Text
            allowFontScaling={false}
            style={{color: 'white', textAlign: 'center'}}>
            Confirm
          </Text>
        </TouchableOpacity>
      </CalendarModal>
    </>
  );
};

export default Rewards;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: BRANDCOLOR,
  },
  backButton: {
    paddingVertical: 10,
  },
  headerText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: SCREEN_WIDTH * 0.3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', // ensures children are centered horizontally
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: BRANDCOLOR,
    position: 'relative', // needed for absolute positioning
  },
  backButton: {
    position: 'absolute', // keep button pinned to the left
    left: 12,
    paddingVertical: 10,
  },
  backB: {
    position: 'absolute', // keep button pinned to the left
    right: 12,
    paddingVertical: 10,
  },
  headerText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },

  rewardsContainer: {
    alignItems: 'center',
    marginTop: 10,
    borderColor: '#f0f0f0',
    borderWidth: 2,
    borderRadius: 20,
    width: SCREEN_WIDTH * 0.9,
  },
  image: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: BRANDCOLOR,
    height: SCREEN_HEIGHT / 4.5,
    width: SCREEN_WIDTH * 0.85,
    marginBottom: 10,
    borderRadius: 20,
    overflow: 'hidden', // Ensures SVG doesn't overflow
    paddingVertical: 10,
  },
  contentRow: {
    flexDirection: 'row',
    width: '100%',
    height: '100%',
  },

  svgContainer: {
    flex: 1,
    width: '55%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    position: 'relative',
  },

  textContainer1: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: 10,
  },

  rewardsTitle: {
    fontSize: 14,
    color: 'white',
    fontWeight: '400',
  },

  rewardsAmount: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    marginVertical: 4,
  },

  lastUpdated: {
    fontSize: 12,
    color: 'white',
  },
  row2: {
    flexDirection: 'row',
    borderRadius: 10,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    padding: 15,
    backgroundColor: '#dadfe4ff',
    marginBottom: 10,
  },
  block: {
    alignItems: 'center',
  },
  row1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  block1: {
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#dadfe4ff',
  },
  blockText: {
    color: '#7F8C8D',
    fontWeight: 500,
  },

  // code for the flatlist
  filterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    paddingTop: 10,
  },
  card: {
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 15,
    padding: 12,
    backgroundColor: 'white',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    width: SCREEN_WIDTH * 0.9,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  date: {
    fontSize: 14,
    color: 'black',
  },
  amount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'green',
  },
  progressText: {
    fontSize: 12,
    color: '#555',
    marginVertical: 5,
    justifyContent: 'space-between',
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: '#eee',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    height: 6,
    borderRadius: 5,
  },
  redeemButton: {
    backgroundColor: 'green',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 5,
  },
  redeemText: {
    color: 'white',
    fontWeight: 'bold',
  },
  expandText: {
    fontSize: 12,
    textAlign: 'center',
    color: 'gray',
    marginTop: 5,
  },
  detailsBox: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  orderBox: {
    backgroundColor: '#fff',
    marginBottom: 8,
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    // Set default colors individually
    borderTopColor: '#ddd',
    borderRightColor: '#ddd',
    borderBottomColor: '#ddd',
    overflow: 'hidden',
    // paddingVertical: 10,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  orderId: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 1,
  },
  orderDate: {
    fontSize: 10,
    color: '#555',
    // marginTop: 1,
  },
  orderAmount: {
    fontSize: 13,
  },
  receivedBox: {
    marginTop: 5,
    paddingLeft: 10,
  },

  actionDate: {
    fontSize: 9,
    color: '#666',
    marginTop: 2,
  },
  receivedBox: {
    marginTop: 8,
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  breakdownTitle: {
    fontWeight: 'bold',
    marginBottom: 6,
    fontSize: 14,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },

  receivedText: {
    fontSize: 13,
    color: '#333',
  },
  receivedAmount: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',

    paddingVertical: SCREEN_HEIGHT * 0.2,
  },
});
