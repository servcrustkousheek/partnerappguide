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
    // Select Category
    setSelectedCategory: (state, action: PayloadAction<VehicleCategory | null>) => {
      state.selectedCategory = action.payload;
      // Reset vehicles when category changes
      if (action.payload !== state.selectedCategory) {
        state.vehicles = [];
        state.vehiclesPagination = null;
      }
    },

    // Select Vehicle
    setSelectedVehicle: (state, action: PayloadAction<Vehicle | null>) => {
      state.selectedVehicle = action.payload;
    },

    // Update Filters
    setFilters: (state, action: PayloadAction<VehicleFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    // Reset Filters
    resetFilters: (state) => {
      state.filters = {};
    },

    // Clear Vehicles (useful when switching categories)
    clearVehicles: (state) => {
      state.vehicles = [];
      state.vehiclesPagination = null;
    },

    // Clear Error
    clearError: (state) => {
      state.error = null;
    },

    // Update local vehicle (optimistic update)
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

          // If it's the first page, replace; otherwise append (pagination)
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

          // Update in list
          const index = state.vehicles.findIndex((v) => v.id === action.payload.id);
          if (index !== -1) {
            state.vehicles[index] = action.payload;
          }

          // Update selected vehicle
          if (state.selectedVehicle?.id === action.payload.id) {
            state.selectedVehicle = action.payload;
          }
        }
      )
      .addCase(updateVehicleThunk.rejected, (state, action) => {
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