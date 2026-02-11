// src/redux/slices/vehicleSlice/vehicle.thunk.ts
import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  FleetSummary,
  VehicleCategoryStats,
  FetchVehiclesParams,
  FetchVehiclesResponse,
  UpdateVehicleParams,
  Vehicle,
} from './type';

// ⭐ Import mock data functions
import {
  getMockFleetSummary,
  getMockVehicleCategories,
  getMockVehicles,
  delay,
} from '../../../services/mockVehicleData';

// ========== Fetch Fleet Summary ==========
export const fetchFleetSummaryThunk = createAsyncThunk<
  FleetSummary,
  void,
  { rejectValue: string }
>('vehicle/fetchFleetSummary', async (_, { rejectWithValue }) => {
  try {
    console.log('🚀 Fetching fleet summary...');
    await delay(500);
    const data = getMockFleetSummary();
    console.log('✅ Fleet summary loaded:', data);
    return data;
  } catch (error: any) {
    console.error('❌ Fleet summary error:', error);
    return rejectWithValue(error.message || 'Failed to fetch fleet summary');
  }
});

// ========== Fetch Vehicle Categories ==========
export const fetchVehicleCategoriesThunk = createAsyncThunk<
  VehicleCategoryStats[],
  void,
  { rejectValue: string }
>('vehicle/fetchCategories', async (_, { rejectWithValue }) => {
  try {
    console.log('🚀 Fetching vehicle categories...');
    await delay(600);
    const data = getMockVehicleCategories();
    console.log('✅ Categories loaded:', data);
    return data;
  } catch (error: any) {
    console.error('❌ Categories error:', error);
    return rejectWithValue(error.message || 'Failed to fetch vehicle categories');
  }
});

// ========== Fetch Vehicles by Category ==========
export const fetchVehiclesByCategoryThunk = createAsyncThunk<
  FetchVehiclesResponse,
  FetchVehiclesParams,
  { rejectValue: string }
>('vehicle/fetchVehiclesByCategory', async (params, { rejectWithValue }) => {
  try {
    console.log('🚀 Fetching vehicles for category:', params.category);
    await delay(400);
    
    const { category, page = 1, limit = 10 } = params;
    
    if (!category) {
      throw new Error('Category is required');
    }
    
    const data = getMockVehicles(category, page, limit);
    console.log('✅ Vehicles loaded:', data);
    return data;
  } catch (error: any) {
    console.error('❌ Vehicles error:', error);
    return rejectWithValue(error.message || 'Failed to fetch vehicles');
  }
});

// ========== Update Vehicle ==========
export const updateVehicleThunk = createAsyncThunk<
  Vehicle,
  UpdateVehicleParams,
  { rejectValue: string }
>('vehicle/updateVehicle', async ({ vehicleId, data }, { rejectWithValue }) => {
  try {
    console.log('🚀 Updating vehicle:', vehicleId, data);
    await delay(300);
    
    // Mock: Return updated vehicle
    const updatedVehicle: Vehicle = {
      id: vehicleId,
      ...data,
    } as Vehicle;
    
    console.log('✅ Vehicle updated:', updatedVehicle);
    return updatedVehicle;
  } catch (error: any) {
    console.error('❌ Update error:', error);
    return rejectWithValue(error.message || 'Failed to update vehicle');
  }
});

// ========== Add Vehicle ==========
export interface AddVehicleParams {
  vehicleNumber: string;
  ownerName: string;
  phoneNumber: string;
  gpsDeviceId: string;
  trackingSource: string;
  vehicleType: string;
  vehicleCategory: string;
}

export const addVehicleThunk = createAsyncThunk<
  Vehicle,
  AddVehicleParams,
  { rejectValue: string }
>('vehicle/addVehicle', async (params, { rejectWithValue }) => {
  try {
    console.log('🚀 Adding new vehicle:', params);
    await delay(500);
    
    // Mock: Create new vehicle
    const newVehicle: Vehicle = {
      id: `new-${Date.now()}`,
      vehicleNumber: params.vehicleNumber,
      category: params.vehicleType as any,
      categoryName: params.vehicleType,
      ownerName: params.ownerName,
      phoneNumber: params.phoneNumber,
      status: 'available',
      lastUpdated: 'Just now',
      locationName: 'Warehouse A',
      gpsDeviceId: params.gpsDeviceId,
      trackingSource: params.trackingSource,
      vehicleCategory: params.vehicleCategory,
    } as any;
    
    console.log('✅ Vehicle added:', newVehicle);
    return newVehicle;
  } catch (error: any) {
    console.error('❌ Add vehicle error:', error);
    return rejectWithValue(error.message || 'Failed to add vehicle');
  }
});