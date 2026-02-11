// src/screens/Vehicles/AddVehicleScreen.tsx
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Header from '../../components/Header';
import AppText from '../../components/AppText';
import AppButton from '../../components/AppButton';
import { Colors } from '../../theme/colors';
import { spacing, rf } from '../../theme/responsive';
import { VehiclesStackParamList } from '../../navigation/VehiclesStack';
import { AppDispatch } from '../../store/store';
import { addVehicleThunk } from '../../redux/slices/vehicleSlice/vehicle.thunk';

type NavigationProp = NativeStackNavigationProp<VehiclesStackParamList, 'AddVehicle'>;

interface DropdownOption {
  label: string;
  value: string;
}

const TRACKING_SOURCES: DropdownOption[] = [
  { label: 'Map my india', value: 'map_my_india' },
  { label: 'Google Maps', value: 'google_maps' },
  { label: 'GPS Tracker', value: 'gps_tracker' },
];

const VEHICLE_TYPES: DropdownOption[] = [
  { label: '10 Wheel', value: '10_wheel' },
  { label: '6 Wheel', value: '6_wheel' },
  { label: 'Tractor', value: 'tractor' },
  { label: 'Pickup', value: 'pickup' },
  { label: 'Bike', value: 'bike' },
];

const VEHICLE_CATEGORIES: DropdownOption[] = [
  { label: 'Shipping', value: 'shipping' },
  { label: 'Delivery', value: 'delivery' },
  { label: 'Transport', value: 'transport' },
  { label: 'Logistics', value: 'logistics' },
];

const AddVehicleScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch<AppDispatch>();

  const [formData, setFormData] = useState({
    vehicleNumber: '',
    ownerName: '',
    phoneNumber: '',
    gpsDeviceId: '',
    trackingSource: '',
    vehicleType: '',
    vehicleCategory: '',
  });

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const isFormValid = () => {
    return (
      formData.vehicleNumber.trim() !== '' &&
      formData.ownerName.trim() !== '' &&
      formData.phoneNumber.trim() !== '' &&
      formData.gpsDeviceId.trim() !== '' &&
      formData.trackingSource !== '' &&
      formData.vehicleType !== '' &&
      formData.vehicleCategory !== ''
    );
  };

  const handleClearAll = () => {
    setFormData({
      vehicleNumber: '',
      ownerName: '',
      phoneNumber: '',
      gpsDeviceId: '',
      trackingSource: '',
      vehicleType: '',
      vehicleCategory: '',
    });
  };

  const handleAddVehicle = async () => {
    if (!isFormValid()) return;

    setLoading(true);
    try {
      await dispatch(addVehicleThunk(formData)).unwrap();
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Failed to add vehicle:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Header colors={[Colors.primary[500], Colors.primary[600]]}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <AppText variant="h5_regular" style={{ color: '#fff' }}>
              ←
            </AppText>
          </TouchableOpacity>
          <AppText variant="h5_bold" style={{ color: '#fff' }}>
            Add Vehicle
          </AppText>
          <View style={{ width: rf(40) }} />
        </View>
      </Header>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Vehicle Number */}
        <View style={styles.inputGroup}>
          <AppText variant="body2_regular" style={styles.label}>
            Vehicle Number
          </AppText>
          <TextInput
            style={styles.input}
            placeholder="Enter Vehicle number"
            placeholderTextColor={Colors.secondaryText[400]}
            value={formData.vehicleNumber}
            onChangeText={(text) => handleInputChange('vehicleNumber', text)}
            autoCapitalize="characters"
          />
        </View>

        {/* Owner Name */}
        <View style={styles.inputGroup}>
          <AppText variant="body2_regular" style={styles.label}>
            Owner Name
          </AppText>
          <TextInput
            style={styles.input}
            placeholder="Enter owner name"
            placeholderTextColor={Colors.secondaryText[400]}
            value={formData.ownerName}
            onChangeText={(text) => handleInputChange('ownerName', text)}
          />
        </View>

        {/* Phone Number */}
        <View style={styles.inputGroup}>
          <AppText variant="body2_regular" style={styles.label}>
            Phone Number
          </AppText>
          <TextInput
            style={styles.input}
            placeholder="Enter phone name"
            placeholderTextColor={Colors.secondaryText[400]}
            value={formData.phoneNumber}
            onChangeText={(text) => handleInputChange('phoneNumber', text)}
            keyboardType="phone-pad"
          />
        </View>

        {/* GPS Device ID */}
        <View style={styles.inputGroup}>
          <AppText variant="body2_regular" style={styles.label}>
            GPS Device ID
          </AppText>
          <TextInput
            style={styles.input}
            placeholder="Enter GPS device ID"
            placeholderTextColor={Colors.secondaryText[400]}
            value={formData.gpsDeviceId}
            onChangeText={(text) => handleInputChange('gpsDeviceId', text)}
          />
        </View>

        {/* Tracking Source Dropdown */}
        <View style={styles.inputGroup}>
          <AppText variant="body2_regular" style={styles.label}>
            Tracking Source
          </AppText>
          <DropdownPicker
            options={TRACKING_SOURCES}
            selectedValue={formData.trackingSource}
            onSelect={(value) => handleInputChange('trackingSource', value)}
            placeholder="Select Source"
          />
        </View>

        {/* Vehicle Type Dropdown */}
        <View style={styles.inputGroup}>
          <AppText variant="body2_regular" style={styles.label}>
            Vehicle Type
          </AppText>
          <DropdownPicker
            options={VEHICLE_TYPES}
            selectedValue={formData.vehicleType}
            onSelect={(value) => handleInputChange('vehicleType', value)}
            placeholder="Select vehicle Type"
          />
        </View>

        {/* Vehicle Category Dropdown */}
        <View style={styles.inputGroup}>
          <AppText variant="body2_regular" style={styles.label}>
            Vehicle Category
          </AppText>
          <DropdownPicker
            options={VEHICLE_CATEGORIES}
            selectedValue={formData.vehicleCategory}
            onSelect={(value) => handleInputChange('vehicleCategory', value)}
            placeholder="Select vehicle category"
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <AppButton
            variant="ghost"
            style={styles.button}
            onPress={handleClearAll}
          >
            <AppText variant="body2_bold" style={{ color: Colors.secondaryText[700] }}>
              Clear All
            </AppText>
          </AppButton>

          <AppButton
            variant="filled"
            style={[
              styles.button,
              { backgroundColor: Colors.primary[500] },
              !isFormValid() && styles.buttonDisabled,
            ]}
            onPress={handleAddVehicle}
            disabled={!isFormValid() || loading}
            loading={loading}
          >
            <AppText variant="body2_bold" style={{ color: '#fff' }}>
              Add Vehicle
            </AppText>
          </AppButton>
        </View>
      </ScrollView>

      {/* Success Modal */}
      <SuccessModal
        visible={showSuccessModal}
        onClose={handleSuccessModalClose}
        data={{
          ownerName: formData.ownerName,
          phoneNumber: formData.phoneNumber,
          vehicleType: VEHICLE_TYPES.find((t) => t.value === formData.vehicleType)?.label || '',
        }}
      />
    </View>
  );
};

// Dropdown Picker Component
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
    <View>
      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.7}
      >
        <AppText
          variant="body2_regular"
          style={{
            color: selectedValue ? Colors.primaryText[500] : Colors.secondaryText[400],
          }}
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
                    option.value === selectedValue
                      ? Colors.primary[500]
                      : Colors.primaryText[500],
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

// Success Modal Component
interface SuccessModalProps {
  visible: boolean;
  onClose: () => void;
  data: {
    ownerName: string;
    phoneNumber: string;
    vehicleType: string;
  };
}

const SuccessModal: React.FC<SuccessModalProps> = ({ visible, onClose, data }) => {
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
            You're ready to go.
          </AppText>
          <AppText variant="body2_regular" style={styles.successSubtitle}>
            Vehicle Added Successfully
          </AppText>

          {/* Vehicle Info */}
          <View style={styles.infoContainer}>
            <View style={styles.infoRow}>
              <AppText variant="body3_regular" style={styles.infoLabel}>
                Owner Name
              </AppText>
              <AppText variant="body2_semiBold" style={styles.infoValue}>
                {data.ownerName}
              </AppText>
            </View>

            <View style={styles.infoRow}>
              <AppText variant="body3_regular" style={styles.infoLabel}>
                Owner Number
              </AppText>
              <AppText variant="body2_semiBold" style={styles.infoValue}>
                {data.phoneNumber}
              </AppText>
            </View>

            <View style={styles.infoRow}>
              <AppText variant="body3_regular" style={styles.infoLabel}>
                Vehicle Type
              </AppText>
              <AppText variant="body2_semiBold" style={styles.infoValue}>
                {data.vehicleType}
              </AppText>
            </View>
          </View>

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

export default AddVehicleScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  backButton: {
    padding: spacing.xs,
  },
  scrollContent: {
    padding: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    color: Colors.primaryText[500],
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: rf(8),
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: rf(14),
    fontFamily: 'Montserrat-Regular',
    color: Colors.primaryText[500],
  },
  dropdown: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: rf(8),
    paddingHorizontal: spacing.md,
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
    maxHeight: rf(200),
  },
  dropdownItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F3F4F6',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  button: {
    flex: 1,
  },
  buttonDisabled: {
    opacity: 0.5,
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
  infoContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: rf(12),
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  infoLabel: {
    color: Colors.secondaryText[500],
  },
  infoValue: {
    color: Colors.primaryText[500],
  },
});