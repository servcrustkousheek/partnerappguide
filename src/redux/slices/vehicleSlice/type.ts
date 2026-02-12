// src/redux/slices/vehicleSlice/type.ts

export type VehicleStatus = 'available' | 'on_trip' | 'assigned' | 'Inactive';

export type VehicleCategory = 'tractor' | '6_wheel' | '10_wheel' | 'pickup' | 'bike';

export interface Vehicle {
  id: string;
  vehicleNumber: string;
  category: VehicleCategory;
  categoryName: string;
  ownerName: string;
  phoneNumber: string;
  status: VehicleStatus;
  location?: string;
  locationName?: string;
  lastUpdated: string;
  driverName?: string;
  vehicleType?: string;
}

export interface VehicleCategoryStats {
  id: string;
  name: string;
  category: VehicleCategory;
  icon: string;
  utilizationRate: number;
  availableVehicles: number;
  inTransitVehicles: number;
  availableDrivers: number;
  weeklyChange: number;
  totalVehicles: number;
}

export interface FleetSummary {
  totalVehicles: number;
  availableVehicles: number;
  inUseVehicles: number;
  assignedVehicles: number;
  inactiveVehicles: number;
}

export interface VehicleFilters {
  status?: VehicleStatus[];
  category?: VehicleCategory;
  searchQuery?: string;
  sortBy?: 'newest' | 'oldest' | 'name' | 'status';
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface VehicleState {
  // Fleet Summary
  fleetSummary: FleetSummary | null;

  // Categories
  categories: VehicleCategoryStats[];
  categoriesLoading: boolean;

  // Vehicles List
  vehicles: Vehicle[];
  vehiclesLoading: boolean;
  vehiclesPagination: PaginationMeta | null;

  // Selected Category/Vehicle
  selectedCategory: VehicleCategory | null;
  selectedVehicle: Vehicle | null;

  // Filters
  filters: VehicleFilters;

  // Loading States
  loading: {
    fetchFleetSummary: boolean;
    fetchCategories: boolean;
    fetchVehicles: boolean;
    updateVehicle: boolean;
  };

  // Error States
  error: string | null;
}

// API Response Types
export interface FetchVehiclesParams {
  category?: VehicleCategory;
  page?: number;
  limit?: number;
  filters?: VehicleFilters;
}

export interface FetchVehiclesResponse {
  vehicles: Vehicle[];
  pagination: PaginationMeta;
}

export interface UpdateVehicleParams {
  vehicleId: string;
  data: Partial<Vehicle>;
}
