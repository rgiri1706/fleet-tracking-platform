// Core entity types for Fleet Tracking Platform

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'driver';
  driverId?: string; // Reference to Driver if role is 'driver'
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive';
}

export interface Vehicle {
  id: string;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  capacity: number;
  status: 'available' | 'in-use' | 'maintenance';
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stockQuantity: number;
}

export interface Order {
  id: string;
  productId?: string;
  productCode?: string; // Product code like "diesel", "petrol", etc.
  quantity: number;
  destination?: string;
  destinationId?: string;
  destinationLat?: number;
  destinationLng?: number;
  deliveryDate?: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'in-transit' | 'completed' | 'failed';
  assignedDriverId?: string;
  assignedVehicleId?: string;
  createdAt: string;
  completedAt?: string;
  failureReason?: string;
}

export interface Allocation {
  id: string;
  driverId: string;
  vehicleId: string;
  date: string;
  orderIds: string[];
  shiftStarted: boolean;
  shiftEnded: boolean;
  startTime?: string;
  endTime?: string;
}

export interface GPSUpdate {
  id: string;
  vehicleId: string;
  driverId: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  speed?: number;
}

export interface Hub {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  type: 'hub' | 'terminal';
}

export interface Inventory {
  id: string;
  hubId: string;
  productId: string;
  quantity: number;
  minStockLevel: number;
  lastUpdated: string;
}

// Extended types with joined data
export interface OrderWithProduct extends Omit<Order, 'productId'> {
  productId?: string;
  product?: Product;
}

export interface AllocationWithDetails extends Allocation {
  driver?: Driver;
  vehicle?: Vehicle;
  orders?: OrderWithProduct[];
}

export interface VehicleWithLocation extends Vehicle {
  latestGPS?: GPSUpdate;
  currentDriver?: Driver;
  currentOrders?: OrderWithProduct[];
}
