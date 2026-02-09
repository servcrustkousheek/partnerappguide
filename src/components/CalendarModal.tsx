import React, { useMemo, useState } from 'react';
import { Modal, View, Pressable, StyleSheet } from 'react-native';
import { Calendar } from 'react-native-calendars';

import { Colors } from '../theme/colors';
import { spacing, rf } from '../theme/responsive';
import { CalendarModalProps, DateRange } from './types';

/* -----------------------------
   Helper: get dates between
----------------------------- */
const getDatesBetween = (start: string, end: string) => {
  const dates: string[] = [];
  let current = new Date(start);
  const last = new Date(end);

  while (current < last) {
    current.setDate(current.getDate() + 1);
    dates.push(current.toISOString().split('T')[0]);
  }

  return dates;
};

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
  const [single, setSingle] = useState<string | undefined>(selectedDate);

  const [currentMonth] = useState(
    selectedDate || selectedRange?.startDate || new Date().toISOString().split('T')[0],
  );

  /* -----------------------------
     Marked Dates
  ----------------------------- */
  const markedDates = useMemo(() => {
    /* ---- SINGLE ---- */
    if (type === 'single' && single) {
      return {
        [single]: {
          startingDay: true,
          endingDay: true,
          color: Colors.primary[500],
          textColor: '#fff',
        },
      };
    }

    /* ---- RANGE ---- */
    if (type === 'range' && range.startDate) {
      const marks: any = {
        [range.startDate]: {
          startingDay: true,
          color: Colors.primary[500],
          textColor: '#fff',
        },
      };

      if (range.endDate) {
        const betweenDates = getDatesBetween(range.startDate, range.endDate);

        betweenDates.forEach((date) => {
          marks[date] = {
            color: Colors.primary[100],
            textColor: '#000',
          };
        });

        marks[range.endDate] = {
          endingDay: true,
          color: Colors.primary[500],
          textColor: '#fff',
        };
      }

      return marks;
    }

    return {};
  }, [type, single, range]);

  /* -----------------------------
     Date Press
  ----------------------------- */
  const onDayPress = (day: { dateString: string }) => {
    /* ---- SINGLE ---- */
    if (type === 'single') {
      setSingle(day.dateString);

      setTimeout(() => {
        onSelect?.(day.dateString);
        onClose();
      }, 500);

      return;
    }

    /* ---- RANGE ---- */
    setRange((prev) => {
      // First tap OR restart
      if (!prev.startDate || prev.endDate) {
        return { startDate: day.dateString };
      }

      let start = prev.startDate;
      let end = day.dateString;

      // 🔑 Reverse if user selects end < start
      if (new Date(end) < new Date(start)) {
        [start, end] = [end, start];
      }

      const newRange: DateRange = { startDate: start, endDate: end };

      setTimeout(() => {
        onApply?.(newRange);
        onClose();
      }, 500);

      return newRange;
    });
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.centered}>
        <View style={styles.card}>
          <Calendar
            current={currentMonth}
            onDayPress={onDayPress}
            markedDates={markedDates}
            markingType="period"
            minDate={disableTill}
            maxDate={disableAfter}
            hideExtraDays
            firstDay={1}
            theme={{
              todayTextColor: Colors.primary[500],
              arrowColor: Colors.primary[500],
              monthTextColor: '#000',
              textMonthFontWeight: '600',
              textMonthFontSize: rf(18),
              textDayHeaderFontWeight: '500',
              textDayHeaderFontSize: rf(12),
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
});
