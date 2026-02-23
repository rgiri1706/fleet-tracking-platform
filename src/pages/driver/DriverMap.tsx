import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { useApp } from '../../context/AppContext';
import { Order, GPSUpdate, Allocation } from '../../types';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom icons for different marker types
const createCustomIcon = (color: string) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background-color: ${color}; width: 25px; height: 25px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>`,
    iconSize: [25, 25],
    iconAnchor: [12, 12],
  });
};

const DriverMap: React.FC = () => {
  const {
    currentUser,
    allocations,
    orders,
    gpsUpdates,
    getProductById,
    addGPSUpdate,
  } = useApp();

  const [currentLocation, setCurrentLocation] = useState<GPSUpdate | null>(null);
  const [destinationOrders, setDestinationOrders] = useState<Order[]>([]);
  const [todayAllocation, setTodayAllocation] = useState<Allocation | null>(null);

  useEffect(() => {
    if (!currentUser?.driverId) return;

    // Get today's date in YYYY-MM-DD format
    const today = format(new Date(), 'yyyy-MM-dd');

    // Find today's allocation for the current driver
    const allocation = allocations.find(
      (a) => a.driverId === currentUser.driverId && a.date === today
    );

    if (allocation) {
      setTodayAllocation(allocation);

      // Get assigned orders that are not completed
      const activeOrders = orders.filter(
        (order) =>
          allocation.orderIds.includes(order.id) &&
          order.status !== 'completed' &&
          order.status !== 'failed'
      );
      setDestinationOrders(activeOrders);
    } else {
      setTodayAllocation(null);
      setDestinationOrders([]);
    }

    // Get latest GPS update for driver
    const driverGPSUpdates = gpsUpdates.filter(
      (gps) => gps.driverId === currentUser.driverId
    );
    if (driverGPSUpdates.length > 0) {
      const latest = driverGPSUpdates.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )[0];
      setCurrentLocation(latest);
    } else {
      // Set default location if no GPS updates exist
      setCurrentLocation({
        id: 'temp',
        vehicleId: allocation?.vehicleId || '',
        driverId: currentUser.driverId,
        latitude: 40.7128,
        longitude: -74.006,
        timestamp: new Date().toISOString(),
      });
    }
  }, [currentUser, allocations, orders, gpsUpdates]);

  const handleSendGPSUpdate = () => {
    if (!currentUser?.driverId || !todayAllocation) {
      toast.error('No active shift found');
      return;
    }

    // Simulate GPS update with slight offset from previous position
    const latOffset = (Math.random() - 0.5) * 0.01; // ~0.5km radius
    const lngOffset = (Math.random() - 0.5) * 0.01;

    const newGPSUpdate: GPSUpdate = {
      id: `gps-${Date.now()}`,
      vehicleId: todayAllocation.vehicleId,
      driverId: currentUser.driverId,
      latitude: currentLocation
        ? currentLocation.latitude + latOffset
        : 40.7128 + latOffset,
      longitude: currentLocation
        ? currentLocation.longitude + lngOffset
        : -74.006 + lngOffset,
      timestamp: new Date().toISOString(),
      speed: Math.floor(Math.random() * 60) + 20, // Random speed between 20-80 km/h
    };

    addGPSUpdate(newGPSUpdate);
    setCurrentLocation(newGPSUpdate);
    toast.success('GPS location updated successfully!');
  };

  if (!currentUser?.driverId) {
    return (
      <div style={styles.container}>
        <div style={styles.errorCard}>
          <p style={styles.errorText}>No driver ID associated with current user</p>
        </div>
      </div>
    );
  }

  if (!todayAllocation) {
    return (
      <div style={styles.container}>
        <h2 style={styles.title}>Driver Map</h2>
        <div style={styles.noShiftCard}>
          <p style={styles.noShiftText}>
            No active shift found. Please start your shift to use the map.
          </p>
        </div>
      </div>
    );
  }

  const defaultCenter: [number, number] = currentLocation
    ? [currentLocation.latitude, currentLocation.longitude]
    : [40.7128, -74.006];

  // Create route lines from current location to destinations
  const routeLines: [number, number][][] = [];
  if (currentLocation) {
    destinationOrders.forEach((order) => {
      if (order.destinationLat !== undefined && order.destinationLng !== undefined) {
        routeLines.push([
          [currentLocation.latitude, currentLocation.longitude],
          [order.destinationLat, order.destinationLng],
        ]);
      }
    });
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Driver Map</h2>
        <button onClick={handleSendGPSUpdate} style={styles.gpsButton}>
          Send GPS Update
        </button>
      </div>

      <div style={styles.infoCard}>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Current Location:</span>
          {currentLocation ? (
            <span style={styles.infoValue}>
              {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
            </span>
          ) : (
            <span style={styles.infoValue}>No GPS data</span>
          )}
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Active Destinations:</span>
          <span style={styles.infoValue}>{destinationOrders.length}</span>
        </div>
        {currentLocation?.timestamp && (
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Last Update:</span>
            <span style={styles.infoValue}>
              {format(new Date(currentLocation.timestamp), 'HH:mm:ss')}
            </span>
          </div>
        )}
      </div>

      <div style={styles.mapContainer}>
        <MapContainer center={defaultCenter} zoom={13} style={styles.map}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Current location marker */}
          {currentLocation && (
            <Marker
              position={[currentLocation.latitude, currentLocation.longitude]}
              icon={createCustomIcon('#4CAF50')}
            >
              <Popup>
                <div style={styles.popup}>
                  <h3 style={styles.popupTitle}>Your Current Location</h3>
                  <p style={styles.popupText}>
                    <strong>Coordinates:</strong> {currentLocation.latitude.toFixed(4)},{' '}
                    {currentLocation.longitude.toFixed(4)}
                  </p>
                  {currentLocation.speed && (
                    <p style={styles.popupText}>
                      <strong>Speed:</strong> {currentLocation.speed} km/h
                    </p>
                  )}
                  <p style={styles.popupText}>
                    <strong>Time:</strong>{' '}
                    {format(new Date(currentLocation.timestamp), 'HH:mm:ss')}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Destination markers */}
          {destinationOrders.map((order) => {
            if (order.destinationLat === undefined || order.destinationLng === undefined) {
              return null;
            }
            const product = order.productId ? getProductById(order.productId) : undefined;
            return (
              <Marker
                key={order.id}
                position={[order.destinationLat, order.destinationLng]}
                icon={createCustomIcon('#FF5722')}
              >
                <Popup>
                  <div style={styles.popup}>
                    <h3 style={styles.popupTitle}>{order.destination || 'N/A'}</h3>
                    <p style={styles.popupText}>
                      <strong>Product:</strong> {product?.name || order.productCode || 'Unknown'}
                    </p>
                    <p style={styles.popupText}>
                      <strong>Quantity:</strong> {order.quantity}
                    </p>
                    <p style={styles.popupText}>
                      <strong>Status:</strong>{' '}
                      <span style={styles.statusBadge}>{order.status}</span>
                    </p>
                    <p style={styles.popupText}>
                      <strong>Coordinates:</strong> {order.destinationLat.toFixed(4)},{' '}
                      {order.destinationLng.toFixed(4)}
                    </p>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Route lines */}
          {routeLines.map((route, index) => (
            <Polyline
              key={index}
              positions={route}
              color="#2196F3"
              weight={3}
              opacity={0.6}
              dashArray="10, 10"
            />
          ))}
        </MapContainer>
      </div>

      <div style={styles.legend}>
        <h3 style={styles.legendTitle}>Map Legend</h3>
        <div style={styles.legendItems}>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, backgroundColor: '#4CAF50' }} />
            <span>Your Current Location</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, backgroundColor: '#FF5722' }} />
            <span>Delivery Destinations</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendLine, borderTop: '3px dashed #2196F3' }} />
            <span>Route to Destinations</span>
          </div>
        </div>
      </div>

      {destinationOrders.length > 0 && (
        <div style={styles.destinationsCard}>
          <h3 style={styles.sectionTitle}>Active Destinations</h3>
          <div style={styles.destinationsList}>
            {destinationOrders.map((order, index) => {
              const product = order.productId ? getProductById(order.productId) : undefined;
              return (
                <div key={order.id} style={styles.destinationItem}>
                  <div style={styles.destinationNumber}>{index + 1}</div>
                  <div style={styles.destinationContent}>
                    <div style={styles.destinationHeader}>
                      <span style={styles.destinationName}>{order.destination || 'N/A'}</span>
                      <span style={styles.destinationStatus}>{order.status}</span>
                    </div>
                    <p style={styles.destinationDetail}>
                      {product?.name || order.productCode || 'Unknown'} - Qty: {order.quantity}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    maxWidth: '1200px',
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
  gpsButton: {
    padding: '12px 24px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600',
    transition: 'background-color 0.2s',
  },
  errorCard: {
    backgroundColor: '#fee',
    border: '1px solid #fcc',
    borderRadius: '8px',
    padding: '20px',
    textAlign: 'center',
  },
  errorText: {
    color: '#c33',
    fontSize: '16px',
    margin: 0,
  },
  noShiftCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '40px',
    textAlign: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  noShiftText: {
    fontSize: '16px',
    color: '#777',
    margin: 0,
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    display: 'flex',
    gap: '30px',
    flexWrap: 'wrap',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  infoLabel: {
    fontSize: '14px',
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: '16px',
    color: '#333',
    fontWeight: '600',
  },
  mapContainer: {
    height: '500px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    overflow: 'hidden',
    marginBottom: '20px',
  },
  map: {
    height: '100%',
    width: '100%',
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
  statusBadge: {
    padding: '2px 8px',
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
    borderRadius: '4px',
    fontSize: '13px',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  legend: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  legendTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#333',
    marginTop: 0,
    marginBottom: '15px',
  },
  legendItems: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '14px',
    color: '#555',
  },
  legendColor: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    border: '2px solid white',
    boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
  },
  legendLine: {
    width: '30px',
    height: '0',
  },
  destinationsCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '25px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
    marginTop: 0,
    marginBottom: '15px',
  },
  destinationsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  destinationItem: {
    display: 'flex',
    gap: '15px',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px',
    alignItems: 'center',
  },
  destinationNumber: {
    width: '35px',
    height: '35px',
    borderRadius: '50%',
    backgroundColor: '#FF5722',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '16px',
    flexShrink: 0,
  },
  destinationContent: {
    flex: 1,
  },
  destinationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '5px',
  },
  destinationName: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#333',
  },
  destinationStatus: {
    padding: '4px 10px',
    backgroundColor: '#fff3cd',
    color: '#856404',
    borderRadius: '4px',
    fontSize: '13px',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  destinationDetail: {
    fontSize: '14px',
    color: '#666',
    margin: 0,
  },
};

export default DriverMap;
