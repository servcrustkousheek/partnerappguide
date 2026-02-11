// src/redux/slices/vehicleSlice/vehicle.slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  VehicleState,
  Vehicle,
  VehicleCategoryStats,
  FleetSummary,
  VehicleFilters,
  VehicleCategory,
  PaginationMeta,
  FetchVehiclesResponse,
} from './type';
import {
  fetchFleetSummaryThunk,
  fetchVehicleCategoriesThunk,
  fetchVehiclesByCategoryThunk,
  updateVehicleThunk,
  addVehicleThunk,
} from './vehicle.thunk';

const initialState: VehicleState = {
  fleetSummary: null,
  categories: [],
  categoriesLoading: false,
  vehicles: [],
  vehiclesLoading: false,
  vehiclesPagination: null,
  selectedCategory: null,
  selectedVehicle: null,
  filters: {},
  loading: {
    fetchFleetSummary: false,
    fetchCategories: false,
    fetchVehicles: false,
    updateVehicle: false,
  },
  error: null,
};

const vehicleSlice = createSlice({
  name: 'vehicle',
  initialState,
  reducers: {
    setSelectedCategory: (state, action: PayloadAction<VehicleCategory | null>) => {
      state.selectedCategory = action.payload;
      if (action.payload !== state.selectedCategory) {
        state.vehicles = [];
        state.vehiclesPagination = null;
      }
    },

    setSelectedVehicle: (state, action: PayloadAction<Vehicle | null>) => {
      state.selectedVehicle = action.payload;
    },

    setFilters: (state, action: PayloadAction<VehicleFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    resetFilters: (state) => {
      state.filters = {};
    },

    clearVehicles: (state) => {
      state.vehicles = [];
      state.vehiclesPagination = null;
    },

    clearError: (state) => {
      state.error = null;
    },

    updateLocalVehicle: (state, action: PayloadAction<Vehicle>) => {
      const index = state.vehicles.findIndex((v) => v.id === action.payload.id);
      if (index !== -1) {
        state.vehicles[index] = action.payload;
      }
      if (state.selectedVehicle?.id === action.payload.id) {
        state.selectedVehicle = action.payload;
      }
    },
  },

  extraReducers: (builder) => {
    // ========== Fetch Fleet Summary ==========
    builder
      .addCase(fetchFleetSummaryThunk.pending, (state) => {
        state.loading.fetchFleetSummary = true;
        state.error = null;
      })
      .addCase(
        fetchFleetSummaryThunk.fulfilled,
        (state, action: PayloadAction<FleetSummary>) => {
          state.loading.fetchFleetSummary = false;
          state.fleetSummary = action.payload;
        }
      )
      .addCase(fetchFleetSummaryThunk.rejected, (state, action) => {
        state.loading.fetchFleetSummary = false;
        state.error = action.payload as string;
      });

    // ========== Fetch Vehicle Categories ==========
    builder
      .addCase(fetchVehicleCategoriesThunk.pending, (state) => {
        state.loading.fetchCategories = true;
        state.categoriesLoading = true;
        state.error = null;
      })
      .addCase(
        fetchVehicleCategoriesThunk.fulfilled,
        (state, action: PayloadAction<VehicleCategoryStats[]>) => {
          state.loading.fetchCategories = false;
          state.categoriesLoading = false;
          state.categories = action.payload;
        }
      )
      .addCase(fetchVehicleCategoriesThunk.rejected, (state, action) => {
        state.loading.fetchCategories = false;
        state.categoriesLoading = false;
        state.error = action.payload as string;
      });

    // ========== Fetch Vehicles by Category ==========
    builder
      .addCase(fetchVehiclesByCategoryThunk.pending, (state) => {
        state.loading.fetchVehicles = true;
        state.vehiclesLoading = true;
        state.error = null;
      })
      .addCase(
        fetchVehiclesByCategoryThunk.fulfilled,
        (state, action: PayloadAction<FetchVehiclesResponse>) => {
          state.loading.fetchVehicles = false;
          state.vehiclesLoading = false;

          const { vehicles, pagination } = action.payload;

          if (pagination.currentPage === 1) {
            state.vehicles = vehicles;
          } else {
            state.vehicles = [...state.vehicles, ...vehicles];
          }

          state.vehiclesPagination = pagination;
        }
      )
      .addCase(fetchVehiclesByCategoryThunk.rejected, (state, action) => {
        state.loading.fetchVehicles = false;
        state.vehiclesLoading = false;
        state.error = action.payload as string;
      });

    // ========== Update Vehicle ==========
    builder
      .addCase(updateVehicleThunk.pending, (state) => {
        state.loading.updateVehicle = true;
        state.error = null;
      })
      .addCase(
        updateVehicleThunk.fulfilled,
        (state, action: PayloadAction<Vehicle>) => {
          state.loading.updateVehicle = false;

          const index = state.vehicles.findIndex((v) => v.id === action.payload.id);
          if (index !== -1) {
            state.vehicles[index] = action.payload;
          }

          if (state.selectedVehicle?.id === action.payload.id) {
            state.selectedVehicle = action.payload;
          }
        }
      )
      .addCase(updateVehicleThunk.rejected, (state, action) => {
        state.loading.updateVehicle = false;
        state.error = action.payload as string;
      });

    // ========== Add Vehicle ==========
    builder
      .addCase(addVehicleThunk.pending, (state) => {
        state.loading.updateVehicle = true;
        state.error = null;
      })
      .addCase(addVehicleThunk.fulfilled, (state, action: PayloadAction<Vehicle>) => {
        state.loading.updateVehicle = false;
        
        // Add to vehicles list
        state.vehicles.unshift(action.payload);
        
        // Update pagination
        if (state.vehiclesPagination) {
          state.vehiclesPagination.totalItems += 1;
        }
        
        // Update fleet summary
        if (state.fleetSummary) {
          state.fleetSummary.totalVehicles += 1;
          state.fleetSummary.availableVehicles += 1;
        }
      })
      .addCase(addVehicleThunk.rejected, (state, action) => {
        state.loading.updateVehicle = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setSelectedCategory,
  setSelectedVehicle,
  setFilters,
  resetFilters,
  clearVehicles,
  clearError,
  updateLocalVehicle,
} = vehicleSlice.actions;

export const vehicleReducer = vehicleSlice.reducer;