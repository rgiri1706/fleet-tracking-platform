# Fleet Tracking Platform - Frontend

A comprehensive web-based fleet tracking and management platform built with React and TypeScript. This application provides separate interfaces for administrators to manage fleet operations and drivers to handle deliveries.

## 🚀 Features

### Admin Dashboard
- **Master Data Management**: CRUD operations for hubs, terminals, drivers, vehicles, and products
- **Order Management**: Create and assign delivery orders to drivers
- **Vehicle Allocation**: Allocate vehicles to drivers with calendar view and conflict detection
- **Live Fleet Map**: Real-time tracking of active vehicles with GPS updates
- **Inventory Dashboard**: Monitor stock levels across all hubs and terminals with color-coded alerts

### Driver Interface
- **Shift Management**: Start and end shifts, view assigned vehicle and orders
- **Live Map**: Track current location and navigate to destinations
- **Delivery Management**: Mark deliveries as completed or failed with reasons
- **Shift History**: View past shifts and completed deliveries

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

## 🛠️ Installation

1. **Clone or navigate to the project directory**:
```bash
cd fleet-tracking-platform
```

2. **Install dependencies**:
```bash
npm install
```

3. **Verify the mock database file**:
The `db.json` file should be in the root directory (same level as package.json). This file contains all mock data for the application.

## 🏃 Running the Application

You need to run TWO servers simultaneously:

### Terminal 1: Start the Mock API Server (json-server)

```bash
npx json-server --watch ../db.json --port 3001
```

This will start the mock API server on http://localhost:3001

### Terminal 2: Start the React Development Server

```bash
npm start
```

This will start the React app on http://localhost:3000

The application will automatically open in your default browser. If not, navigate to http://localhost:3000

## 👤 Login Credentials

The application has sample data for testing. Use these credentials:

### Admin Access
1. Select role: **Admin**
2. Click "Login as Admin"

### Driver Access
1. Select role: **Driver**
2. Select any driver from the dropdown (e.g., "John Smith" or "Sarah Johnson")
3. Click "Login"

## 📦 Project Structure

```
fleet-tracking-platform/
├── public/                 # Static files
├── src/
│   ├── components/         # Reusable components (organized by feature)
│   │   ├── admin/
│   │   ├── driver/
│   │   ├── common/
│   │   └── maps/
│   ├── context/           # React Context for state management
│   │   └── AppContext.tsx # Main application context
│   ├── hooks/             # Custom React hooks
│   ├── pages/             # Page components
│   │   ├── admin/         # Admin dashboard pages
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── MasterData.tsx
│   │   │   ├── OrderManagement.tsx
│   │   │   ├── VehicleAllocation.tsx
│   │   │   ├── FleetMap.tsx
│   │   │   └── InventoryDashboard.tsx
│   │   ├── driver/        # Driver interface pages
│   │   │   ├── DriverDashboard.tsx
│   │   │   ├── ShiftView.tsx
│   │   │   ├── DriverMap.tsx
│   │   │   ├── DeliveryManagement.tsx
│   │   │   └── ShiftHistory.tsx
│   │   └── Login.tsx
│   ├── services/          # API service layer
│   │   └── api.ts
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/             # Utility functions
│   │   ├── helpers.ts
│   │   └── helpers.test.ts
│   ├── App.tsx            # Main app component with routing
│   ├── App.css            # Global styles
│   └── index.tsx          # Application entry point
├── docs/                  # Documentation
│   ├── COMPONENTS.md      # Component architecture
│   ├── STATE_MANAGEMENT.md # State management approach
│   └── DECISIONS.md       # Technical decisions
├── db.json                # Mock API database
├── package.json
├── tsconfig.json
└── README.md
```

## 🎯 Key User Flows

### Admin Flow: Create and Assign an Order

1. Login as Admin
2. Navigate to **Master Data** and ensure you have:
   - At least one hub/terminal
   - At least one driver
   - At least one vehicle
   - Products configured
3. Go to **Orders** and click **Create Order**
4. Fill in the order details:
   - Select destination (terminal)
   - Select product
   - Enter quantity
   - Choose delivery date
5. Click **Create** - order is created with "pending" status
6. Click **Assign** on the order
7. Select driver and vehicle
8. Click **Assign** - order status changes to "assigned"
9. Go to **Allocations** to see vehicle is allocated for that date
10. View the order on the **Fleet Map** once driver starts shift

### Driver Flow: Complete a Delivery

1. Login as Driver (select a driver with today's allocation)
2. Go to **Shift** page
3. Click **Start Shift** - shift begins
4. Navigate to **Map** to see your location and destinations
5. Click **Send GPS Update** to simulate movement
6. Go to **Deliveries** to see assigned orders
7. Click **Mark as Completed** on an order
8. Inventory at destination hub is automatically updated
9. When all deliveries complete, go to **Shift**
10. Click **End Shift**
11. View completed shift in **History**

## 🧪 Running Tests

```bash
npm test
```

This will run the test suite in watch mode.

To run tests with coverage:
```bash
npm test -- --coverage
```

## 🔨 Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## 🗺️ Technology Stack

- **React 18**: UI framework
- **TypeScript**: Type safety
- **React Router v6**: Client-side routing
- **Leaflet & react-leaflet**: Interactive maps with OpenStreetMap
- **Axios**: HTTP client for API calls
- **json-server**: Mock REST API
- **react-toastify**: Toast notifications
- **date-fns**: Date manipulation and formatting

## 📚 API Documentation

The mock API runs on http://localhost:3001 with the following endpoints:

### Hubs & Terminals
- `GET /hubs` - Get all hubs and terminals
- `GET /hubs/:id` - Get single hub
- `POST /hubs` - Create hub
- `PATCH /hubs/:id` - Update hub
- `DELETE /hubs/:id` - Delete hub

### Drivers
- `GET /drivers` - Get all drivers
- `GET /drivers/:id` - Get single driver
- `POST /drivers` - Create driver
- `PATCH /drivers/:id` - Update driver
- `DELETE /drivers/:id` - Delete driver

### Vehicles
- `GET /vehicles` - Get all vehicles
- `GET /vehicles/:id` - Get single vehicle
- `POST /vehicles` - Create vehicle
- `PATCH /vehicles/:id` - Update vehicle
- `DELETE /vehicles/:id` - Delete vehicle

### Orders
- `GET /orders` - Get all orders
- `GET /orders/:id` - Get single order
- `GET /orders?assignedDriverId=:driverId` - Get orders by driver
- `POST /orders` - Create order
- `PATCH /orders/:id` - Update order
- `DELETE /orders/:id` - Delete order

### Allocations
- `GET /allocations` - Get all allocations
- `GET /allocations/:id` - Get single allocation
- `GET /allocations?driverId=:driverId` - Get allocations by driver
- `GET /allocations?date=:date` - Get allocations by date
- `POST /allocations` - Create allocation
- `PATCH /allocations/:id` - Update allocation
- `DELETE /allocations/:id` - Delete allocation

### GPS Updates
- `GET /gpsUpdates` - Get all GPS updates
- `POST /gpsUpdates` - Create GPS update
- `GET /gpsUpdates?driverId=:driverId` - Get updates by driver

### Products
- `GET /products` - Get all products
- `GET /products/:id` - Get single product
- `POST /products` - Create product
- `PATCH /products/:id` - Update product
- `DELETE /products/:id` - Delete product

## 🎨 Features Implemented

### Core Requirements ✅
- [x] Master data management (Hubs, Terminals, Drivers, Vehicles, Products)
- [x] Order creation and assignment
- [x] Vehicle allocation with conflict detection
- [x] Live fleet map with real-time GPS tracking
- [x] Inventory dashboard with stock alerts
- [x] Driver shift management
- [x] Delivery completion workflow
- [x] GPS location updates
- [x] Shift history

### Technical Requirements ✅
- [x] TypeScript
- [x] Component-based architecture
- [x] State management (Context API)
- [x] Responsive design
- [x] Form validations
- [x] Error handling
- [x] Loading states
- [x] Map integration (Leaflet)
- [x] Toast notifications
- [x] Unit tests

### Nice-to-Have Features ✅
- [x] Toast notifications
- [x] Color-coded status badges
- [x] Calendar view for allocations
- [x] Auto-refresh for fleet map
- [x] Statistics dashboards
- [x] Responsive mobile design

## 📝 Code Quality

- **TypeScript**: Full type safety with interfaces for all data models
- **Component Architecture**: Reusable, single-responsibility components
- **Error Boundaries**: Try-catch blocks with user-friendly error messages
- **Validation**: Client-side form validation with regex patterns
- **Testing**: Unit tests for utility functions and API layer
- **Documentation**: Comprehensive docs in `/docs` folder

## 🔄 State Management

The application uses React Context API for state management:

- **AppContext**: Single source of truth for all application data
- **Custom Hook**: `useApp()` hook for easy state access
- **CRUD Operations**: Centralized methods for all data operations
- **Optimistic Updates**: UI updates immediately with API sync
- **Error Handling**: Automatic toast notifications on errors

See [docs/STATE_MANAGEMENT.md](docs/STATE_MANAGEMENT.md) for detailed documentation.

## 🏗️ Component Architecture

The app follows a feature-based component structure:

- **Pages**: Route-level components with business logic
- **Context**: Global state and data operations
- **Services**: API layer abstraction
- **Utils**: Helper functions and utilities
- **Types**: TypeScript interfaces and types

See [docs/COMPONENTS.md](docs/COMPONENTS.md) for component hierarchy and responsibilities.

## 💡 Design Decisions

Key technical decisions and rationales:

- **Context API** over Redux for simpler state management
- **json-server** for zero-config mock API
- **Leaflet** over Google Maps for open-source mapping
- **Inline CSS** for rapid development
- **Axios** over fetch for better error handling

See [docs/DECISIONS.md](docs/DECISIONS.md) for complete technical decision log.

## 🐛 Known Issues / Limitations

1. **Mock Data**: Uses json-server, data resets if db.json is modified
2. **Authentication**: Simple role selection, no real auth/security
3. **GPS Simulation**: GPS coordinates are simulated, not real tracking
4. **No Pagination**: All data loaded at once (works for small datasets)
5. **Session Persistence**: Login state doesn't persist across page refreshes

## 🚀 Future Enhancements

### Short Term
- [ ] Extract reusable components (Modal, Table, Badge)
- [ ] Add loading skeletons
- [ ] Implement debounced search
- [ ] Add pagination for large datasets
- [ ] Improve mobile responsiveness

### Medium Term
- [ ] Add comprehensive test coverage
- [ ] Implement proper JWT authentication
- [ ] Add dark mode support
- [ ] Optimize re-renders with React.memo
- [ ] Add error boundaries

### Long Term
- [ ] Integrate with real backend API
- [ ] Add WebSocket for real-time updates
- [ ] Implement offline mode with Service Workers
- [ ] Convert to Progressive Web App (PWA)
- [ ] Add multi-language support

## 🤝 Contributing

This is a take-home assignment project. For production use:

1. Replace json-server with real backend
2. Add proper authentication (JWT)
3. Implement server-side validation
4. Add comprehensive test coverage
5. Set up CI/CD pipeline

## 📄 License

This project is created for educational/assessment purposes.

## 📧 Contact

For questions or issues:
- Create an issue in the repository
- Contact: [Your contact information]

## 🙏 Acknowledgments

- OpenStreetMap for map tiles
- Leaflet.js for mapping library
- Create React App for project bootstrap
- json-server for mock API capabilities

---

**Note**: This is a frontend-only application using a mock API. For production deployment, integrate with a real backend, implement proper authentication, and add server-side validation.

## 📹 Demo

A video demonstration showing the key workflows is available: [https://www.loom.com/share/65fbd34a61804c208a9ff24c4f6d50eb] (Record a 2-3 minute walkthrough showing admin and driver flows)

## 🎯 Submission Checklist

- [x] Code repository with clean structure
- [x] README with setup instructions
- [x] Package.json with all dependencies
- [x] docs/COMPONENTS.md - Component architecture
- [x] docs/STATE_MANAGEMENT.md - State management approach
- [x] docs/DECISIONS.md - Technical decisions
- [x] Test coverage for utility functions
- [x] All required features implemented
- [ ] Demo video (to be recorded)

---

**Built with ❤️ using React, TypeScript, and Leaflet**
