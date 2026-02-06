import React, { useMemo, useState } from 'react';
import { Modal, View, Pressable, StyleSheet } from 'react-native';
import { Calendar } from 'react-native-calendars';

import { Colors } from '../theme/colors';
import { spacing, rf } from '../theme/responsive';
import AppText from '../components/AppText';
import { CalendarModalProps, DateRange } from './types';

const CalendarModal = ({
  visible,
  type,
  selectedDate,
  selectedRange,
  disableTill,
  disableAfter,
  onSelect,
  onApply,
  onClose,
}: CalendarModalProps) => {
  const [range, setRange] = useState<DateRange>(selectedRange ?? {});
  const [currentMonth, setCurrentMonth] = useState(
    selectedDate ||
      selectedRange?.startDate ||
      new Date().toISOString().split('T')[0],
  );

  /* -----------------------------
     Marked Dates
  ----------------------------- */
  const markedDates = useMemo(() => {
    if (type === 'single' && selectedDate) {
      return {
        [selectedDate]: {
          selected: true,
          selectedColor: Colors.primary[500],
        },
      };
    }

    if (type === 'range' && range.startDate) {
      const marks: any = {
        [range.startDate]: {
          startingDay: true,
          color: Colors.primary[500],
          textColor: '#fff',
        },
      };

      if (range.endDate) {
        marks[range.endDate] = {
          endingDay: true,
          color: Colors.primary[500],
          textColor: '#fff',
        };
      }

      return marks;
    }

    return {};
  }, [type, selectedDate, range]);

  /* -----------------------------
     Date Press Handler
  ----------------------------- */
  const onDayPress = (day: { dateString: string }) => {
    if (type === 'single') {
      onSelect?.(day.dateString);
      onClose();
      return;
    }

    setRange((prev: DateRange) => {
      // First tap OR restarting range
      if (!prev.startDate || prev.endDate) {
        return { startDate: day.dateString };
      }

      const newRange: DateRange = {
        startDate: prev.startDate,
        endDate: day.dateString,
      };

      onApply?.(newRange);
      onClose();

      return newRange;
    });
  };

  /* -----------------------------
     Header
  ----------------------------- */
  const renderHeader = (date: Date) => {
    const monthYear = date.toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });

    return (
      <View style={styles.header}>
        {/* Left: Month + Year */}
        <AppText variant="h4_bold">{monthYear}</AppText>

        {/* Right: Arrows */}
        <View style={styles.actions}>
          <Pressable style={styles.arrowBtn}>
            {/* <LeftArrow width={18} height={18} /> */}
          </Pressable>
          <Pressable style={styles.arrowBtn}>
            {/* <RightArrow width={18} height={18} /> */}
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      {/* Background */}
      <Pressable style={styles.backdrop} onPress={onClose} />

      {/* Card */}
      <View style={styles.centered}>
        <View style={styles.card}>
          <Calendar
            current={currentMonth}
            onDayPress={onDayPress}
            markedDates={markedDates}
            markingType={type === 'range' ? 'period' : undefined}
            minDate={disableTill}
            maxDate={disableAfter}
            renderHeader={renderHeader}
            hideExtraDays
            hideArrows
            theme={{
              todayTextColor: Colors.primary[500],
              arrowColor: Colors.primary[500],
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

export default CalendarModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  centered: {
    position: 'absolute',
    top: '25%',
    left: spacing.md,
    right: spacing.md,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: rf(16),
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // 🔑 THIS does the spacing
    marginBottom: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  arrowBtn: {
    width: rf(32),
    height: rf(32),
    borderRadius: rf(16),
    backgroundColor: Colors.Success[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
