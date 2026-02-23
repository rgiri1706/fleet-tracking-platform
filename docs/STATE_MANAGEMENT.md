# State Management

## Overview
This application uses **React Context API** for global state management, providing a centralized store for all application data and operations.

## Architecture

### Context Provider: `AppContext`

Located in `src/context/AppContext.tsx`, this is the single source of truth for application state.

#### State Structure

```typescript
interface AppContextType {
  // Data State
  hubs: Hub[];
  drivers: Driver[];
  vehicles: Vehicle[];
  orders: Order[];
  allocations: Allocation[];
  gpsUpdates: GPSUpdate[];
  products: Product[];
  loading: boolean;
  currentUser: { id: string; role: 'admin' | 'driver' } | null;

  // Actions
  fetchAllData: () => Promise<void>;

  // Hub CRUD
  addHub: (hub: Omit<Hub, 'id'>) => Promise<void>;
  updateHub: (id: string, hub: Partial<Hub>) => Promise<void>;
  deleteHub: (id: string) => Promise<void>;

  // Driver CRUD
  addDriver: (driver: Omit<Driver, 'id'>) => Promise<void>;
  updateDriver: (id: string, driver: Partial<Driver>) => Promise<void>;
  deleteDriver: (id: string) => Promise<void>;

  // Vehicle CRUD
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => Promise<void>;
  updateVehicle: (id: string, vehicle: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;

  // Order CRUD
  addOrder: (order: Omit<Order, 'id'>) => Promise<void>;
  updateOrder: (id: string, order: Partial<Order>) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;

  // Allocation CRUD
  addAllocation: (allocation: Omit<Allocation, 'id'>) => Promise<void>;
  updateAllocation: (id: string, allocation: Partial<Allocation>) => Promise<void>;
  deleteAllocation: (id: string) => Promise<void>;

  // GPS & Product
  addGPSUpdate: (update: Omit<GPSUpdate, 'id'>) => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;

  // Auth
  setCurrentUser: (user: { id: string; role: 'admin' | 'driver' } | null) => void;
}
```

## State Management Approach

### 1. Data Fetching Strategy

#### Initial Load
On app mount, `fetchAllData()` is called automatically via `useEffect`:

```typescript
useEffect(() => {
  fetchAllData();
}, []);
```

This fetches all data in parallel using `Promise.all()`:
- Hubs
- Drivers
- Vehicles
- Orders
- Allocations
- GPS Updates
- Products

#### Real-time Updates
- The FleetMap component has a 30-second auto-refresh for GPS data
- Other updates happen through user actions (CRUD operations)
- All operations immediately update local state and show results

### 2. CRUD Pattern

All CRUD operations follow a consistent pattern:

```typescript
const addEntity = async (entity: Omit<Entity, 'id'>) => {
  try {
    // 1. Call API
    const response = await entityAPI.create(entity);

    // 2. Update local state
    setEntities([...entities, response.data]);

    // 3. Show success notification
    toast.success('Entity created successfully');
  } catch (error) {
    // 4. Handle error
    console.error('Error creating entity:', error);
    toast.error('Failed to create entity');
    throw error;
  }
};
```

### 3. Optimistic vs Pessimistic Updates

**Current Implementation**: Pessimistic Updates
- Wait for API response before updating state
- Ensures data consistency
- Shows loading states during operations

**Could be Enhanced**: Optimistic Updates
- Update UI immediately
- Rollback on error
- Better perceived performance

### 4. Data Relationships

The context handles related data updates automatically:

#### Example: Completing an Order
When an order is marked as completed:
1. Order status updated to 'completed'
2. Destination hub's inventory automatically increased
3. Single `updateOrder` call handles both operations

```typescript
const updateOrder = async (id: string, order: Partial<Order>) => {
  const response = await ordersAPI.update(id, order);
  setOrders(orders.map((o) => (o.id === id ? response.data : o)));

  if (order.status === 'completed') {
    const updatedOrder = response.data;
    const hub = hubs.find(h => h.id === updatedOrder.destinationId);
    if (hub) {
      const newInventory = { ...hub.inventory };
      const productKey = updatedOrder.product as keyof typeof newInventory;
      newInventory[productKey] += updatedOrder.quantity;
      await updateHub(hub.id, { inventory: newInventory });
    }
  }
};
```

### 5. Validation Logic

#### Allocation Validation
Prevents double-booking of vehicles:

```typescript
const addAllocation = async (allocation: Omit<Allocation, 'id'>) => {
  // Check if vehicle already allocated for the date
  const existingAllocation = allocations.find(
    (a) => a.vehicleId === allocation.vehicleId && a.date === allocation.date
  );

  if (existingAllocation) {
    toast.error('Vehicle is already allocated for this date');
    throw new Error('Vehicle already allocated');
  }

  // Proceed with creation...
};
```

## Consuming State in Components

### Using the `useApp` Hook

All components access state and actions through the custom hook:

```typescript
import { useApp } from '../context/AppContext';

function MyComponent() {
  const {
    orders,
    drivers,
    loading,
    addOrder,
    updateOrder
  } = useApp();

  // Use state and actions...
}
```

### Example: Filtering Data

Components derive filtered data from context state:

```typescript
const { orders, drivers, currentUser } = useApp();

// Get today's date
const today = getTodayDate();

// Filter orders for current driver
const myOrders = orders.filter(
  (order) =>
    order.assignedDriverId === currentUser?.id &&
    order.deliveryDate.startsWith(today)
);
```

### Example: Joining Data

Components join related data client-side:

```typescript
const { allocations, vehicles, drivers } = useApp();

// Get allocation with vehicle and driver details
const allocationDetails = allocations.map((allocation) => ({
  ...allocation,
  vehicle: vehicles.find((v) => v.id === allocation.vehicleId),
  driver: drivers.find((d) => d.id === allocation.driverId),
}));
```

## State vs Props

### When to Use Context
- Global data needed by multiple components
- User authentication state
- Master data (hubs, drivers, vehicles, products)
- Transactional data (orders, allocations)

### When to Use Props
- Component-specific state (modal visibility, form data)
- Passing data to immediate children
- Event handlers
- Component configuration

## Performance Considerations

### Current Approach
- Single global context for all data
- All components re-render on any state change
- Acceptable for small-to-medium datasets

### Potential Optimizations

#### 1. Context Splitting
Could split into multiple contexts:
```typescript
<MasterDataProvider>
  <TransactionalDataProvider>
    <AuthProvider>
      <App />
    </AuthProvider>
  </TransactionalDataProvider>
</MasterDataProvider>
```

#### 2. Memoization
Could memoize context value:
```typescript
const value = useMemo(
  () => ({
    hubs,
    drivers,
    // ... all state and actions
  }),
  [hubs, drivers, /* ... */]
);
```

#### 3. Selector Pattern
Could implement selectors to prevent unnecessary re-renders:
```typescript
const useDriverOrders = (driverId: string) => {
  const { orders } = useApp();
  return useMemo(
    () => orders.filter(o => o.assignedDriverId === driverId),
    [orders, driverId]
  );
};
```

## Error Handling

### API Errors
- All CRUD operations wrapped in try-catch
- Errors logged to console
- User-friendly error messages via toast
- Errors thrown to allow component-level handling

### Validation Errors
- Client-side validation before API calls
- Toast notifications for validation failures
- Form-level error state for inline error messages

## Data Persistence

### Current Implementation
- Data persists during session via json-server
- API calls to json-server (runs on port 3001)
- Data survives page refresh (stored in db.json)

### Backend Integration
For production, replace json-server with real backend:

1. **Update API base URL** in `src/services/api.ts`:
```typescript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
```

2. **Add authentication headers**:
```typescript
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getAuthToken()}`,
  },
});
```

3. **Handle pagination** for large datasets:
```typescript
const getAll = (page: number, limit: number) =>
  api.get<Hub[]>(`/hubs?_page=${page}&_limit=${limit}`);
```

## State Debugging

### DevTools
- React DevTools: Inspect component state
- Redux DevTools: Not applicable (using Context)
- Could add custom DevTools support

### Logging
All operations logged to console:
```typescript
console.error('Error creating hub:', error);
```

### State Inspection
Can inspect state in components:
```typescript
console.log('Current state:', { hubs, drivers, orders });
```

## Migration Path

### To Redux
If app grows, could migrate to Redux:
1. Keep same action names
2. Convert context methods to Redux actions
3. Convert state to Redux store
4. Update useApp hook to use useSelector/useDispatch

### To React Query
For better server state management:
1. Replace fetchAllData with useQuery hooks
2. Replace mutations with useMutation hooks
3. Get automatic caching and refetching
4. Keep loading states handled automatically

## Best Practices Followed

1. ✅ Single source of truth (AppContext)
2. ✅ Immutable state updates (spread operators)
3. ✅ Async action handling (try-catch with promises)
4. ✅ User feedback (toast notifications)
5. ✅ Error boundaries (component-level try-catch)
6. ✅ Type safety (TypeScript interfaces)
7. ✅ Separation of concerns (API layer separate from context)

## Testing State Management

### Unit Tests
Test context provider in isolation:
```typescript
import { renderHook, act } from '@testing-library/react-hooks';
import { AppProvider, useApp } from '../AppContext';

test('should add hub', async () => {
  const { result } = renderHook(() => useApp(), {
    wrapper: AppProvider,
  });

  await act(async () => {
    await result.current.addHub(mockHub);
  });

  expect(result.current.hubs).toContainEqual(mockHub);
});
```

### Integration Tests
Test components with context:
```typescript
import { render, screen } from '@testing-library/react';
import { AppProvider } from '../context/AppContext';
import MasterData from '../pages/admin/MasterData';

test('renders hubs list', () => {
  render(
    <AppProvider>
      <MasterData />
    </AppProvider>
  );

  expect(screen.getByText(/hubs/i)).toBeInTheDocument();
});
```
