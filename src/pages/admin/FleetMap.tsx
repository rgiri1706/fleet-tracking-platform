import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useApp } from '../../context/AppContext';
import { VehicleWithLocation } from '../../types';
import { toast } from 'react-toastify';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const FleetMap: React.FC = () => {
  const {
    vehicles,
    drivers,
    orders,
    allocations,
    gpsUpdates,
    getDriverById,
    getVehicleById,
    getLatestGPSForVehicle,
    getActiveAllocations,
    refreshData,
  } = useApp();

  const [vehiclesWithLocation, setVehiclesWithLocation] = useState<VehicleWithLocation[]>([]);
  const [filterDriver, setFilterDriver] = useState<string>('');
  const [filterVehicle, setFilterVehicle] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    updateVehicleLocations();
  }, [allocations, vehicles, drivers, orders, gpsUpdates]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(() => {
        refreshData();
        toast.info('Map data refreshed', { autoClose: 2000 });
      }, 10000); // Refresh every 10 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, refreshData]);

  const updateVehicleLocations = () => {
    const activeAllocations = getActiveAllocations();
    const vehiclesWithLoc: VehicleWithLocation[] = [];

    activeAllocations.forEach((allocation) => {
      const vehicle = getVehicleById(allocation.vehicleId);
      const driver = getDriverById(allocation.driverId);
      const latestGPS = getLatestGPSForVehicle(allocation.vehicleId);

      if (vehicle && latestGPS) {
        const currentOrders = orders.filter(
          (order) =>
            allocation.orderIds.includes(order.id) &&
            (order.status === 'assigned' || order.status === 'in-transit')
        );

        vehiclesWithLoc.push({
          ...vehicle,
          latestGPS,
          currentDriver: driver,
          currentOrders: currentOrders.map((order) => ({
            ...order,
          })),
        });
      }
    });

    setVehiclesWithLocation(vehiclesWithLoc);
  };

  const filteredVehicles = vehiclesWithLocation.filter((vehicle) => {
    let matches = true;

    if (filterDriver && vehicle.currentDriver) {
      matches =
        matches &&
        vehicle.currentDriver.name.toLowerCase().includes(filterDriver.toLowerCase());
    }

    if (filterVehicle) {
      matches =
        matches &&
        vehicle.registrationNumber.toLowerCase().includes(filterVehicle.toLowerCase());
    }

    if (filterStatus) {
      matches = matches && vehicle.status === filterStatus;
    }

    return matches;
  });

  const handleRefresh = () => {
    refreshData();
    toast.success('Map data refreshed!');
  };

  const defaultCenter: [number, number] = [40.7128, -74.006]; // New York coordinates

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Fleet Tracking Map</h1>
        <div style={styles.controls}>
          <button onClick={handleRefresh} style={styles.button}>
            Refresh Now
          </button>
          <label style={styles.autoRefreshLabel}>
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              style={styles.checkbox}
            />
            Auto-refresh (10s)
          </label>
        </div>
      </div>

      <div style={styles.filters}>
        <input
          type="text"
          placeholder="Filter by driver name..."
          value={filterDriver}
          onChange={(e) => setFilterDriver(e.target.value)}
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Filter by vehicle registration..."
          value={filterVehicle}
          onChange={(e) => setFilterVehicle(e.target.value)}
          style={styles.input}
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={styles.select}
        >
          <option value="">All Statuses</option>
          <option value="available">Available</option>
          <option value="in-use">In Use</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>

      <div style={styles.stats}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{filteredVehicles.length}</div>
          <div style={styles.statLabel}>Active Vehicles</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>
            {filteredVehicles.reduce(
              (sum, v) => sum + (v.currentOrders?.length || 0),
              0
            )}
          </div>
          <div style={styles.statLabel}>Active Orders</div>
        </div>
      </div>

      <div style={styles.mapContainer}>
        {filteredVehicles.length > 0 ? (
          <MapContainer
            center={
              filteredVehicles[0].latestGPS
                ? [
                    filteredVehicles[0].latestGPS.latitude,
                    filteredVehicles[0].latestGPS.longitude,
                  ]
                : defaultCenter
            }
            zoom={12}
            style={styles.map}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filteredVehicles.map((vehicle) =>
              vehicle.latestGPS ? (
                <Marker
                  key={vehicle.id}
                  position={[vehicle.latestGPS.latitude, vehicle.latestGPS.longitude]}
                >
                  <Popup>
                    <div style={styles.popup}>
                      <h3 style={styles.popupTitle}>{vehicle.registrationNumber}</h3>
                      <p style={styles.popupText}>
                        <strong>Driver:</strong>{' '}
                        {vehicle.currentDriver?.name || 'Unknown'}
                      </p>
                      <p style={styles.popupText}>
                        <strong>Vehicle:</strong> {vehicle.make} {vehicle.model}
                      </p>
                      <p style={styles.popupText}>
                        <strong>Status:</strong> {vehicle.status}
                      </p>
                      <p style={styles.popupText}>
                        <strong>Active Orders:</strong> {vehicle.currentOrders?.length || 0}
                      </p>
                      {vehicle.currentOrders && vehicle.currentOrders.length > 0 && (
                        <div style={styles.ordersList}>
                          <strong>Destinations:</strong>
                          <ul style={styles.ordersUl}>
                            {vehicle.currentOrders.map((order) => (
                              <li key={order.id} style={styles.orderItem}>
                                {order.destination} ({order.status})
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <p style={styles.popupText}>
                        <strong>Last Update:</strong>{' '}
                        {new Date(vehicle.latestGPS.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ) : null
            )}
          </MapContainer>
        ) : (
          <div style={styles.noData}>
            <p>No active vehicles with GPS data available</p>
            <p style={styles.noDataHint}>
              Vehicles will appear here when they have started their shift and sent GPS updates
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '20px',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
    margin: 0,
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  button: {
    padding: '10px 20px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  autoRefreshLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#555',
  },
  checkbox: {
    cursor: 'pointer',
  },
  filters: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    flexWrap: 'wrap',
  },
  input: {
    flex: 1,
    minWidth: '200px',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '14px',
  },
  select: {
    flex: 1,
    minWidth: '200px',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '14px',
    backgroundColor: 'white',
  },
  stats: {
    display: 'flex',
    gap: '20px',
    marginBottom: '20px',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    textAlign: 'center',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#007bff',
    marginBottom: '5px',
  },
  statLabel: {
    fontSize: '14px',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  mapContainer: {
    height: '600px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  map: {
    height: '100%',
    width: '100%',
  },
  noData: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    color: '#666',
  },
  noDataHint: {
    fontSize: '14px',
    color: '#999',
    marginTop: '10px',
  },
  popup: {
    minWidth: '200px',
  },
  popupTitle: {
    margin: '0 0 10px 0',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333',
  },
  popupText: {
    margin: '5px 0',
    fontSize: '14px',
    color: '#555',
  },
  ordersList: {
    marginTop: '10px',
  },
  ordersUl: {
    margin: '5px 0',
    paddingLeft: '20px',
  },
  orderItem: {
    fontSize: '13px',
    color: '#666',
    marginBottom: '3px',
  },
};

export default FleetMap;
