// src/services/mockVehicleData.ts
/**
 * Mock data service for Vehicle Management
 * This provides fake data for development and testing
 * Replace with actual API calls in production
 */

import {
  Vehicle,
  VehicleCategoryStats,
  FleetSummary,
  FetchVehiclesResponse,
  VehicleCategory,
  VehicleStatus,
} from '../redux/slices/vehicleSlice/type';

// Generate mock fleet summary
export const getMockFleetSummary = (): FleetSummary => ({
  totalVehicles: 228,
  availableVehicles: 161,
  inUseVehicles: 47,
  assignedVehicles: 12,
  inactiveVehicles: 20,
});

// Generate mock vehicle categories
export const getMockVehicleCategories = (): VehicleCategoryStats[] => [
  {
    id: '1',
    name: 'Tractor',
    category: 'tractor',
    icon: '🚜',
    utilizationRate: 21,
    availableVehicles: 52,
    inTransitVehicles: 14,
    availableDrivers: 14,
    weeklyChange: 12,
    totalVehicles: 66,
  },
  {
    id: '2',
    name: '6 Wheel',
    category: '6_wheel',
    icon: '🚚',
    utilizationRate: 75,
    availableVehicles: 30,
    inTransitVehicles: 16,
    availableDrivers: 14,
    weeklyChange: -2,
    totalVehicles: 46,
  },
  {
    id: '3',
    name: '10 Wheel',
    category: '10_wheel',
    icon: '🚛',
    utilizationRate: 45,
    availableVehicles: 25,
    inTransitVehicles: 8,
    availableDrivers: 10,
    weeklyChange: 5,
    totalVehicles: 33,
  },
  {
    id: '4',
    name: 'Pickup',
    category: 'pickup',
    icon: '🚙',
    utilizationRate: 60,
    availableVehicles: 40,
    inTransitVehicles: 7,
    availableDrivers: 18,
    weeklyChange: 8,
    totalVehicles: 47,
  },
  {
    id: '5',
    name: 'Bike',
    category: 'bike',
    icon: '🏍️',
    utilizationRate: 35,
    availableVehicles: 14,
    inTransitVehicles: 2,
    availableDrivers: 6,
    weeklyChange: -3,
    totalVehicles: 16,
  },
];

// Generate mock vehicles for a category
export const getMockVehicles = (
  category: VehicleCategory,
  page: number = 1,
  limit: number = 10,
): FetchVehiclesResponse => {
  // Helper function to get category name
  const getCategoryName = (cat: VehicleCategory): string => {
    switch (cat) {
      case 'tractor':
        return 'Tractor';
      case '6_wheel':
        return '6 Wheel';
      case '10_wheel':
        return '10 Wheel';
      case 'pickup':
        return 'Pickup';
      case 'bike':
        return 'Bike';
      default:
        return 'Unknown';
    }
  };

  const categoryName = getCategoryName(category);

  const allVehicles: Vehicle[] = [
    // Available Vehicles
    {
      id: '1',
      vehicleNumber: 'TS00AP1212',
      category,
      categoryName,
      ownerName: 'Surya Erapaneni',
      phoneNumber: '+91 98765 43210',
      status: 'available',
      locationName: 'Warehouse A',
      lastUpdated: 'Just now',
    },
    {
      id: '4',
      vehicleNumber: 'TS00AP1215',
      category,
      categoryName,
      ownerName: 'Ravi Kumar',
      phoneNumber: '+91 98765 43213',
      status: 'available',
      locationName: 'Warehouse C',
      lastUpdated: '5 mins ago',
    },
    {
      id: '7',
      vehicleNumber: 'TS00AP1220',
      category,
      categoryName,
      ownerName: 'Suresh',
      phoneNumber: '+91 98765 43216',
      status: 'available',
      locationName: 'Warehouse A',
      lastUpdated: '10 mins ago',
    },
    // On Trip Vehicles
    {
      id: '2',
      vehicleNumber: 'TS00AP5758',
      category,
      categoryName,
      ownerName: 'Yaswanth',
      phoneNumber: '+91 98765 43211',
      status: 'on_trip',
      locationName: 'Warehouse B',
      lastUpdated: 'Just now',
      driverName: 'Yaswanth',
      vehicleType: 'Express Delivery',
    },
    {
      id: '5',
      vehicleNumber: 'TS00AP5761',
      category,
      categoryName,
      ownerName: 'Kiran',
      phoneNumber: '+91 98765 43214',
      status: 'on_trip',
      locationName: 'En Route',
      lastUpdated: '15 mins ago',
      driverName: 'Kiran',
      vehicleType: 'Standard',
    },
    {
      id: '8',
      vehicleNumber: 'TS00AP5765',
      category,
      categoryName,
      ownerName: 'Ramesh',
      phoneNumber: '+91 98765 43217',
      status: 'on_trip',
      locationName: 'Highway',
      lastUpdated: '20 mins ago',
      driverName: 'Ramesh',
      vehicleType: 'Express Delivery',
    },
    // Inactive Vehicles
    {
      id: '3',
      vehicleNumber: 'TS00AP1111',
      category,
      categoryName,
      ownerName: 'Mohit',
      phoneNumber: '+91 98765 43212',
      status: 'Inactive',
      locationName: 'Service Center',
      lastUpdated: '2 hours ago',
    },
    {
      id: '6',
      vehicleNumber: 'TS00AP1116',
      category,
      categoryName,
      ownerName: 'Anil',
      phoneNumber: '+91 98765 43215',
      status: 'Inactive',
      locationName: 'Service Center',
      lastUpdated: '3 hours ago',
    },
    {
      id: '9',
      vehicleNumber: 'TS00AP1118',
      category,
      categoryName,
      ownerName: 'Vijay',
      phoneNumber: '+91 98765 43218',
      status: 'Inactive',
      locationName: 'Service Center',
      lastUpdated: '4 hours ago',
    },
    // Additional vehicles for pagination
    ...Array.from({ length: 17 }, (_, i) => ({
      id: `${i + 10}`,
      vehicleNumber: `TS00AP${String(1300 + i).padStart(4, '0')}`,
      category,
      categoryName,
      ownerName: `Driver ${i + 1}`,
      phoneNumber: `+91 98765 ${String(43220 + i).padStart(5, '0')}`,
      status: (['available', 'on_trip', 'assigned', 'Inactive'] as VehicleStatus[])[i % 4],
      locationName: ['Warehouse A', 'Warehouse B', 'Depot C', 'Service Center'][i % 4],
      lastUpdated: `${(i + 1) * 5} mins ago`,
      ...(i % 4 === 1 && {
        driverName: `Driver ${i + 1}`,
        vehicleType: i % 2 === 0 ? 'Express Delivery' : 'Standard',
      }),
    })),
  ];

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedVehicles = allVehicles.slice(startIndex, endIndex);

  return {
    vehicles: paginatedVehicles,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(allVehicles.length / limit),
      pageSize: limit,
      totalItems: allVehicles.length,
      hasNextPage: endIndex < allVehicles.length,
      hasPreviousPage: page > 1,
    },
  };
};

// Simulate API delay
export const delay = (ms: number = 800) => new Promise((resolve) => setTimeout(resolve, ms));
