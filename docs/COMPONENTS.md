# Component Architecture

## Overview
The Fleet Tracking Platform follows a component-based architecture with clear separation of concerns between admin and driver interfaces.

## Component Hierarchy

```
App
├── AppProvider (Context)
├── Router
│   ├── Login
│   ├── AdminDashboard
│   │   ├── Sidebar Navigation
│   │   ├── Header
│   │   └── Outlet (Nested Routes)
│   │       ├── MasterData
│   │       ├── OrderManagement
│   │       ├── VehicleAllocation
│   │       ├── FleetMap
│   │       └── InventoryDashboard
│   └── DriverDashboard
│       ├── Sidebar Navigation
│       ├── Header
│       └── Outlet (Nested Routes)
│           ├── ShiftView
│           ├── DriverMap
│           ├── DeliveryManagement
│           └── ShiftHistory
└── ToastContainer
```

## Core Components

### 1. Context Layer (`src/context/`)

#### AppProvider (`AppContext.tsx`)
- **Purpose**: Global state management for the entire application
- **Responsibilities**:
  - Manages all application state (hubs, drivers, vehicles, orders, allocations, GPS updates, products)
  - Provides CRUD operations for all entities
  - Handles API calls through service layer
  - Manages user authentication state
  - Shows toast notifications for user feedback
- **Exports**: `useApp` hook for consuming context

### 2. Pages Layer (`src/pages/`)

#### Login (`Login.tsx`)
- **Purpose**: Authentication and role selection
- **Features**:
  - Role selection (Admin/Driver)
  - Driver selection dropdown for driver role
  - Form validation
  - Navigation to appropriate dashboard
- **State Management**: Uses `useApp` for setting current user

#### Admin Pages (`src/pages/admin/`)

##### AdminDashboard (`AdminDashboard.tsx`)
- **Purpose**: Main admin layout with navigation
- **Features**:
  - Sidebar with navigation links
  - Header with date/time and logout
  - Nested routing with Outlet

##### MasterData (`MasterData.tsx`)
- **Purpose**: CRUD operations for master data entities
- **Features**:
  - Tabbed interface for Hubs, Terminals, Drivers, Vehicles, Products
  - Data tables with search and filter
  - Create/Edit modals with form validation
  - Delete confirmation
- **Validation**:
  - Hubs/Terminals: name, type, address, coordinates, inventory
  - Drivers: name, license, phone (regex), email (regex)
  - Vehicles: registration, capacity, type
  - Products: name, code, unit, minStockLevel

##### OrderManagement (`OrderManagement.tsx`)
- **Purpose**: Manage delivery orders
- **Features**:
  - Order list with status filters
  - Create order modal
  - Assign driver/vehicle to orders
  - Delete orders
  - Status badges with color coding
- **Workflows**:
  1. Create order → Select destination, product, quantity, date
  2. Assign order → Select driver and vehicle

##### VehicleAllocation (`VehicleAllocation.tsx`)
- **Purpose**: Allocate vehicles to drivers for specific dates
- **Features**:
  - Calendar view showing allocations
  - List view of all allocations
  - Create allocation form
  - Validation for double-booking
  - Delete allocations

##### FleetMap (`FleetMap.tsx`)
- **Purpose**: Real-time fleet tracking on map
- **Features**:
  - Interactive map with Leaflet
  - Vehicle markers with latest GPS positions
  - Popup tooltips with driver/vehicle info
  - Filters for driver, vehicle, status
  - Auto-refresh every 30 seconds
  - Statistics dashboard
- **Data Sources**:
  - Active allocations (shiftStarted=true, shiftEnded=false)
  - Latest GPS updates for each vehicle

##### InventoryDashboard (`InventoryDashboard.tsx`)
- **Purpose**: Monitor inventory levels across hubs/terminals
- **Features**:
  - Statistics cards (total, good, low, critical stock)
  - Inventory table with color-coded status
  - Search and filter by hub
  - Progress bars for stock levels
- **Stock Status**:
  - Green (Good): >= 100% of minimum
  - Yellow (Low): 50-100% of minimum
  - Red (Critical): < 50% of minimum

#### Driver Pages (`src/pages/driver/`)

##### DriverDashboard (`DriverDashboard.tsx`)
- **Purpose**: Main driver layout with navigation
- **Features**:
  - Sidebar with navigation links
  - Header with driver name and logout
  - Nested routing with Outlet

##### ShiftView (`ShiftView.tsx`)
- **Purpose**: View and manage current shift
- **Features**:
  - Shift status display
  - Vehicle details
  - Assigned orders list
  - Start/End shift buttons
  - Order statistics
- **Workflows**:
  1. Start shift → Updates allocation.shiftStarted and startTime
  2. End shift → Updates allocation.shiftEnded and endTime (disabled until all orders completed)

##### DriverMap (`DriverMap.tsx`)
- **Purpose**: Driver's navigation and GPS tracking
- **Features**:
  - Driver's current location marker
  - Destination markers for assigned orders
  - Route lines to destinations
  - Send GPS update button
  - Current location info card
- **GPS Simulation**: Simulates GPS coordinates with random offsets

##### DeliveryManagement (`DeliveryManagement.tsx`)
- **Purpose**: Manage assigned deliveries
- **Features**:
  - Today's deliveries list
  - Statistics dashboard
  - Mark as completed button
  - Mark as failed button with reason modal
  - Order status badges
- **Workflows**:
  1. Complete delivery → Updates order status, updates inventory at destination hub
  2. Fail delivery → Updates order status, saves failure reason

##### ShiftHistory (`ShiftHistory.tsx`)
- **Purpose**: View past completed shifts
- **Features**:
  - Historical allocations list
  - Statistics (total shifts, deliveries, average per shift)
  - Shift details with vehicle and orders
  - Shift duration calculation

## Common Patterns

### 1. Data Fetching
All components use the `useApp` hook to access data from context:
```typescript
const { hubs, drivers, orders, loading } = useApp();
```

### 2. CRUD Operations
All mutations go through context methods:
```typescript
const { addOrder, updateOrder, deleteOrder } = useApp();
```

### 3. Form Handling
Forms use controlled components with validation:
```typescript
const [formData, setFormData] = useState<FormType>(initialState);
const [errors, setErrors] = useState<Record<string, string>>({});

const validateForm = () => {
  const newErrors: Record<string, string> = {};
  if (!formData.name) newErrors.name = 'Name is required';
  // ... more validation
  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
```

### 4. Modal Pattern
Modals are controlled by boolean state:
```typescript
const [showModal, setShowModal] = useState(false);
const [editingItem, setEditingItem] = useState<Type | null>(null);
```

### 5. Loading States
All async operations show loading indicators:
```typescript
{loading ? (
  <div className="loading">Loading...</div>
) : (
  <ComponentContent />
)}
```

## Reusability Considerations

### Potential Shared Components
These patterns appear multiple times and could be extracted:
1. **DataTable** - Table with search, filter, pagination
2. **Modal** - Reusable modal wrapper
3. **FormField** - Input with label and error display
4. **StatusBadge** - Color-coded status badges
5. **ConfirmDialog** - Delete confirmations
6. **StatCard** - Statistics cards for dashboards

### Current Implementation
Components currently use inline implementations for rapid development. In a production refactor, extract shared patterns into reusable components.

## State Management Flow

```
User Action → Component Handler → Context Method → API Call → Update State → Re-render
```

Example: Creating an Order
1. User fills form in OrderManagement
2. handleSubmit calls context.addOrder()
3. addOrder calls ordersAPI.create()
4. API returns new order
5. Context updates orders state
6. All components using orders re-render
7. Toast notification shown

## Styling Approach

- **App.css**: Global styles, utility classes
- **Inline styles**: Component-specific styles
- **Responsive**: Mobile-first with media queries
- **Color scheme**: Professional blues, status-based colors

## Testing Strategy

- **Unit tests**: Helper functions (utils/helpers.test.ts)
- **Integration tests**: API service layer (services/api.test.ts)
- **Component tests**: Key user workflows (to be expanded)

## Performance Optimizations

1. **Memoization**: Could add React.memo for expensive components
2. **Lazy loading**: Could lazy load route components
3. **Virtual scrolling**: Could implement for large data tables
4. **Debouncing**: Could add for search inputs
5. **Pagination**: Could implement for large datasets

## Accessibility

- Semantic HTML elements used throughout
- Form labels associated with inputs
- Keyboard navigation support (native)
- Could be enhanced with ARIA attributes
