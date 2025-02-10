import {createSlice} from '@reduxjs/toolkit';
import {
  PostDataRequest,
  PutDataRequest,
  GetDataRequest,
} from '../../Utils/APIKit';
import {handleApiError} from '../../ErrorScreens/HandleErrors';
import Toast from 'react-native-toast-message';

const sortVehiclesByDate = vehicles => {
  return [...vehicles].sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return dateB - dateA;
  });
};

const slice = createSlice({
  name: 'Vehicle',
  initialState: {
    isLoading: false,
    error: null,
    vehicles: [],
    totalVehicles: 0,
    selectedVehicleType: null,
    filteredVehicles: [],
    cftOptions: {},
    selectedVehicle: null,
    branches: [],
  },
  reducers: {
    startLoading(state) {
      state.isLoading = true;
    },
    stopLoading(state) {
      state.isLoading = false;
    },
    hasError(state, action) {
      state.isLoading = false;
      state.error = action.payload;
    },
    setVehicles(state, action) {
      // Sort vehicles by createdAt date in descending order
      const sortedVehicles = sortVehiclesByDate(action.payload);
      state.vehicles = sortedVehicles;
      state.totalVehicles = sortedVehicles.length;
      state.filteredVehicles = sortedVehicles;
    },
    setBranches(state, action) {
      state.branches = action.payload;
    },
    setSelectedVehicleType(state, action) {
      state.selectedVehicleType = action.payload;
      if (action.payload) {
        // Filter and maintain sort order
        const filtered = state.vehicles.filter(
          vehicle => vehicle.vehicleType === action.payload,
        );
        state.filteredVehicles = sortVehiclesByDate(filtered);
      } else {
        state.filteredVehicles = sortVehiclesByDate(state.vehicles);
      }
    },
    clearVehicleType(state) {
      state.selectedVehicleType = null;
      state.filteredVehicles = sortVehiclesByDate(state.vehicles);
    },
    setCftOptions(state, action) {
      state.cftOptions = action.payload;
    },
    setSelectedVehicle(state, action) {
      state.selectedVehicle = action.payload;
    },
    // Add a new reducer for adding single vehicle
    addNewVehicle(state, action) {
      const newVehicle = action.payload;
      state.vehicles = sortVehiclesByDate([newVehicle, ...state.vehicles]);
      state.totalVehicles = state.vehicles.length;

      // Update filtered vehicles if necessary
      if (
        !state.selectedVehicleType ||
        state.selectedVehicleType === newVehicle.vehicleType
      ) {
        state.filteredVehicles = sortVehiclesByDate([
          newVehicle,
          ...state.filteredVehicles,
        ]);
      }
    },
    // Add a new reducer for updating single vehicle
    updateExistingVehicle(state, action) {
      const updatedVehicle = action.payload;
      state.vehicles = sortVehiclesByDate(
        state.vehicles.map(vehicle =>
          vehicle.id === updatedVehicle.id ? updatedVehicle : vehicle,
        ),
      );

      // Update filtered vehicles if necessary
      if (
        !state.selectedVehicleType ||
        state.selectedVehicleType === updatedVehicle.vehicleType
      ) {
        state.filteredVehicles = sortVehiclesByDate(
          state.filteredVehicles.map(vehicle =>
            vehicle.id === updatedVehicle.id ? updatedVehicle : vehicle,
          ),
        );
      }
    },
  },
});

export const {
  startLoading,
  stopLoading,
  hasError,
  setVehicles,
  setBranches,
  setSelectedVehicleType,
  clearVehicleType,
  setCftOptions,
  setSelectedVehicle,
  // addNewVehicle,
  // updateExistingVehicle
} = slice.actions;

export const getBranches = companyId => async dispatch => {
  try {
    dispatch(startLoading());
    const response = await GetDataRequest(
      `companybranches/getBranches/${companyId}`,
      null,
      'onboard',
    );
    console.log('ALL Vehicles Branches data:', response.data);

    if (
      response &&
      (response.status === 200 || response.status === 201) &&
      Array.isArray(response.data)
    ) {
      const formattedBranches = response.data.map(branch => ({
        label: branch.branchName,
        value: branch.id,
        categoryType: branch.categoryType,
      }));
      dispatch(setBranches(formattedBranches));
      return formattedBranches;
    }
    throw new Error('Unexpected response from server');
  } catch (error) {
    dispatch(hasError(error.message));
    handleApiError(error, error.response?.data?.error);
    throw error;
  } finally {
    dispatch(stopLoading());
  }
};

// export const getBranches = companyId => async dispatch => {
//   try {
//     dispatch(startLoading());
//     const response = await GetDataRequest(
//       `companybranches/getBranches/${companyId}`,
//       null,
//       'onboard',
//     );
//     console.log('ALL Vehicles Branches data:', response.data);

//     if (
//       response &&
//       (response.status === 200 || response.status === 201) &&
//       Array.isArray(response.data)
//     ) {
//       const formattedBranches = response.data.map(branch => ({
//         label: branch.branchName,
//         value: branch.id,
//       }));
//       dispatch(setBranches(formattedBranches));
//       return formattedBranches;
//     }
//     throw new Error('Unexpected response from server');
//   } catch (error) {
//     dispatch(hasError(error.message));
//     handleApiError(error, error.response?.data?.error);
//     throw error;
//   } finally {
//     dispatch(stopLoading());
//   }
// };

export const getVehicles =
  (companyId, branchId = null) =>
  async dispatch => {
    try {
      dispatch(startLoading());
      const body = {
        companyId: companyId,
        branchId: branchId,
      };
      const response = await PostDataRequest(
        'vehicleBranchMapping/findVehicleBranchMappingForSpecificCompany',
        body,
        'default',
      );
      console.log('Vehicles:', response.data);
      dispatch(setVehicles(response.data));
      dispatch(stopLoading());
      dispatch(clearVehicleType());
      return response.data;
    } catch (error) {
      dispatch(stopLoading());
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to fetch vehicles',
      });
      dispatch(hasError(error.message));
      handleApiError(error);
      throw error;
    } finally {
      dispatch(stopLoading());
    }
  };

export const fetchCftData = branchId => async dispatch => {
  try {
    dispatch(startLoading());
    const response = await GetDataRequest(
      `preferences/shippableVehicleCapacityBasedOnBranch/${branchId}`,
      null,
      'default',
    );
    console.log('CFT Options:', response.data);
    dispatch(setCftOptions(response.data));
    return response.data;
  } catch (error) {
    dispatch(hasError(error.message));
    handleApiError(error);
    throw error;
  } finally {
    dispatch(stopLoading());
  }
};

// export const createUpdateVehicle = (vehicleDetails, isUpdate = false) => async dispatch => {
//   try {
//     dispatch(startLoading());
//     const payload = isUpdate ? vehicleDetails : {
//       ...vehicleDetails,
//       createdAt: new Date().toISOString()
//     };

//     const response = isUpdate
//       ? await PutDataRequest(
//           `/vehicleBranchMapping/${vehicleDetails.id}`,
//           payload,
//           "default"
//         )
//       : await PostDataRequest(
//           "vehicleBranchMapping/create",
//           payload,
//           "default"
//         );

//     if (response?.status === 200 || response?.status === 201) {
//       // Dispatch appropriate action based on operation type
//       if (isUpdate) {
//         dispatch(updateExistingVehicle(response.data));
//       } else {
//         dispatch(addNewVehicle(response.data));
//       }
//       return response.data;
//     }
//     throw new Error("Operation failed");
//   } catch (error) {
//     dispatch(hasError(error.message));
//     handleApiError(error);
//     throw error;
//   } finally {
//     dispatch(stopLoading());
//   }
// };

export const createUpdateVehicle =
  (vehicleDetails, isUpdate = false) =>
  async dispatch => {
    try {
      dispatch(startLoading());
      const payload = isUpdate
        ? vehicleDetails
        : {
            ...vehicleDetails,
            createdAt: new Date().toISOString(),
          };

      const response = isUpdate
        ? await PutDataRequest(
            `/vehicleBranchMapping/${vehicleDetails.id}`,
            payload,
            'default',
          )
        : await PostDataRequest(
            'vehicleBranchMapping/create',
            payload,
            'default',
          );

      if (response?.status === 200 || response?.status === 201) {
        // Refresh the entire vehicle list instead of updating state directly
        const companyId = vehicleDetails.companyId;
        const branchId = null; // This will fetch all vehicles
        await dispatch(getVehicles(companyId, branchId));
        return response.data;
      }
      throw new Error('Operation failed');
    } catch (error) {
      dispatch(hasError(error.message));
      handleApiError(error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Operation failed',
        position: 'bottom',
      });
      throw error;
    } finally {
      dispatch(stopLoading());
    }
  };

export default slice.reducer;
