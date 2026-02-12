// src/components/VehicleDetailsSheet.tsx
import React, { forwardRef, useState, useImperativeHandle, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput, Modal } from 'react-native';
import { BottomSheetModal, BottomSheetScrollView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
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
  onCallDriver?: (phoneNumber: string) => void;
  onViewReport?: (vehicleId: string) => void;
  onCallService?: (vehicleId: string) => void;
}

interface DropdownOption {
  label: string;
  value: string;
}

const VEHICLE_TYPES: DropdownOption[] = [
  { label: 'Tractor', value: 'tractor' },
  { label: '6 Wheel', value: '6_wheel' },
  { label: '10 Wheel', value: '10_wheel' },
  { label: 'Pickup', value: 'pickup' },
  { label: 'Bike', value: 'bike' },
];

const VEHICLE_STATUS: DropdownOption[] = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

const STATUS_CONFIG: Record<
  VehicleStatus,
  { label: string; bgColor: string; textColor: string; dotColor: string }
> = {
  available: {
    label: 'Available',
    bgColor: Colors.Success[50],
    textColor: Colors.Success[700],
    dotColor: Colors.Success[500],
  },
  on_trip: {
    label: 'On Trip',
    bgColor: '#FEF3C7',
    textColor: '#92400E',
    dotColor: '#F59E0B',
  },
  assigned: {
    label: 'Assigned',
    bgColor: '#E0F2FE',
    textColor: '#075985',
    dotColor: '#0EA5E9',
  },
  Inactive: {
    label: 'Inactive',
    bgColor: Colors.Danger[50],
    textColor: Colors.dangerText[700],
    dotColor: Colors.Danger[500],
  },
};

const CATEGORY_ICONS: Record<string, string> = {
  tractor: '🚜',
  '6_wheel': '🚚',
};

// --- Reusable sub-components ---

const InfoField = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.fieldContainer}>
    <AppText variant="caption_regular" style={styles.fieldLabel}>
      {label}
    </AppText>
    <AppText variant="body2_regular" style={styles.fieldValue}>
      {value}
    </AppText>
  </View>
);

const SectionHeader = () => (
  <View style={styles.sectionHeader}>
    <AppText variant="body2_semiBold" style={{ color: Colors.primary[500] }}>
      ⓘ Vehicle Information
    </AppText>
  </View>
);

const VehicleInfoFields = ({ vehicle, createdOn }: { vehicle: Vehicle; createdOn: string }) => (
  <>
    <InfoField label="Vehicle Number" value={vehicle.vehicleNumber} />
    <InfoField label="Owner Name" value={vehicle.ownerName} />
    <InfoField label="Phone Number" value={vehicle.phoneNumber} />
    <InfoField label="Type" value={vehicle.categoryName} />
    <InfoField label="Created On" value={createdOn} />
  </>
);

const ReadyForAssignmentBox = ({ vehicle }: { vehicle: Vehicle }) => (
  <View style={[styles.infoBox, { backgroundColor: Colors.Success[50] }]}>
    <View style={styles.infoBoxHeader}>
      <View style={[styles.infoBoxIcon, { backgroundColor: Colors.primary[500] }]}>
        <AppText variant="h5_bold" style={{ color: '#fff' }}>
          ○
        </AppText>
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="body2_bold" style={{ color: Colors.primaryText[500] }}>
          Ready for Assignment
        </AppText>
        <AppText
          variant="caption_regular"
          style={{ color: Colors.secondaryText[500], marginTop: spacing.xs / 2 }}
        >
          This vehicle is available and can be assigned to a new job immediately.
        </AppText>
      </View>
    </View>
    <View style={styles.infoBoxFooter}>
      <View style={{ flex: 1 }}>
        <AppText variant="caption_regular" style={styles.infoBoxLabel}>
          Current Location
        </AppText>
        <AppText variant="body3_semiBold" style={styles.infoBoxValue}>
          {vehicle.locationName || 'Warehouse A'}
        </AppText>
      </View>
      <View style={{ flex: 1, alignItems: 'flex-end' }}>
        <AppText variant="caption_regular" style={styles.infoBoxLabel}>
          Last Updated
        </AppText>
        <AppText variant="body3_semiBold" style={styles.infoBoxValue}>
          {vehicle.lastUpdated}
        </AppText>
      </View>
    </View>
  </View>
);

// --- Dropdown Picker ---

interface DropdownPickerProps {
  options: DropdownOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  placeholder: string;
}

const DropdownPicker: React.FC<DropdownPickerProps> = ({
  options,
  selectedValue,
  onSelect,
  placeholder,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((opt) => opt.value === selectedValue);

  return (
    <View style={{ zIndex: isOpen ? 1000 : 1 }}>
      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.7}
      >
        <AppText
          variant="body2_regular"
          style={{ color: selectedValue ? Colors.primaryText[500] : Colors.secondaryText[400] }}
        >
          {selectedOption?.label || placeholder}
        </AppText>
        <AppText variant="body2_regular" style={{ color: Colors.secondaryText[500] }}>
          ▼
        </AppText>
      </TouchableOpacity>
      {isOpen && (
        <View style={styles.dropdownMenu}>
          {options.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={styles.dropdownItem}
              onPress={() => {
                onSelect(option.value);
                setIsOpen(false);
              }}
            >
              <AppText
                variant="body2_regular"
                style={{
                  color:
                    option.value === selectedValue ? Colors.primary[500] : Colors.primaryText[500],
                }}
              >
                {option.label}
              </AppText>
              {option.value === selectedValue && (
                <AppText variant="body2_semiBold" style={{ color: Colors.primary[500] }}>
                  ✓
                </AppText>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

// --- Success Modal ---

const SuccessModal = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => (
  <Modal transparent visible={visible} animationType="fade">
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <View style={styles.successIcon}>
          <View style={styles.successDot} />
        </View>
        <AppText variant="h5_bold" style={styles.successTitle}>
          Updated Successfully!
        </AppText>
        <AppText variant="body2_regular" style={styles.successSubtitle}>
          Vehicle details updated successfully
        </AppText>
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

// --- Main Component ---

const VehicleDetailsSheet = forwardRef(
  (
    { onSave, onCallDriver, onViewReport, onCallService }: VehicleDetailsSheetProps,
    ref: React.Ref<VehicleDetailsSheetRef>,
  ) => {
    const bottomSheetRef = React.useRef<BottomSheetModal>(null);
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [isEditMode, setIsEditMode] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const [formData, setFormData] = useState({
      ownerName: '',
      phoneNumber: '',
      gpsDeviceId: '',
      vehicleType: '',
      vehicleStatus: 'active',
    });

    useImperativeHandle(ref, () => ({
      present: (vehicleData: Vehicle) => {
        setVehicle(vehicleData);
        setFormData({
          ownerName: vehicleData.ownerName,
          phoneNumber: vehicleData.phoneNumber,
          gpsDeviceId: (vehicleData as any).gpsDeviceId || '',
          vehicleType: vehicleData.category,
          vehicleStatus: 'active',
        });
        setIsEditMode(false);
        bottomSheetRef.current?.present();
      },
      dismiss: () => {
        bottomSheetRef.current?.dismiss();
      },
    }));

    const handleClose = useCallback(() => {
      bottomSheetRef.current?.dismiss();
      setIsEditMode(false);
    }, []);

    const handleSave = useCallback(() => {
      if (!vehicle) return;
      onSave(vehicle.id, {
        ownerName: formData.ownerName,
        phoneNumber: formData.phoneNumber,
        ...(formData.gpsDeviceId && { gpsDeviceId: formData.gpsDeviceId }),
      });
      setIsEditMode(false);
      setShowSuccessModal(true);
    }, [vehicle, formData, onSave]);

    const handleSuccessModalClose = useCallback(() => {
      setShowSuccessModal(false);
      handleClose();
    }, [handleClose]);

    const updateField = useCallback((field: string, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }, []);

    if (!vehicle) return null;

    const statusConfig = STATUS_CONFIG[vehicle.status] || {
      label: vehicle.status,
      bgColor: '#F3F4F6',
      textColor: '#6B7280',
      dotColor: '#9CA3AF',
    };
    const categoryIcon = CATEGORY_ICONS[vehicle.category] || '🚗';
    const createdOn = (vehicle as any).createdOn || '10-06-2025 19:54';

    return (
      <>
        <BottomSheetModal
          ref={bottomSheetRef}
          snapPoints={['60%']}
          enablePanDownToClose
          enableDynamicSizing={false}
          handleIndicatorStyle={styles.indicator}
          backdropComponent={(props) => (
            <BottomSheetBackdrop
              {...props}
              opacity={0.5}
              disappearsOnIndex={-1}
              appearsOnIndex={0}
            />
          )}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={[styles.categoryIcon, { backgroundColor: Colors.primary[500] }]}>
                <AppText variant="h5_bold" style={{ color: '#fff' }}>
                  {categoryIcon}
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

          {/* Scrollable Content */}
          <BottomSheetScrollView
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Status Badge */}
            <View style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}>
              <View style={[styles.statusDot, { backgroundColor: statusConfig.dotColor }]} />
              <AppText variant="body3_semiBold" style={{ color: statusConfig.textColor }}>
                {statusConfig.label}
              </AppText>
            </View>

            {/* AVAILABLE - VIEW MODE */}
            {!isEditMode && vehicle.status === 'available' && (
              <>
                <SectionHeader />
                <VehicleInfoFields vehicle={vehicle} createdOn={createdOn} />
                <ReadyForAssignmentBox vehicle={vehicle} />
                <AppButton
                  variant="outline"
                  style={styles.fullButton}
                  onPress={() => setIsEditMode(true)}
                >
                  <AppText variant="body2_bold" style={{ color: Colors.primaryText[500] }}>
                    ✎ Edit Vehicle Information
                  </AppText>
                </AppButton>
              </>
            )}

            {/* AVAILABLE - EDIT MODE */}
            {isEditMode && vehicle.status === 'available' && (
              <>
                <SectionHeader />

                {/* Vehicle Number - Read Only */}
                <View style={styles.inputGroup}>
                  <AppText variant="caption_regular" style={styles.label}>
                    Vehicle Number
                  </AppText>
                  <View style={styles.readOnlyField}>
                    <AppText variant="body2_regular" style={{ color: Colors.primaryText[500] }}>
                      {vehicle.vehicleNumber}
                    </AppText>
                  </View>
                </View>

                {/* Owner Name */}
                <View style={styles.inputGroup}>
                  <AppText variant="caption_regular" style={styles.label}>
                    Owner Name <AppText style={{ color: Colors.Danger[500] }}>*</AppText>
                  </AppText>
                  <TextInput
                    style={styles.input}
                    value={formData.ownerName}
                    onChangeText={(text) => updateField('ownerName', text)}
                    placeholder="Enter owner name"
                    placeholderTextColor={Colors.secondaryText[400]}
                  />
                </View>

                {/* Phone Number */}
                <View style={styles.inputGroup}>
                  <AppText variant="caption_regular" style={styles.label}>
                    Phone Number <AppText style={{ color: Colors.Danger[500] }}>*</AppText>
                  </AppText>
                  <TextInput
                    style={styles.input}
                    value={formData.phoneNumber}
                    onChangeText={(text) => updateField('phoneNumber', text)}
                    placeholder="Enter phone number"
                    placeholderTextColor={Colors.secondaryText[400]}
                    keyboardType="phone-pad"
                  />
                </View>

                {/* GPS Device ID */}
                <View style={styles.inputGroup}>
                  <AppText variant="caption_regular" style={styles.label}>
                    GPS Device ID
                  </AppText>
                  <TextInput
                    style={styles.input}
                    value={formData.gpsDeviceId}
                    onChangeText={(text) => updateField('gpsDeviceId', text)}
                    placeholder="Enter GPS device ID"
                    placeholderTextColor={Colors.secondaryText[400]}
                  />
                </View>

                {/* Vehicle Type Dropdown */}
                <View style={styles.inputGroup}>
                  <AppText variant="caption_regular" style={styles.label}>
                    Vehicle Type <AppText style={{ color: Colors.Danger[500] }}>*</AppText>
                  </AppText>
                  <DropdownPicker
                    options={VEHICLE_TYPES}
                    selectedValue={formData.vehicleType}
                    onSelect={(value) => updateField('vehicleType', value)}
                    placeholder="Select vehicle type"
                  />
                </View>

                {/* Vehicle Status Dropdown */}
                <View style={styles.inputGroup}>
                  <AppText variant="caption_regular" style={styles.label}>
                    Vehicle Status <AppText style={{ color: Colors.Danger[500] }}>*</AppText>
                  </AppText>
                  <DropdownPicker
                    options={VEHICLE_STATUS}
                    selectedValue={formData.vehicleStatus}
                    onSelect={(value) => updateField('vehicleStatus', value)}
                    placeholder="Select status"
                  />
                </View>

                <ReadyForAssignmentBox vehicle={vehicle} />

                {/* Buttons */}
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
              </>
            )}

            {/* IN TRANSIT STATUS */}
            {vehicle.status === 'on_trip' && (
              <>
                <SectionHeader />
                <VehicleInfoFields vehicle={vehicle} createdOn={createdOn} />

                {/* Currently On Trip Box */}
                <View style={[styles.infoBox, { backgroundColor: '#FEF3C7' }]}>
                  <View style={styles.infoBoxHeader}>
                    <View style={[styles.infoBoxIcon, { backgroundColor: '#F59E0B' }]}>
                      <AppText variant="h5_bold" style={{ color: '#fff' }}>
                        ○
                      </AppText>
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="body2_bold" style={{ color: Colors.primaryText[500] }}>
                        Currently On Trip
                      </AppText>
                      <AppText
                        variant="caption_regular"
                        style={{ color: Colors.secondaryText[500], marginTop: spacing.xs / 2 }}
                      >
                        Vehicle is currently in transit with active load.
                      </AppText>
                    </View>
                  </View>
                  <View style={styles.tripDetails}>
                    {[
                      { label: 'Driver Name', value: (vehicle as any).driverName || 'Amit Mishra' },
                      {
                        label: 'Current Location',
                        value: (vehicle as any).currentLocation || 'Kukatpally',
                      },
                      { label: 'Destination', value: (vehicle as any).destination || 'Manikonda' },
                      { label: 'Current Load', value: (vehicle as any).currentLoad || '12 Tons' },
                      {
                        label: 'Product Category',
                        value: (vehicle as any).productCategory || 'Aggregates-12MM',
                      },
                    ].map((item) => (
                      <View key={item.label} style={styles.tripRow}>
                        <AppText variant="caption_regular" style={styles.tripLabel}>
                          {item.label}
                        </AppText>
                        <AppText variant="body3_semiBold" style={styles.tripValue}>
                          {item.value}
                        </AppText>
                      </View>
                    ))}
                    <View style={styles.tripRow}>
                      <AppText variant="caption_regular" style={styles.tripLabel}>
                        ETA
                      </AppText>
                      <AppText variant="body3_semiBold" style={{ color: '#F59E0B' }}>
                        {(vehicle as any).eta || '2 Hours'}
                      </AppText>
                    </View>
                  </View>
                </View>

                <AppButton
                  variant="filled"
                  style={[styles.fullButton, { backgroundColor: '#F59E0B' }]}
                  onPress={() => onCallDriver?.(vehicle.phoneNumber)}
                >
                  <AppText variant="body2_bold" style={{ color: '#fff' }}>
                    📞 Call Driver
                  </AppText>
                </AppButton>
              </>
            )}

            {/* INACTIVE STATUS */}
            {vehicle.status === 'Inactive' && (
              <>
                <SectionHeader />
                <InfoField label="Vehicle Number" value={vehicle.vehicleNumber} />
                <InfoField label="Owner Name" value={vehicle.ownerName} />
                <InfoField label="Phone Number" value={vehicle.phoneNumber} />
                <InfoField label="Type" value={vehicle.categoryName} />

                <View style={styles.actionButtons}>
                  <AppButton
                    variant="filled"
                    style={[styles.actionButton, { backgroundColor: Colors.primary[500] }]}
                    onPress={handleClose}
                  >
                    <AppText variant="body2_bold" style={{ color: '#fff' }}>
                      Close
                    </AppText>
                  </AppButton>
                </View>
              </>
            )}
          </BottomSheetScrollView>
        </BottomSheetModal>

        <SuccessModal visible={showSuccessModal} onClose={handleSuccessModalClose} />
      </>
    );
  },
);

export default VehicleDetailsSheet;

const styles = StyleSheet.create({
  indicator: {
    backgroundColor: '#D1D5DB',
    width: rf(40),
    height: rf(4),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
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
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: rf(16),
    gap: spacing.xs / 2,
    marginBottom: spacing.md,
  },
  statusDot: {
    width: rf(6),
    height: rf(6),
    borderRadius: rf(3),
  },
  sectionHeader: {
    marginBottom: spacing.sm,
  },
  fieldContainer: {
    backgroundColor: '#F9FAFB',
    padding: spacing.md,
    borderRadius: rf(8),
    marginBottom: spacing.sm,
  },
  fieldLabel: {
    color: Colors.secondaryText[500],
    marginBottom: spacing.xs / 2,
  },
  fieldValue: {
    color: Colors.primaryText[500],
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    color: Colors.secondaryText[500],
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.primary[500],
    borderRadius: rf(8),
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    fontSize: rf(14),
    fontFamily: 'Montserrat-Regular',
    color: Colors.primaryText[500],
  },
  readOnlyField: {
    backgroundColor: '#F3F4F6',
    padding: spacing.sm,
    borderRadius: rf(8),
  },
  dropdown: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.primary[500],
    borderRadius: rf(8),
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownMenu: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: rf(8),
    marginTop: spacing.xs,
    maxHeight: rf(150),
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  dropdownItem: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F3F4F6',
  },
  infoBox: {
    borderRadius: rf(12),
    padding: spacing.md,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  infoBoxHeader: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  infoBoxIcon: {
    width: rf(40),
    height: rf(40),
    borderRadius: rf(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoBoxFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoBoxLabel: {
    color: Colors.secondaryText[600],
    marginBottom: spacing.xs / 2,
  },
  infoBoxValue: {
    color: Colors.primaryText[500],
  },
  tripDetails: {
    gap: spacing.sm,
  },
  tripRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tripLabel: {
    color: Colors.secondaryText[600],
  },
  tripValue: {
    color: Colors.primaryText[500],
  },
  fullButton: {
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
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
