// src/components/VehicleCard.tsx
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { AppCard } from '../../../components/AppCard';
import AppText from '../../../components/AppText';
import { Colors } from '../../../theme/colors';
import { spacing, rf } from '../../../theme/responsive';
import { Vehicle, VehicleStatus } from '../../../redux/slices/vehicleSlice/type';

interface VehicleCardProps {
  vehicle: Vehicle;
  onPress: () => void;
}

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onPress }) => {
  const getStatusConfig = (status: VehicleStatus) => {
    switch (status) {
      case 'available':
        return {
          label: 'Available',
          bgColor: Colors.Success[50],
          textColor: Colors.Success[700],
          dotColor: Colors.Success[500],
        };
      case 'on_trip':
        return {
          label: 'On Trip',
          bgColor: '#FEF3C7',
          textColor: '#92400E',
          dotColor: '#F59E0B',
        };
      case 'assigned':
        return {
          label: 'Assigned',
          bgColor: '#E0F2FE',
          textColor: '#075985',
          dotColor: '#0EA5E9',
        };
      case 'Inactive':
        return {
          label: 'Inactive',
          bgColor: Colors.Danger[50],
          textColor: Colors.dangerText[700],
          dotColor: Colors.Danger[500],
        };
      default:
        return {
          label: status,
          bgColor: '#F3F4F6',
          textColor: '#6B7280',
          dotColor: '#9CA3AF',
        };
    }
  };

  const statusConfig = getStatusConfig(vehicle.status);

  const getCategoryIcon = () => {
    switch (vehicle.category) {
      case 'tractor':
        return '🚜';
      case '6_wheel':
        return '🚚';
      default:
        return '🚗';
    }
  };

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
      <AppCard variant="filled" style={styles.card}>
        <View style={styles.container}>
          {/* Icon & Title */}
          <View style={styles.leftSection}>
            <View style={[styles.iconContainer, { backgroundColor: Colors.primary[500] }]}>
              <AppText variant="h4_bold" style={{ color: '#fff' }}>
                {getCategoryIcon()}
              </AppText>
            </View>

            <View style={styles.info}>
              <AppText variant="body1_bold" style={{ color: Colors.primaryText[500] }}>
                {vehicle.vehicleNumber}
              </AppText>
              <AppText variant="body3_regular" style={{ color: Colors.secondaryText[500] }}>
                {vehicle.ownerName}
              </AppText>
            </View>
          </View>

          {/* Status Badge */}
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}>
            <View style={[styles.statusDot, { backgroundColor: statusConfig.dotColor }]} />
            <AppText variant="body3_semiBold" style={{ color: statusConfig.textColor }}>
              {statusConfig.label}
            </AppText>
          </View>
        </View>

        {/* Location & Time */}
        {(vehicle.locationName || vehicle.lastUpdated) && (
          <View style={styles.footer}>
            {vehicle.locationName && (
              <View style={styles.footerItem}>
                <AppText variant="caption_regular" style={{ color: Colors.secondaryText[500] }}>
                  📍 {vehicle.locationName}
                </AppText>
              </View>
            )}

            {vehicle.lastUpdated && (
              <View style={styles.footerItem}>
                <AppText variant="caption_regular" style={{ color: Colors.secondaryText[500] }}>
                  🕐 {vehicle.lastUpdated}
                </AppText>
              </View>
            )}
          </View>
        )}

        {/* Tap to View Details */}
        <View style={styles.tapSection}>
          <AppText variant="body3_semiBold" style={{ color: Colors.primary[500] }}>
            Tap to view details
          </AppText>
          <AppText variant="body3_regular" style={{ color: Colors.primary[500] }}>
            →
          </AppText>
        </View>
      </AppCard>
    </TouchableOpacity>
  );
};

export default VehicleCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    marginBottom: spacing.md,
    borderRadius: rf(12),
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: rf(56),
    height: rf(56),
    borderRadius: rf(12),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  info: {
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: rf(8),
    gap: spacing.xs / 2,
  },
  statusDot: {
    width: rf(6),
    height: rf(6),
    borderRadius: rf(3),
  },
  footer: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tapSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
});
