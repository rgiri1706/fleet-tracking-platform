import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AppProvider, useApp } from './context/AppContext';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import MasterData from './pages/admin/MasterData';
import InventoryDashboard from './pages/admin/InventoryDashboard';
import OrderManagement from './pages/admin/OrderManagement';
import VehicleAllocation from './pages/admin/VehicleAllocation';
import FleetMap from './pages/admin/FleetMap';
import DriverDashboard from './pages/driver/DriverDashboard';
import ShiftView from './pages/driver/ShiftView';
import DeliveryManagement from './pages/driver/DeliveryManagement';
import DriverMap from './pages/driver/DriverMap';
import ShiftHistory from './pages/driver/ShiftHistory';
import './App.css';

const PrivateRoute: React.FC<{ children: React.ReactElement; role?: string }> = ({ children, role }) => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (role && currentUser.role !== role) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function AppRoutes() {
  const { currentUser } = useApp();

  return (
    <Router>
      <Routes>
        <Route path="/login" element={currentUser ? <Navigate to={currentUser.role === 'admin' ? '/admin' : '/driver'} replace /> : <Login />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>}>
          <Route index element={<Navigate to="/admin/master-data" replace />} />
          <Route path="master-data" element={<MasterData />} />
          <Route path="inventory" element={<InventoryDashboard />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="allocations" element={<VehicleAllocation />} />
          <Route path="fleet-map" element={<FleetMap />} />
        </Route>

        {/* Driver Routes */}
        <Route path="/driver" element={<PrivateRoute role="driver"><DriverDashboard /></PrivateRoute>}>
          <Route index element={<Navigate to="/driver/shift" replace />} />
          <Route path="shift" element={<ShiftView />} />
          <Route path="deliveries" element={<DeliveryManagement />} />
          <Route path="map" element={<DriverMap />} />
          <Route path="history" element={<ShiftHistory />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AppProvider>
      <AppRoutes />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </AppProvider>
  );
}

export default App;
