// src/components/CategoryCard.tsx
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { AppCard } from '../../../components/AppCard';
import { Colors } from '../../../theme/colors';
import { spacing, rf } from '../../../theme/responsive';
import { VehicleCategoryStats } from '../../../redux/slices/vehicleSlice/type';
import AppText from '../../../components/AppText';



interface CategoryCardProps {
  category: VehicleCategoryStats;
  onPress: () => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category, onPress }) => {
  const getCategoryIcon = () => {
    switch (category.category) {
      case 'tractor':
        return '🚜';
      case '6_wheel':
        return '🚚';
      case '10_wheel':
        return '🚛';
      case 'pickup':
        return '🚙';
      case 'bike':
        return '🏍️';
      default:
        return '🚗';
    }
  };

  const isPositiveChange = category.weeklyChange >= 0;

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
      <AppCard variant="filled" style={styles.card}>
        {/* Header: Icon & Name */}
        <View style={styles.header}>
          <View style={styles.iconWrapper}>
            <View style={[styles.iconContainer, { backgroundColor: Colors.primary[500] }]}>
              <AppText variant="h4_bold" style={{ color: '#fff' }}>
                {getCategoryIcon()}
              </AppText>
            </View>
            <View style={styles.badge}>
              <AppText variant="caption_semiBold" style={{ color: '#fff' }}>
                {category.totalVehicles}
              </AppText>
            </View>
          </View>

          <View style={styles.titleSection}>
            <AppText variant="body1_bold" style={{ color: Colors.primaryText[500] }}>
              {category.name}
            </AppText>
          </View>
        </View>

        {/* Utilization Rate */}
        <View style={styles.utilizationSection}>
          <AppText variant="body3_regular" style={{ color: Colors.secondaryText[500] }}>
            Utilization Rate
          </AppText>
          <AppText variant="body2_bold" style={{ color: Colors.primaryText[500] }}>
            {category.utilizationRate}%
          </AppText>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${category.utilizationRate}%`,
                  backgroundColor: Colors.primary[500],
                },
              ]}
            />
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statBox, { backgroundColor: Colors.Success[50] }]}>
            <AppText variant="caption_regular" style={{ color: Colors.secondaryText[500] }}>
              Available Vehicles
            </AppText>
            <AppText variant="body1_bold" style={{ color: Colors.Success[700] }}>
              {category.availableVehicles}
            </AppText>
          </View>

          <View style={[styles.statBox, { backgroundColor: '#EFF6FF' }]}>
            <AppText variant="caption_regular" style={{ color: Colors.secondaryText[500] }}>
              On Trip Vehicles
            </AppText>
            <AppText variant="body1_bold" style={{ color: '#1E40AF' }}>
              {category.inTransitVehicles}
            </AppText>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerItem}>
            <AppText variant="caption_regular" style={{ color: Colors.secondaryText[500] }}>
              👤 Available Drivers: {category.availableDrivers}
            </AppText>
          </View>

          <View style={styles.footerItem}>
            <AppText
              variant="caption_semiBold"
              style={{
                color: isPositiveChange ? Colors.Success[700] : Colors.Danger[700],
              }}
            >
              {isPositiveChange ? '↗' : '↘'} {Math.abs(category.weeklyChange)}% this week
            </AppText>
          </View>
        </View>

        {/* Arrow Indicator */}
        <View style={styles.arrow}>
          <AppText variant="body2_regular" style={{ color: Colors.secondaryText[400] }}>
            →
          </AppText>
        </View>
      </AppCard>
    </TouchableOpacity>
  );
};

export default CategoryCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    marginBottom: spacing.md,
    borderRadius: rf(16),
    position: 'relative',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  iconWrapper: {
    position: 'relative',
    marginRight: spacing.md,
    overflow: 'visible',
  },
  iconContainer: {
    width: rf(56),
    height: rf(56),
    borderRadius: rf(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -spacing.xs / 2,
    right: -spacing.xs / 2,
    backgroundColor: Colors.primary[700],
    borderRadius: rf(12),
    minWidth: rf(24),
    height: rf(24),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xs / 2,
    borderWidth: 2,
    borderColor: '#fff',
  },
  titleSection: {
    flex: 1,
  },
  utilizationSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  progressContainer: {
    marginBottom: spacing.md,
  },
  progressTrack: {
    height: rf(8),
    backgroundColor: '#E5E7EB',
    borderRadius: rf(4),
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: rf(4),
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  statBox: {
    flex: 1,
    padding: spacing.sm,
    borderRadius: rf(8),
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrow: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
});