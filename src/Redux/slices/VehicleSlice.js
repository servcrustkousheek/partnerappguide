import { createSlice } from '@reduxjs/toolkit';
import { PostDataRequest, PutDataRequest, GetDataRequest } from '../../Utils/APIKit';
import { handleApiError } from '../../ErrorScreens/HandleErrors';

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
    branches: [], // Added for branch list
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
      state.vehicles = action.payload;
      state.totalVehicles = action.payload.length;
      state.filteredVehicles = action.payload;
    },
    setBranches(state, action) {  // New reducer for branches
      state.branches = action.payload;
    },
    setSelectedVehicleType(state, action) {
      state.selectedVehicleType = action.payload;
      if (action.payload) {
        state.filteredVehicles = state.vehicles.filter(
          vehicle => vehicle.vehicleType === action.payload
        );
      } else {
        state.filteredVehicles = state.vehicles;
      }
    },
    clearVehicleType(state) {
      state.selectedVehicleType = null;
      state.filteredVehicles = state.vehicles;
    },
    setCftOptions(state, action) {
      state.cftOptions = action.payload;
    },
    setSelectedVehicle(state, action) {
      state.selectedVehicle = action.payload;
    }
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
  setSelectedVehicle
} = slice.actions;

// New action for fetching branches
export const getBranches = (companyId) => async dispatch => {
  try {
    dispatch(startLoading());
    const response = await GetDataRequest(
      `companybranches/getBranches/${companyId}`, 
      null,
      'onboard'
    );
    console.log('Branches data8:', response.data);

    if (response && (response.status === 200 || response.status === 201) && Array.isArray(response.data)) {
      const formattedBranches = response.data.map(branch => ({
        label: branch.branchName,
        value: branch.id
      }));
      dispatch(setBranches(formattedBranches));
      return formattedBranches;
    }
    throw new Error("Unexpected response from server");
  } catch (error) {
    dispatch(hasError(error.message));
    handleApiError(error, error.response?.data?.error);
    throw error;
  } finally {
    dispatch(stopLoading());
  }
};

export const getVehicles = (companyId, branchId = null) => async dispatch => {
  try {
    dispatch(startLoading());
    const body = {
      companyId: companyId,
      branchId: branchId
    };
    const response = await PostDataRequest(
      "vehicleBranchMapping/findVehicleBranchMappingForSpecificCompany",
      body,
      'default'
    );
    console.log('Vehicles:', response.data);
    dispatch(setVehicles(response.data));
    dispatch(clearVehicleType());
    return response.data;
  } catch (error) {
    dispatch(hasError(error.message));
    handleApiError(error);
    throw error;
  } finally {
    dispatch(stopLoading());
  }
};

export const fetchCftData = (branchId) => async dispatch => {
  try {
    dispatch(startLoading());
    const response = await GetDataRequest(
      `preferences/shippableVehicleCapacityBasedOnBranch/${branchId}`,
      null,
      "default"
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

export const createUpdateVehicle = (vehicleDetails, isUpdate = false) => async dispatch => {
  try {
    dispatch(startLoading());
    const response = isUpdate 
      ? await PutDataRequest(
          `/vehicleBranchMapping/${vehicleDetails.id}`,
          vehicleDetails,
          "default"
        )
      : await PostDataRequest(
          "vehicleBranchMapping/create",
          vehicleDetails,
          "default"
        );
        
    if (response?.status === 200 || response?.status === 201) {
      return response.data;
    }
    throw new Error("Operation failed");
  } catch (error) {
    dispatch(hasError(error.message));
    handleApiError(error);
    throw error;
  } finally {
    dispatch(stopLoading());
  }
};

export default slice.reducer;
