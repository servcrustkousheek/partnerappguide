// src/components/VehicleDetailsSheet.tsx
import React, { forwardRef, useState, useImperativeHandle } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput, Modal } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { ScrollView } from 'react-native-gesture-handler';
import AppText from '../../../components/AppText';
import AppButton from '../../../components/AppButton';
import { Colors } from '../../../theme/colors';
import { spacing, rf } from '../../../theme/responsive';
import { Vehicle, VehicleStatus } from '../../../redux/slices/vehicleSlice/type';

export type VehicleDetailsSheetRef = {
  present: (vehicle: Vehicle) => void;
  dismiss: () => void;
};

interface VehicleDetailsSheetProps {
  onSave: (vehicleId: string, updates: Partial<Vehicle>) => void;
  onTrackLive?: (vehicleId: string) => void;
  onCallDriver?: (phoneNumber: string) => void;
  onViewReport?: (vehicleId: string) => void;
  onCallService?: (vehicleId: string) => void;
  onViewOnMap?: (vehicleId: string) => void;
}

const VehicleDetailsSheet = forwardRef<VehicleDetailsSheetRef, VehicleDetailsSheetProps>(
  ({ onSave, onTrackLive, onCallDriver, onViewReport, onCallService, onViewOnMap }, ref) => {
    const bottomSheetRef = React.useRef<BottomSheetModal>(null);
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [isEditMode, setIsEditMode] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Edit form state
    const [formData, setFormData] = useState({
      vehicleNumber: '',
      ownerName: '',
      phoneNumber: '',
      gpsDeviceId: '',
    });

    useImperativeHandle(ref, () => ({
      present: (vehicleData: Vehicle) => {
        setVehicle(vehicleData);
        setFormData({
          vehicleNumber: vehicleData.vehicleNumber,
          ownerName: vehicleData.ownerName,
          phoneNumber: vehicleData.phoneNumber,
          gpsDeviceId: (vehicleData as any).gpsDeviceId || '',
        });
        setIsEditMode(false);
        bottomSheetRef.current?.present();
      },
      dismiss: () => {
        bottomSheetRef.current?.dismiss();
      },
    }));

    const handleClose = () => {
      bottomSheetRef.current?.dismiss();
      setIsEditMode(false);
    };

    const handleSave = () => {
      if (!vehicle) return;

      onSave(vehicle.id, {
        vehicleNumber: formData.vehicleNumber,
        ownerName: formData.ownerName,
        phoneNumber: formData.phoneNumber,
        ...(formData.gpsDeviceId && { gpsDeviceId: formData.gpsDeviceId }),
      });

      setIsEditMode(false);
      setShowSuccessModal(true);
    };

    const handleSuccessModalClose = () => {
      setShowSuccessModal(false);
      handleClose();
    };

    const getStatusConfig = (status: VehicleStatus) => {
      switch (status) {
        case 'available':
          return {
            label: 'Available',
            bgColor: Colors.Success[50],
            textColor: Colors.Success[700],
            dotColor: Colors.Success[500],
          };
        case 'in_transit':
          return {
            label: 'In Transit',
            bgColor: '#FEF3C7',
            textColor: '#92400E',
            dotColor: '#F59E0B',
          };
        case 'Inactive':
          return {
            label: 'Inactive',
            bgColor: Colors.Danger[50],
            textColor: Colors.dangerText[700],
            dotColor: Colors.Danger[500],
          };
      }
    };

    const getCategoryIcon = () => {
      if (!vehicle) return '🚗';
      switch (vehicle.category) {
        case 'tractor':
          return '🚜';
        case '6_wheel':
          return '🚚';
        default:
          return '🚗';
      }
    };

    if (!vehicle) return null;

    const statusConfig = getStatusConfig(vehicle.status);

    return (
      <>
        <BottomSheetModal
          ref={bottomSheetRef}
          index={0}
          snapPoints={['85%']}
          enableDynamicSizing={false}
          handleIndicatorStyle={styles.indicator}
          backdropComponent={(props) => (
            <BottomSheetBackdrop {...props} opacity={0.5} disappearsOnIndex={-1} appearsOnIndex={0} />
          )}
        >
          <BottomSheetView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerLeft}>
                  <View style={[styles.categoryIcon, { backgroundColor: Colors.primary[500] }]}>
                    <AppText variant="h5_bold" style={{ color: '#fff' }}>
                      {getCategoryIcon()}
                    </AppText>
                  </View>
                  <View>
                    <AppText variant="h5_bold" style={{ color: Colors.primaryText[500] }}>
                      Vehicle Details
                    </AppText>
                    <AppText variant="body3_regular" style={{ color: Colors.secondaryText[500] }}>
                      {vehicle.categoryName}
                    </AppText>
                  </View>
                </View>

                <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                  <AppText variant="h5_regular" style={{ color: Colors.secondaryText[500] }}>
                    ✕
                  </AppText>
                </TouchableOpacity>
              </View>

              {/* Status Badge */}
              <View style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}>
                <View style={[styles.statusDot, { backgroundColor: statusConfig.dotColor }]} />
                <AppText variant="body3_semiBold" style={{ color: statusConfig.textColor }}>
                  {statusConfig.label}
                </AppText>
              </View>

              {/* Vehicle Information Section */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <AppText variant="body2_semiBold" style={{ color: Colors.primaryText[500] }}>
                    ⓘ Vehicle Information
                  </AppText>
                </View>

                {isEditMode ? (
                  <View style={styles.form}>
                    <View style={styles.inputGroup}>
                      <AppText variant="caption_regular" style={styles.label}>
                        Vehicle Number
                      </AppText>
                      <View style={styles.readOnlyField}>
                        <AppText variant="body2_regular" style={{ color: Colors.primaryText[500] }}>
                          {formData.vehicleNumber}
                        </AppText>
                      </View>
                    </View>

                    <View style={styles.inputGroup}>
                      <AppText variant="caption_regular" style={styles.label}>
                        Owner Name <AppText style={{ color: Colors.Danger[500] }}>*</AppText>
                      </AppText>
                      <TextInput
                        style={styles.input}
                        value={formData.ownerName}
                        onChangeText={(text) => setFormData({ ...formData, ownerName: text })}
                        placeholder="Enter owner name"
                      />
                    </View>

                    <View style={styles.inputGroup}>
                      <AppText variant="caption_regular" style={styles.label}>
                        Phone Number <AppText style={{ color: Colors.Danger[500] }}>*</AppText>
                      </AppText>
                      <TextInput
                        style={styles.input}
                        value={formData.phoneNumber}
                        onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })}
                        placeholder="Enter phone number"
                        keyboardType="phone-pad"
                      />
                    </View>

                    <View style={styles.inputGroup}>
                      <AppText variant="caption_regular" style={styles.label}>
                        GPS Device ID
                      </AppText>
                      <TextInput
                        style={styles.input}
                        value={formData.gpsDeviceId}
                        onChangeText={(text) => setFormData({ ...formData, gpsDeviceId: text })}
                        placeholder="Enter GPS device ID"
                      />
                    </View>
                  </View>
                ) : (
                  <View style={styles.infoGrid}>
                    <View style={styles.infoItem}>
                      <AppText variant="caption_regular" style={styles.infoLabel}>
                        Vehicle Number
                      </AppText>
                      <AppText variant="body2_regular" style={styles.infoValue}>
                        {vehicle.vehicleNumber}
                      </AppText>
                    </View>

                    <View style={styles.infoItem}>
                      <AppText variant="caption_regular" style={styles.infoLabel}>
                        Owner Name
                      </AppText>
                      <AppText variant="body2_regular" style={styles.infoValue}>
                        {vehicle.ownerName}
                      </AppText>
                    </View>

                    <View style={styles.infoItem}>
                      <AppText variant="caption_regular" style={styles.infoLabel}>
                        Phone Number
                      </AppText>
                      <AppText variant="body2_regular" style={styles.infoValue}>
                        {vehicle.phoneNumber}
                      </AppText>
                    </View>
                  </View>
                )}
              </View>

              {/* Action Buttons */}
              {isEditMode ? (
                <View style={styles.actionButtons}>
                  <AppButton
                    variant="ghost"
                    style={styles.actionButton}
                    onPress={() => setIsEditMode(false)}
                  >
                    <AppText variant="body2_bold" style={{ color: Colors.secondaryText[700] }}>
                      Cancel
                    </AppText>
                  </AppButton>

                  <AppButton
                    variant="filled"
                    style={[styles.actionButton, { backgroundColor: Colors.primary[500] }]}
                    onPress={handleSave}
                  >
                    <AppText variant="body2_bold" style={{ color: '#fff' }}>
                      ✓ Update
                    </AppText>
                  </AppButton>
                </View>
              ) : (
                <>
                  {vehicle.status === 'available' && (
                    <AppButton
                      variant="outline"
                      style={styles.fullButton}
                      onPress={() => setIsEditMode(true)}
                    >
                      <AppText variant="body2_bold" style={{ color: Colors.primaryText[500] }}>
                        ✎ Edit Vehicle Information
                      </AppText>
                    </AppButton>
                  )}

                  {vehicle.status === 'in_transit' && (
                    <AppButton
                      variant="filled"
                      style={[styles.fullButton, { backgroundColor: '#F59E0B' }]}
                      onPress={() => onCallDriver?.(vehicle.phoneNumber)}
                    >
                      <AppText variant="body2_bold" style={{ color: '#fff' }}>
                        📞 Call Driver
                      </AppText>
                    </AppButton>
                  )}

                  {vehicle.status === 'Inactive' && (
                    <>
                      <AppButton
                        variant="outline"
                        style={styles.fullButton}
                        onPress={() => setIsEditMode(true)}
                      >
                        <AppText variant="body2_bold" style={{ color: Colors.primaryText[500] }}>
                          ✎ Edit Vehicle Information
                        </AppText>
                      </AppButton>

                      <View style={styles.actionButtons}>
                        <AppButton
                          variant="outline"
                          style={[styles.actionButton, { borderColor: Colors.Danger[500] }]}
                          onPress={() => onViewReport?.(vehicle.id)}
                        >
                          <AppText variant="body2_bold" style={{ color: Colors.Danger[700] }}>
                            📄 View Report
                          </AppText>
                        </AppButton>

                        <AppButton
                          variant="filled"
                          style={[styles.actionButton, { backgroundColor: Colors.Danger[500] }]}
                          onPress={() => onCallService?.(vehicle.id)}
                        >
                          <AppText variant="body2_bold" style={{ color: '#fff' }}>
                            📞 Call Service
                          </AppText>
                        </AppButton>
                      </View>
                    </>
                  )}
                </>
              )}
            </ScrollView>
          </BottomSheetView>
        </BottomSheetModal>

        {/* Success Modal */}
        <SuccessModal visible={showSuccessModal} onClose={handleSuccessModalClose} />
      </>
    );
  }
);

// Success Modal Component
interface SuccessModalProps {
  visible: boolean;
  onClose: () => void;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ visible, onClose }) => {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Success Icon */}
          <View style={styles.successIcon}>
            <View style={styles.successDot} />
          </View>

          {/* Success Message */}
          <AppText variant="h5_bold" style={styles.successTitle}>
            Updated Successfully!
          </AppText>
          <AppText variant="body2_regular" style={styles.successSubtitle}>
            Vehicle details updated successfully
          </AppText>

          {/* Done Button */}
          <AppButton
            variant="filled"
            style={{ backgroundColor: Colors.primary[500] }}
            onPress={onClose}
          >
            <AppText variant="body2_bold" style={{ color: '#fff' }}>
              Done
            </AppText>
          </AppButton>
        </View>
      </View>
    </Modal>
  );
};

export default VehicleDetailsSheet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  indicator: {
    backgroundColor: '#D1D5DB',
    width: rf(40),
    height: rf(4),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryIcon: {
    width: rf(48),
    height: rf(48),
    borderRadius: rf(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    width: rf(36),
    height: rf(36),
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: rf(8),
    gap: spacing.xs / 2,
    marginBottom: spacing.md,
  },
  statusDot: {
    width: rf(6),
    height: rf(6),
    borderRadius: rf(3),
  },
  section: {
    backgroundColor: '#F9FAFB',
    borderRadius: rf(12),
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    marginBottom: spacing.md,
  },
  infoGrid: {
    gap: spacing.md,
  },
  infoItem: {
    backgroundColor: '#fff',
    padding: spacing.sm,
    borderRadius: rf(8),
  },
  infoLabel: {
    color: Colors.secondaryText[500],
    marginBottom: spacing.xs / 2,
  },
  infoValue: {
    color: Colors.primaryText[500],
  },
  form: {
    gap: spacing.md,
  },
  inputGroup: {},
  label: {
    color: Colors.secondaryText[500],
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.primary[500],
    borderRadius: rf(8),
    padding: spacing.sm,
    fontSize: rf(14),
    fontFamily: 'Montserrat-Regular',
    color: Colors.primaryText[500],
  },
  readOnlyField: {
    backgroundColor: '#F3F4F6',
    padding: spacing.sm,
    borderRadius: rf(8),
  },
  fullButton: {
    marginBottom: spacing.sm,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: rf(16),
    padding: spacing.xl,
    width: '100%',
    maxWidth: rf(400),
  },
  successIcon: {
    width: rf(80),
    height: rf(80),
    borderRadius: rf(40),
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  successDot: {
    width: rf(12),
    height: rf(12),
    borderRadius: rf(6),
    backgroundColor: Colors.primary[500],
  },
  successTitle: {
    color: Colors.primaryText[500],
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  successSubtitle: {
    color: Colors.secondaryText[500],
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
});