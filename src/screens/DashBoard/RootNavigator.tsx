import React, { useRef, useState } from 'react';
import { Button, Text, View } from 'react-native';

import AppText from '../../components/AppText';
import { Colors } from '../../theme/colors';
import { AppCard } from '../../components/AppCard';
import { spacing } from '../../theme/responsive';
import AppButton from '../../components/AppButton';
import CalendarModal from '../../components/CalendarModal';
import AppBottomSheet, { AppBottomSheetRef } from '../../components/AppBottomSheet';
import { DateRange } from '../../components/types';
import DashboardScreen from '../../screens/DashBoard/Dashboard';

const RootNavigator = () => {
  const [show, setShow] = useState(false);
  const [calendarType, setCalendarType] = useState<'single' | 'range'>('single');

  const [singleDate, setSingleDate] = useState<string | undefined>();
  const [rangeDate, setRangeDate] = useState<DateRange | undefined>();

  const bottomSheetRef = useRef<AppBottomSheetRef>(null);

  return (
    <View style={{ flex: 1, paddingTop: spacing.xl, backgroundColor: Colors.primary[50] }}>
      {/* -------- Selected Values Cards -------- */}
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: spacing.md,
          gap: spacing.md,
        }}
      >
        {/* Single Date Card */}
        <AppCard
          variant="filled"
          style={{
            flex: 1,
            backgroundColor: Colors.primary[500],
            marginTop: spacing.lg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppText variant="body3_semiBold" style={{ color: '#fff' }}>
            {singleDate ?? 'No single date selected'}
          </AppText>
        </AppCard>

        {/* Range Date Card */}
        <AppCard
          variant="outlined"
          style={{
            flex: 2,
            marginTop: spacing.lg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppText
            variant="body3_semiBold"
            style={{ color: Colors.Success[500], textAlign: 'center' }}
          >
            {rangeDate?.startDate && rangeDate?.endDate
              ? `${rangeDate.startDate} → ${rangeDate.endDate}`
              : 'No range selected'}
          </AppText>
        </AppCard>
      </View>

      {/* -------- Action Buttons -------- */}
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: spacing.md,
          gap: spacing.md,
        }}
      >
        {/* Single Button */}
        <AppButton
          variant="ghost"
          style={{ marginTop: spacing.lg, flex: 2 }}
          onPress={() => {
            setCalendarType('single');
            setShow(true);
          }}
        >
          <AppText variant="body2_bold" style={{ color: Colors.Success[900] }}>
            Single Date
          </AppText>
        </AppButton>

        {/* Range Button */}
        <AppButton
          variant="filled"
          style={{ marginTop: spacing.lg, flex: 2 }}
          onPress={() => {
            setCalendarType('range');
            setShow(true);
          }}
        >
          <AppText variant="body2_bold" style={{ color: Colors.secondary[50] }}>
            Date Range
          </AppText>
        </AppButton>
      </View>

      {/* -------- Calendar Modal -------- */}
      <CalendarModal
        visible={show}
        type={calendarType}
        selectedDate={singleDate}
        selectedRange={rangeDate}
        onSelect={(date) => {
          setSingleDate(date);
        }}
        onApply={(range) => {
          setRangeDate(range);
        }}
        onClose={() => setShow(false)}
      />

      {/* -------- Bottom Sheet (unchanged) -------- */}
      <View style={{ flex: 1 }}>
        <Button title="Open Bottom Sheet" onPress={() => bottomSheetRef.current?.present()} />

        <AppBottomSheet
          ref={bottomSheetRef}
          snapPoints={['20%', '40%', '60%']}
          onClose={() => console.log('Closed')}
        >
          <View style={{ backgroundColor: 'red' }}>
            <Text style={{ padding: 20 }}>Hello from reusable Bottom Sheet 🚀</Text>
          </View>
        </AppBottomSheet>
      </View>
      {/* <DashboardScreen /> */}
    </View>
  );
};

export default RootNavigator;
