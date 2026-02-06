import { Button, Text, View } from 'react-native';
import AppText from '../components/AppText';
import { Colors } from '../theme/colors';
import { AppCard } from '../components/AppCard';
import { spacing } from '../theme/responsive';
import AppButton from '../components/AppButton';
import CalendarModal from '../components/CalendarModal';
import React, { useRef } from 'react';
import AppBottomSheet, {
  AppBottomSheetRef,
} from '../components/AppBottomSheet';

const RootNavigator = () => {
  const [show, setShow] = React.useState(false);
  const bottomSheetRef = useRef<AppBottomSheetRef>(null);
  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: spacing.md,
          gap: spacing.md,
        }}
      >
        <AppCard
          variant="filled"
          style={{
            flex: 2,
            backgroundColor: Colors.primary[500],
            marginTop: spacing.lg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppText
            variant="body3_semiBold"
            style={{ textAlign: 'center', color: '#fff' }}
          >
            Root Navigator
          </AppText>
        </AppCard>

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
            style={{ textAlign: 'center', color: Colors.Success[500] }}
          >
            Root Navigator
          </AppText>
        </AppCard>
      </View>
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: spacing.md,
          gap: spacing.md,
        }}
      >
        <AppButton
          variant="ghost"
          style={{ marginTop: spacing.lg, flex: 2 }}
          onPress={() => setShow(true)}
        >
          <AppText variant="body2_bold" style={{ color: Colors.Success[900] }}>
            Click
          </AppText>
          <AppText variant="body2_bold" style={{ color: Colors.Success[900] }}>
            Click Me
          </AppText>
        </AppButton>
        <AppButton variant="filled" style={{ marginTop: spacing.lg, flex: 2 }}>
          <AppText variant="body2_bold" style={{ color: Colors.secondary[50] }}>
            Click Me
          </AppText>
        </AppButton>
      </View>

      {/* <CalendarModal
        visible={show}
        type="range"
        // selectedRange={{ startDate: '2026-02-01', endDate: '2026-02-05' }}
        onApply={range => console.log(range)}
        onClose={() => setShow(false)}
      /> */}

      <CalendarModal
        visible={show}
        type="single"
        selectedDate="2026-02-06"
        onSelect={date => console.log(date)}
        onClose={() => setShow(false)}
      />

      <View style={{ flex: 1 }}>
        <Button
          title="Open Bottom Sheet"
          onPress={() => bottomSheetRef.current?.present()}
        />

        <AppBottomSheet
          ref={bottomSheetRef}
          snapPoints={['20%','40%']}
          onClose={() => console.log('Closed')}
        >
          <View style={{backgroundColor:"red",}}>
            <Text style={{ padding: 20 }}>
              Hello from reusable Bottom Sheet 🚀
            </Text>
          </View>
          {/* <Text style={{ padding: 20 }}>
            Hello from reusable Bottom Sheet 🚀
          </Text> */}
        </AppBottomSheet>
      </View>
    </>
  );
};

export default RootNavigator;
