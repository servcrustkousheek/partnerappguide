import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Dropdown } from 'react-native-element-dropdown';
import {
  createUpdateVehicle,
  fetchCftData,
} from '../../Redux/slices/VehicleSlice';
import Toast from 'react-native-toast-message';

import Loading from '../../Components/Loading';
import VehicleBottomSheet from '../../Components/VehicleBottomSheet';

const { width } = Dimensions.get('window');

// Constants for dropdowns
const VEHICLES = [
  { label: 'TRACTOR', value: 'TRACTOR' },
  { label: '6 Wheel', value: 'WHEEL_6' },
  { label: '10 Wheel', value: 'WHEEL_10' },
  { label: '12 Wheel', value: 'WHEEL_12' },
];

const VEHICLECATEGORY = [{ label: 'Shipping', value: 'SHIPPING' }];

const STATUS = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
];

const AddVehicle = ({ setOpenModal, editMode, onSuccess, branches, isAdmin }) => {
  const dispatch = useDispatch();
  const { selectedVehicle, cftOptions, isLoading, vehicles } = useSelector(
    state => state.Vehicle,
  );
  const { userDetails,BranchesCount } = useSelector(state => state.Auth);

  // Check if admin has single branch
  const [hasSingleBranch] = useState(
    Array.isArray(branches) && branches.length === 1,
  );

  const isManager = userDetails?.['custom:role'] !== 'admin';
  const defaultBranchId = userDetails?.['custom:branchId'];

  // Form State
  const [formData, setFormData] = useState({
    vehicleNo: '',
    ownerName: '',
    phoneNo: '',
    gpsDeviceId: '',
    vehicleType: null,
    vehicleCapacityCft: null,
    vehicleCategory: '',
    vehicleStatusBranch: '',
    branchId: isManager
      ? defaultBranchId
      : hasSingleBranch
        ? branches[0]?.value
        : '',
    companyId: userDetails?.['custom:companyId'],
  });


  const checkVehicleExists = (vehicleNo, vehicles) => {
    return vehicles.some(
      vehicle => vehicle.vehicleNo.toLowerCase() === vehicleNo.toLowerCase()
    );
  };


  // UI State
  const [errors, setErrors] = useState({});
  const [hasChanges, setHasChanges] = useState(false);
  const [isCftLoading, setIsCftLoading] = useState(false);
  const [selectedBranchType, setSelectedBranchType] = useState(null);

  // Initialize CFT data for single branch admin
  // useEffect(() => {
  //   const initializeData = async () => {
  //     const branchToUse = isManager
  //       ? defaultBranchId
  //       : hasSingleBranch
  //       ? branches[0]?.value
  //       : selectedBranch;

  //     if (branchToUse) {
  //       try {
  //         await dispatch(fetchCftData(branchToUse));
  //       } catch (error) {
  //         console.error('Error fetching CFT data:', error);
  //         Toast.show({
  //           type: 'error',
  //           text1: 'Error',
  //           text2: 'Failed to fetch CFT data',
  //         });
  //       }
  //     }
  //   };

  //   initializeData();
  // }, [hasSingleBranch, branches, dispatch, isManager, defaultBranchId]);

  useEffect(() => {
    if (isManager || (isAdmin && hasSingleBranch)) {
      const branchId = isManager ? defaultBranchId : branches[0]?.value;
      const branchDetails = branches.find(branch => branch.value === branchId);
      setSelectedBranchType(branchDetails?.categoryType);

      // Set initial formData with branchId
      setFormData(prev => ({
        ...prev,
        branchId: branchId
      }));

      // Only fetch CFT data if not a bricks branch
      if (branchDetails?.categoryType !== 'bricks') {
        dispatch(fetchCftData(branchId));
      }
    }
  }, [isManager, isAdmin, hasSingleBranch, defaultBranchId, branches]);


  // Initialize edit mode data
  useEffect(() => {
    if (editMode && selectedVehicle) {
      // Check if vehicleCapacityCft exists before converting to string
      const vehicleCapacityCftString = selectedVehicle.vehicleCapacityCft
        ? selectedVehicle.vehicleCapacityCft.toString()
        : null;

      setFormData({
        ...selectedVehicle,
        vehicleCapacityCft: vehicleCapacityCftString,
      });

      // Also check branch type when initializing edit mode
      const selectedBranch = branches.find(
        branch => branch.value === selectedVehicle.branchId,
      );
      setSelectedBranchType(selectedBranch?.categoryType);

      // Only fetch CFT data if not a bricks branch
      if (selectedBranch?.categoryType !== 'bricks') {
        dispatch(fetchCftData(selectedVehicle.branchId));
      }
    }
  }, [editMode, selectedVehicle, dispatch, branches]);

  // Initialize branch type right after initializing formData
  useEffect(() => {
    if (isManager || (isAdmin && hasSingleBranch)) {
      const branchId = isManager ? defaultBranchId : branches[0]?.value;
      const branchDetails = branches.find(branch => branch.value === branchId);
      setSelectedBranchType(branchDetails?.categoryType);

      // Only fetch CFT data if not a bricks branch
      if (branchDetails?.categoryType !== 'bricks') {
        dispatch(fetchCftData(branchId));
      }
    }
  }, [isManager, isAdmin, hasSingleBranch, defaultBranchId, branches]);

  // Handle form input changes
  // const handleInputChange = (field, value) => {
  //   setFormData(prev => ({...prev, [field]: value}));
  //   setHasChanges(true);
  //   if (errors[field]) {
  //     setErrors(prev => ({...prev, [field]: null}));
  //   }
  // };


  const handleInputChange = (field, value) => {
    const formattedValue = field === 'vehicleNo' ? value.toUpperCase() : value;

    if (field === 'vehicleNo' && !editMode) {
      // Vehicle number format validation
      const vehicleNoRegex = /^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{1,4}$/;

      // Clear previous vehicle number error
      setErrors(prev => ({ ...prev, vehicleNo: null }));

      if (formattedValue && !vehicleNoRegex.test(formattedValue)) {
        setErrors(prev => ({
          ...prev,
          vehicleNo: 'Enter valid vehicle number (e.g., MH02AB1234)'
        }));
      }

      // Check for duplicate vehicle number
      if (formattedValue && checkVehicleExists(formattedValue, vehicles)) {
        setErrors(prev => ({
          ...prev,
          vehicleNo: 'Vehicle already exists'
        }));
      }
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }));
    setHasChanges(true);
  };

  // Form validation
  const validateForm = () => {
    let newErrors = {};
    const vehicleNoRegex = /^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{1,4}$/;
    const phoneRegex = /^[6789]\d{9}$/; // Starts with 6,7,8,9 and must be 10 digits
    const nameRegex = /^[a-zA-Z]+(?:\.[a-zA-Z]+)?$/;
    if (!editMode) {
      if (isAdmin && !hasSingleBranch && !formData.branchId) {
        newErrors.branch = 'Branch is required';
      }
      if (!formData.vehicleNo) {
        newErrors.vehicleNo = 'Vehicle number is required';
      } else if (!vehicleNoRegex.test(formData.vehicleNo)) {
        newErrors.vehicleNo = 'Enter valid vehicle number (e.g., MH02AB1234)';
      } else if (checkVehicleExists(formData.vehicleNo, vehicles)) {
        newErrors.vehicleNo = 'Vehicle already exists';
      }
    }

    if (!formData.ownerName?.trim() || !nameRegex.test(formData.ownerName)) {
      newErrors.ownerName = 'Owner name is required';
    }

    if (!formData.phoneNo || !phoneRegex.test(formData.phoneNo)) {
      newErrors.phoneNo = 'Enter valid 10-digit phone number';
    }

    //   if (field === 'phoneNo') {
    //     let errorMessage = '';

    //     if (!value || !phoneRegex.test(value)) {
    //       errorMessage = 'Enter a valid 10-digit phone number starting with 6, 7, 8, or 9';
    //     } else if (/(\d)\1{8}/.test(value)) {
    //       errorMessage = 'Phone number cannot have any digit repeated 9 or more times';
    //     }

    //     setErrors({ ...errors, [field]: errorMessage });
    //   }
    // };


    if (!formData.vehicleType) {
      newErrors.vehicleType = 'Select vehicle type';
    }

   if (selectedBranchType !== 'bricks' && !formData.vehicleCapacityCft && BranchesCount[0].userBranchCategoryType !== "bricks") {
      newErrors.vehicleCapacityCft = 'Select CFT';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBranchSelection = branchId => {
    const selectedBranch = branches.find(branch => branch.value === branchId);
    setSelectedBranchType(selectedBranch?.categoryType);

    handleInputChange('branchId', branchId);

    // Only fetch CFT data if it's not a bricks branch
    if (selectedBranch?.categoryType !== 'bricks') {
      dispatch(fetchCftData(branchId));
    } else {
      // For bricks branch, reset CFT value to null
      handleInputChange('vehicleCapacityCft', null);
    }
  };

  // Get CFT options based on vehicle type
  const getCftOptions = useCallback(() => {
    if (
      !formData.vehicleType ||
      !cftOptions[formData.vehicleType.toLowerCase()]
    ) {
      if (editMode && formData.vehicleCapacityCft) {
        return [
          {
            label: formData.vehicleCapacityCft.toString(),
            value: formData.vehicleCapacityCft.toString(),
          },
        ];
      }
      return [];
    }
    return cftOptions[formData.vehicleType.toLowerCase()].map(value => ({
      label: value.toString(),
      value: value.toString(),
    }));
  }, [formData.vehicleType, cftOptions, editMode, formData.vehicleCapacityCft]);

  // Handle form submission
  const handleSubmit = async () => {
    if (selectedBranchType === 'bricks') {
      delete errors.vehicleCapacityCft;
    }


    if (!validateForm()) return;

    try {
      const submissionData = {
        ...formData,
        // Set vehicleCapacityCft to null for bricks branches
        vehicleCapacityCft:
          selectedBranchType === 'bricks' ? null : formData.vehicleCapacityCft,
      };

      await dispatch(createUpdateVehicle(submissionData, editMode));
      onSuccess();
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Operation failed',
      });
    }
  };

  return (
    <VehicleBottomSheet
      setOpenModal={setOpenModal}
      title={editMode ? 'Update Vehicle' : 'Add New Vehicle'}
      close={true}>
      <ScrollView showsVerticalScrollIndicator={false}>

        
        <View style={styles.form}>
          {/* Branch display for single branch admin */}
          {isAdmin && hasSingleBranch && !editMode && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Branch</Text>
              <TextInput
                style={[styles.input, { backgroundColor: '#f5f5f5' }]}
                value={branches[0]?.label || ''}
                editable={false}
              />
            </View>
          )}

          {/* Branch dropdown for multi-branch admin */}
          {isAdmin && !hasSingleBranch && !editMode && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Branch*</Text>
              <Dropdown
                style={[styles.dropdown, errors?.branch && styles.inputError]}
                data={branches}
                labelField="label"
                valueField="value"
                placeholder="Select Branch"
                value={formData.branchId}
                onChange={item => handleBranchSelection(item.value)}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                search
                maxHeight={300}
              />
              {errors?.branch && (
                <Text style={styles.errorText}>{errors.branch}</Text>
              )}
            </View>
          )}

          {/* Vehicle Number */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Vehicle Number*</Text>
            <TextInput
              style={[
                styles.input,
                errors?.vehicleNo && styles.inputError,
                editMode && styles.disabledInput,
              ]}
              value={formData.vehicleNo}
              onChangeText={text =>
                handleInputChange('vehicleNo', text.toUpperCase())
              }
              editable={!editMode}
              placeholder="Enter vehicle number"
              maxLength={10}
            />
            {editMode && (
              <Text style={styles.helperText}>
                Vehicle number cannot be edited
              </Text>
            )}
            {errors?.vehicleNo && (
              <Text style={styles.errorText}>{errors.vehicleNo}</Text>
            )}
          </View>

          {/* Owner Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Owner Name*</Text>
            <TextInput
              style={[styles.input, errors?.ownerName && styles.inputError]}
              value={formData.ownerName}
              onChangeText={text => handleInputChange('ownerName', text)}
              placeholder="Enter owner name"
            />
            {errors?.ownerName && (
              <Text style={styles.errorText}>{errors.ownerName}</Text>
            )}
          </View>

          {/* Phone Number */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Phone Number*</Text>
            <TextInput
              style={[styles.input, errors?.phoneNo && styles.inputError]}
              value={formData.phoneNo}
              onChangeText={text => handleInputChange('phoneNo', text)}
              keyboardType="phone-pad"
              maxLength={10}
              placeholder="Enter phone number"
            />
            {errors?.phoneNo && (
              <Text style={styles.errorText}>{errors.phoneNo}</Text>
            )}
          </View>

          {/* GPS Device ID */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>GPS Device ID</Text>
            <TextInput
              style={styles.input}
              value={formData.gpsDeviceId}
              onChangeText={text => handleInputChange('gpsDeviceId', text)}
              placeholder="Enter GPS device ID"
            />
          </View>

          {/* Vehicle Type */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Vehicle Type*</Text>
            <Dropdown
              style={[
                styles.dropdown,
                errors?.vehicleType && styles.inputError,
              ]}
              data={VEHICLES}
              labelField="label"
              valueField="value"
              placeholder="Select vehicle type"
              searchPlaceholder="Search..."
              value={formData.vehicleType}
              onChange={item => {
                handleInputChange('vehicleType', item.value);
                handleInputChange('vehicleCapacityCft', null);
              }}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              search
              maxHeight={300}
              disable={isLoading}
            />
            {errors?.vehicleType && (
              <Text style={styles.errorText}>{errors.vehicleType}</Text>
            )}
          </View>

          {/* CFT Selection */}
          {/* <View style={styles.inputContainer}>
            <Text style={styles.label}>CFT*</Text>
            <Dropdown
              style={[
                styles.dropdown,
                errors?.vehicleCapacityCft && styles.inputError,
              ]}
              data={getCftOptions()}
              labelField="label"
              valueField="value"
              placeholder={isCftLoading ? 'Loading CFT data...' : 'Select CFT'}
              searchPlaceholder="Search..."
              value={formData.vehicleCapacityCft}
              onChange={item =>
                handleInputChange('vehicleCapacityCft', item.value)
              }
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              search
              maxHeight={300}
              disable={!formData.vehicleType || isCftLoading}
            />
            {errors?.vehicleCapacityCft && (
              <Text style={styles.errorText}>{errors.vehicleCapacityCft}</Text>
            )}
          </View> */}

          {/* CFT Selection */}
          {selectedBranchType !== 'bricks' && BranchesCount[0].userBranchCategoryType !== "bricks" && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>CFT*</Text>
              <Dropdown
                style={[
                  styles.dropdown,
                  errors?.vehicleCapacityCft && styles.inputError,
                ]}
                data={getCftOptions()}
                labelField="label"
                valueField="value"
                placeholder={
                  isCftLoading ? 'Loading CFT data...' : 'Select CFT'
                }
                searchPlaceholder="Search..."
                value={formData.vehicleCapacityCft}
                onChange={item =>
                  handleInputChange('vehicleCapacityCft', item.value)
                }
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                search
                maxHeight={300}
                disable={!formData.vehicleType || isCftLoading}
              />
              {errors?.vehicleCapacityCft && (
                <Text style={styles.errorText}>
                  {errors.vehicleCapacityCft}
                </Text>
              )}
            </View>
          )}

          {/* Vehicle Category */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Vehicle Category*</Text>
            <Dropdown
              style={[
                styles.dropdown,
                errors?.vehicleCategory && styles.inputError,
              ]}
              data={VEHICLECATEGORY}
              labelField="label"
              valueField="value"
              placeholder="Select Vehicle Category"
              searchPlaceholder="Search..."
              value={formData.vehicleCategory}
              onChange={item =>
                handleInputChange('vehicleCategory', item.value)
              }
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              search
              maxHeight={300}
            />
            {errors?.vehicleCategory && (
              <Text style={styles.errorText}>{errors.vehicleCategory}</Text>
            )}
          </View>

          {/* Status */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Status*</Text>
            <Dropdown
              style={styles.dropdown}
              data={STATUS}
              labelField="label"
              valueField="value"
              placeholder="Select status"
              value={formData.vehicleStatusBranch}
              onChange={item =>
                handleInputChange('vehicleStatusBranch', item.value)
              }
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              maxHeight={300}
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.submitButton,
                (isLoading || (editMode && !hasChanges)) &&
                styles.disabledButton,
              ]}
              onPress={handleSubmit}
              disabled={isLoading || (editMode && !hasChanges)}>
              <Text style={styles.submitButtonText}>
                {editMode ? 'UPDATE' : 'ADD VEHICLE'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setOpenModal(false)}
              disabled={isLoading}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </VehicleBottomSheet>
  );
};

const styles = StyleSheet.create({
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#333333',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    height: 48,
    paddingHorizontal: 16,
    fontSize: 14,
    borderRadius: 25,
    borderWidth: 1,
    color:'#000',
    backgroundColor: '#EFEFF4',
    borderColor: '#4E4B6659',
  },
  disabledInput: {
    backgroundColor: '#f5f5f5',
    color: '#666666',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 8,
  },
  helperText: {
    color: '#666666',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 8,
  },
  dropdown: {
    height: 48,
    borderWidth: 1,
    borderRadius: 25,
    backgroundColor: '#EFEFF4',
    borderColor: '#4E4B6659',
    paddingHorizontal: 16,
  },
  placeholderStyle: {
    fontSize: 14,
    color: '#666666',
  },
  selectedTextStyle: {
    fontSize: 14,
    color: '#333333',
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 14,
  },
  buttonContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: '#1FBF21',
    height: 58,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFC5C5',
    width: 155,
    height: 38,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 40,
  },
  cancelButtonText: {
    color: '#333333',
    fontSize: 16,
  },
});

export default AddVehicle;