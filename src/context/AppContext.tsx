import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  User,
  Driver,
  Vehicle,
  Product,
  Order,
  Allocation,
  Hub,
  Inventory,
  GPSUpdate,
} from '../types';

interface AppContextType {
  // State
  users: User[];
  drivers: Driver[];
  vehicles: Vehicle[];
  products: Product[];
  orders: Order[];
  allocations: Allocation[];
  hubs: Hub[];
  inventory: Inventory[];
  gpsUpdates: GPSUpdate[];
  currentUser: User | null;
  loading: boolean;
  error: string | null;

  // Auth
  setCurrentUser: (user: User | null) => void;
  logout: () => void;

  // Hub CRUD
  addHub: (hub: Omit<Hub, 'id'>) => void;
  updateHub: (id: string, hub: Partial<Hub>) => void;
  deleteHub: (id: string) => void;

  // Driver CRUD
  addDriver: (driver: Omit<Driver, 'id'>) => void;
  updateDriver: (id: string, driver: Partial<Driver>) => void;
  deleteDriver: (id: string) => void;

  // Vehicle CRUD
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateVehicle: (id: string, vehicle: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;

  // Product CRUD
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Order CRUD
  addOrder: (order: Omit<Order, 'id' | 'createdAt'>) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  assignDriver: (orderId: string, driverId: string, vehicleId: string) => void;

  // Allocation CRUD
  addAllocation: (allocation: Omit<Allocation, 'id'>) => void;
  updateAllocation: (id: string, allocation: Partial<Allocation>) => void;
  deleteAllocation: (id: string) => void;
  checkAllocationConflict: (vehicleId: string, date: string, excludeId?: string) => boolean;

  // Inventory
  updateInventory: (id: string, quantity: number) => void;
  getInventoryByHub: (hubId: string) => Inventory[];

  // Helper functions
  getDriverById: (id: string) => Driver | undefined;
  getVehicleById: (id: string) => Vehicle | undefined;
  getProductById: (id: string) => Product | undefined;
  getLatestGPSForVehicle: (vehicleId: string) => GPSUpdate | undefined;
  getActiveAllocations: () => Allocation[];
  addGPSUpdate: (gpsUpdate: Omit<GPSUpdate, 'id'>) => void;
  refreshData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

const generateId = () => Math.random().toString(36).substr(2, 9);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Initialize with sample data
  const [users] = useState<User[]>([
    {
      id: '1',
      email: 'admin@fleet.com',
      password: 'admin123',
      name: 'Admin User',
      role: 'admin',
    },
    {
      id: 'u-d1',
      email: 'john@fleet.com',
      password: 'driver123',
      name: 'John Smith',
      role: 'driver',
      driverId: 'd1',
    },
    {
      id: 'u-d2',
      email: 'sarah@fleet.com',
      password: 'driver123',
      name: 'Sarah Johnson',
      role: 'driver',
      driverId: 'd2',
    },
    {
      id: 'u-d3',
      email: 'mike@fleet.com',
      password: 'driver123',
      name: 'Mike Williams',
      role: 'driver',
      driverId: 'd3',
    },
  ]);

  const [drivers, setDrivers] = useState<Driver[]>([
    {
      id: 'd1',
      name: 'John Smith',
      licenseNumber: 'DL123456',
      phone: '+1-555-0101',
      email: 'john@fleet.com',
      status: 'active',
    },
    {
      id: 'd2',
      name: 'Sarah Johnson',
      licenseNumber: 'DL789012',
      phone: '+1-555-0102',
      email: 'sarah@fleet.com',
      status: 'active',
    },
    {
      id: 'd3',
      name: 'Mike Williams',
      licenseNumber: 'DL345678',
      phone: '+1-555-0103',
      email: 'mike@fleet.com',
      status: 'active',
    },
  ]);

  const [vehicles, setVehicles] = useState<Vehicle[]>([
    {
      id: 'v1',
      registrationNumber: 'ABC-1234',
      make: 'Ford',
      model: 'Transit',
      year: 2022,
      capacity: 1500,
      status: 'available',
    },
    {
      id: 'v2',
      registrationNumber: 'DEF-5678',
      make: 'Mercedes',
      model: 'Sprinter',
      year: 2023,
      capacity: 2000,
      status: 'available',
    },
    {
      id: 'v3',
      registrationNumber: 'GHI-9012',
      make: 'Toyota',
      model: 'Hiace',
      year: 2021,
      capacity: 1000,
      status: 'available',
    },
  ]);

  const [products, setProducts] = useState<Product[]>([
    {
      id: 'p1',
      name: 'Electronics Package',
      category: 'Electronics',
      price: 500,
      stockQuantity: 100,
    },
    {
      id: 'p2',
      name: 'Food Supplies',
      category: 'Food',
      price: 200,
      stockQuantity: 250,
    },
    {
      id: 'p3',
      name: 'Medical Supplies',
      category: 'Healthcare',
      price: 800,
      stockQuantity: 50,
    },
  ]);

  const [hubs, setHubs] = useState<Hub[]>([
    {
      id: 'h1',
      name: 'Main Distribution Hub',
      address: '123 Warehouse St, Industrial Area',
      latitude: 40.7128,
      longitude: -74.0060,
      type: 'hub',
    },
    {
      id: 'h2',
      name: 'North Terminal',
      address: '456 Terminal Rd, North District',
      latitude: 40.7580,
      longitude: -73.9855,
      type: 'terminal',
    },
    {
      id: 'h3',
      name: 'South Terminal',
      address: '789 Depot Ave, South Zone',
      latitude: 40.6782,
      longitude: -73.9442,
      type: 'terminal',
    },
  ]);

  const [inventory, setInventory] = useState<Inventory[]>([
    { id: 'i1', hubId: 'h1', productId: 'p1', quantity: 100, minStockLevel: 50, lastUpdated: new Date().toISOString() },
    { id: 'i2', hubId: 'h1', productId: 'p2', quantity: 250, minStockLevel: 100, lastUpdated: new Date().toISOString() },
    { id: 'i3', hubId: 'h1', productId: 'p3', quantity: 50, minStockLevel: 30, lastUpdated: new Date().toISOString() },
    { id: 'i4', hubId: 'h2', productId: 'p1', quantity: 30, minStockLevel: 50, lastUpdated: new Date().toISOString() },
    { id: 'i5', hubId: 'h2', productId: 'p2', quantity: 80, minStockLevel: 100, lastUpdated: new Date().toISOString() },
    { id: 'i6', hubId: 'h3', productId: 'p1', quantity: 60, minStockLevel: 50, lastUpdated: new Date().toISOString() },
    { id: 'i7', hubId: 'h3', productId: 'p3', quantity: 10, minStockLevel: 30, lastUpdated: new Date().toISOString() },
  ]);

  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'order-1',
      productId: 'p1',
      destinationId: 'h3',
      productCode: 'diesel',
      destination: 'South Terminal',
      destinationLat: 40.6782,
      destinationLng: -73.9442,
      quantity: 10,
      deliveryDate: new Date().toISOString().split('T')[0],
      assignedDriverId: 'd1',
      assignedVehicleId: 'v1',
      status: 'assigned',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'order-2',
      productId: 'p2',
      destinationId: 'h2',
      productCode: 'petrol',
      destination: 'North Terminal',
      destinationLat: 40.7580,
      destinationLng: -73.9855,
      quantity: 25,
      deliveryDate: new Date().toISOString().split('T')[0],
      assignedDriverId: 'd2',
      assignedVehicleId: 'v2',
      status: 'in_progress',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'order-3',
      productId: 'p1',
      destinationId: 'h2',
      productCode: 'diesel',
      destination: 'North Terminal',
      destinationLat: 40.7580,
      destinationLng: -73.9855,
      quantity: 15,
      deliveryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assignedDriverId: 'd3',
      assignedVehicleId: 'v3',
      status: 'assigned',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'order-4',
      productId: 'p2',
      destinationId: 'h3',
      productCode: 'petrol',
      destination: 'South Terminal',
      destinationLat: 40.6782,
      destinationLng: -73.9442,
      quantity: 30,
      deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'pending',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ]);

  const [allocations, setAllocations] = useState<Allocation[]>([
    {
      id: 'alloc-1',
      driverId: 'd1',
      vehicleId: 'v1',
      date: new Date().toISOString().split('T')[0],
      orderIds: ['order-1'],
      shiftStarted: true,
      shiftEnded: false,
      startTime: new Date(new Date().setHours(8, 0, 0, 0)).toISOString(),
    },
    {
      id: 'alloc-2',
      driverId: 'd2',
      vehicleId: 'v2',
      date: new Date().toISOString().split('T')[0],
      orderIds: ['order-2'],
      shiftStarted: true,
      shiftEnded: false,
      startTime: new Date(new Date().setHours(8, 30, 0, 0)).toISOString(),
    },
    {
      id: 'alloc-3',
      driverId: 'd3',
      vehicleId: 'v3',
      date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      orderIds: ['order-3'],
      shiftStarted: false,
      shiftEnded: false,
    },
  ]);

  const [gpsUpdates, setGPSUpdates] = useState<GPSUpdate[]>([
    {
      id: 'gps-1',
      driverId: 'd1',
      vehicleId: 'v1',
      latitude: 40.7200,
      longitude: -74.0050,
      timestamp: new Date().toISOString(),
      speed: 45,
    },
    {
      id: 'gps-2',
      driverId: 'd2',
      vehicleId: 'v2',
      latitude: 40.7450,
      longitude: -73.9900,
      timestamp: new Date().toISOString(),
      speed: 35,
    },
  ]);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = () => {
    setCurrentUser(null);
  };

  // Hub CRUD
  const addHub = (hub: Omit<Hub, 'id'>) => {
    const newHub = { ...hub, id: generateId() };
    setHubs([...hubs, newHub]);
  };

  const updateHub = (id: string, hub: Partial<Hub>) => {
    setHubs(hubs.map(h => (h.id === id ? { ...h, ...hub } : h)));
  };

  const deleteHub = (id: string) => {
    setHubs(hubs.filter(h => h.id !== id));
  };

  // Driver CRUD
  const addDriver = (driver: Omit<Driver, 'id'>) => {
    const newDriver = { ...driver, id: generateId() };
    setDrivers([...drivers, newDriver]);
  };

  const updateDriver = (id: string, driver: Partial<Driver>) => {
    setDrivers(drivers.map(d => (d.id === id ? { ...d, ...driver } : d)));
  };

  const deleteDriver = (id: string) => {
    setDrivers(drivers.filter(d => d.id !== id));
  };

  // Vehicle CRUD
  const addVehicle = (vehicle: Omit<Vehicle, 'id'>) => {
    const newVehicle = { ...vehicle, id: generateId() };
    setVehicles([...vehicles, newVehicle]);
  };

  const updateVehicle = (id: string, vehicle: Partial<Vehicle>) => {
    setVehicles(vehicles.map(v => (v.id === id ? { ...v, ...vehicle } : v)));
  };

  const deleteVehicle = (id: string) => {
    setVehicles(vehicles.filter(v => v.id !== id));
  };

  // Product CRUD
  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: generateId() };
    setProducts([...products, newProduct]);
  };

  const updateProduct = (id: string, product: Partial<Product>) => {
    setProducts(products.map(p => (p.id === id ? { ...p, ...product } : p)));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  // Order CRUD
  const addOrder = (order: Omit<Order, 'id' | 'createdAt'>) => {
    const newOrder = { ...order, id: generateId(), createdAt: new Date().toISOString() };
    setOrders([...orders, newOrder]);
  };

  const updateOrder = (id: string, order: Partial<Order>) => {
    setOrders(orders.map(o => (o.id === id ? { ...o, ...order } : o)));
  };

  const deleteOrder = (id: string) => {
    setOrders(orders.filter(o => o.id !== id));
  };

  const assignDriver = (orderId: string, driverId: string, vehicleId: string) => {
    setOrders(orders.map(o =>
      o.id === orderId ? { ...o, assignedDriverId: driverId, status: 'assigned' as const } : o
    ));
    setVehicles(vehicles.map(v =>
      v.id === vehicleId ? { ...v, status: 'in-use' as const } : v
    ));
    setDrivers(drivers.map(d =>
      d.id === driverId ? { ...d, status: 'inactive' as const } : d
    ));
  };

  // Allocation CRUD
  const addAllocation = (allocation: Omit<Allocation, 'id'>) => {
    const newAllocation = { ...allocation, id: generateId() };
    setAllocations([...allocations, newAllocation]);
  };

  const updateAllocation = (id: string, allocation: Partial<Allocation>) => {
    setAllocations(allocations.map(a => (a.id === id ? { ...a, ...allocation } : a)));
  };

  const deleteAllocation = (id: string) => {
    setAllocations(allocations.filter(a => a.id !== id));
  };

  const checkAllocationConflict = (vehicleId: string, date: string, excludeId?: string): boolean => {
    return allocations.some(
      a => a.vehicleId === vehicleId && a.date === date && a.id !== excludeId
    );
  };

  // Inventory
  const updateInventory = (id: string, quantity: number) => {
    setInventory(inventory.map(i =>
      i.id === id ? { ...i, quantity, lastUpdated: new Date().toISOString() } : i
    ));
  };

  const getInventoryByHub = (hubId: string): Inventory[] => {
    return inventory.filter(i => i.hubId === hubId);
  };

  // Helper functions
  const getDriverById = (id: string): Driver | undefined => {
    return drivers.find(d => d.id === id);
  };

  const getVehicleById = (id: string): Vehicle | undefined => {
    return vehicles.find(v => v.id === id);
  };

  const getProductById = (id: string): Product | undefined => {
    return products.find(p => p.id === id);
  };

  const getLatestGPSForVehicle = (vehicleId: string): GPSUpdate | undefined => {
    const vehicleGPSUpdates = gpsUpdates.filter(gps => gps.vehicleId === vehicleId);
    if (vehicleGPSUpdates.length === 0) return undefined;
    return vehicleGPSUpdates.reduce((latest, current) =>
      new Date(current.timestamp) > new Date(latest.timestamp) ? current : latest
    );
  };

  const getActiveAllocations = (): Allocation[] => {
    const today = new Date().toISOString().split('T')[0];
    return allocations.filter(a => a.date === today && a.shiftStarted && !a.shiftEnded);
  };

  const addGPSUpdate = (gpsUpdate: Omit<GPSUpdate, 'id'>) => {
    const newGPSUpdate = { ...gpsUpdate, id: generateId() };
    setGPSUpdates([...gpsUpdates, newGPSUpdate]);
  };

  const refreshData = () => {
    // This function would normally fetch data from an API
    // For now, it's a placeholder for future API integration
    setLoading(true);
    setTimeout(() => setLoading(false), 500);
  };

  const value: AppContextType = {
    users,
    drivers,
    vehicles,
    products,
    orders,
    allocations,
    hubs,
    inventory,
    gpsUpdates,
    currentUser,
    loading,
    error,
    setCurrentUser,
    logout,
    addHub,
    updateHub,
    deleteHub,
    addDriver,
    updateDriver,
    deleteDriver,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addProduct,
    updateProduct,
    deleteProduct,
    addOrder,
    updateOrder,
    deleteOrder,
    assignDriver,
    addAllocation,
    updateAllocation,
    deleteAllocation,
    checkAllocationConflict,
    updateInventory,
    getInventoryByHub,
    getDriverById,
    getVehicleById,
    getProductById,
    getLatestGPSForVehicle,
    getActiveAllocations,
    addGPSUpdate,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
