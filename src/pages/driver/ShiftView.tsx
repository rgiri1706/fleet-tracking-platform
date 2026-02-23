import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Allocation, Order, Vehicle } from '../../types';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const ShiftView: React.FC = () => {
  const {
    currentUser,
    allocations,
    orders,
    getVehicleById,
    getProductById,
    updateAllocation,
  } = useApp();

  const [todayAllocation, setTodayAllocation] = useState<Allocation | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [assignedOrders, setAssignedOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!currentUser?.driverId) {
      return;
    }

    // Get today's date in YYYY-MM-DD format
    const today = format(new Date(), 'yyyy-MM-dd');

    // Find today's allocation for the current driver
    const allocation = allocations.find(
      (a) => a.driverId === currentUser.driverId && a.date === today
    );

    if (allocation) {
      setTodayAllocation(allocation);

      // Get vehicle details
      const vehicleData = getVehicleById(allocation.vehicleId);
      setVehicle(vehicleData || null);

      // Get assigned orders
      const ordersForAllocation = orders.filter((order) =>
        allocation.orderIds.includes(order.id)
      );
      setAssignedOrders(ordersForAllocation);
    } else {
      setTodayAllocation(null);
      setVehicle(null);
      setAssignedOrders([]);
    }
  }, [currentUser, allocations, orders, getVehicleById]);

  const handleStartShift = () => {
    if (!todayAllocation) {
      toast.error('No allocation found for today');
      return;
    }

    updateAllocation(todayAllocation.id, {
      shiftStarted: true,
      startTime: new Date().toISOString(),
    });

    toast.success('Shift started successfully!');
  };

  const handleEndShift = () => {
    if (!todayAllocation) {
      toast.error('No allocation found for today');
      return;
    }

    // Check if all orders are completed
    const allCompleted = assignedOrders.every(
      (order) => order.status === 'completed' || order.status === 'failed'
    );

    if (!allCompleted) {
      toast.error('Please complete all orders before ending shift');
      return;
    }

    updateAllocation(todayAllocation.id, {
      shiftEnded: true,
      endTime: new Date().toISOString(),
    });

    toast.success('Shift ended successfully!');
  };

  const canStartShift = todayAllocation && !todayAllocation.shiftStarted;
  const canEndShift =
    todayAllocation &&
    todayAllocation.shiftStarted &&
    !todayAllocation.shiftEnded &&
    assignedOrders.every(
      (order) => order.status === 'completed' || order.status === 'failed'
    );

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
        <h2 style={styles.title}>Today's Shift</h2>
        <div style={styles.noShiftCard}>
          <h3 style={styles.noShiftTitle}>No Shift Allocated</h3>
          <p style={styles.noShiftText}>
            You don't have a shift allocated for today. Please contact your administrator.
          </p>
        </div>
      </div>
    );
  }

  const completedOrders = assignedOrders.filter(
    (order) => order.status === 'completed'
  ).length;
  const pendingOrders = assignedOrders.filter(
    (order) => order.status === 'assigned' || order.status === 'in-transit'
  ).length;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Today's Shift</h2>

      <div style={styles.shiftStatusCard}>
        <div style={styles.statusHeader}>
          <h3 style={styles.statusTitle}>Shift Status</h3>
          <div style={styles.statusBadge}>
            {!todayAllocation.shiftStarted && (
              <span style={{ ...styles.badge, ...styles.badgeWarning }}>Not Started</span>
            )}
            {todayAllocation.shiftStarted && !todayAllocation.shiftEnded && (
              <span style={{ ...styles.badge, ...styles.badgeSuccess }}>In Progress</span>
            )}
            {todayAllocation.shiftEnded && (
              <span style={{ ...styles.badge, ...styles.badgeInfo }}>Completed</span>
            )}
          </div>
        </div>

        <div style={styles.statusGrid}>
          <div style={styles.statusItem}>
            <span style={styles.statusLabel}>Date:</span>
            <span style={styles.statusValue}>{todayAllocation.date}</span>
          </div>
          {todayAllocation.startTime && (
            <div style={styles.statusItem}>
              <span style={styles.statusLabel}>Start Time:</span>
              <span style={styles.statusValue}>
                {(() => {
                  try {
                    return format(new Date(todayAllocation.startTime), 'HH:mm:ss');
                  } catch {
                    return 'N/A';
                  }
                })()}
              </span>
            </div>
          )}
          {todayAllocation.endTime && (
            <div style={styles.statusItem}>
              <span style={styles.statusLabel}>End Time:</span>
              <span style={styles.statusValue}>
                {(() => {
                  try {
                    return format(new Date(todayAllocation.endTime), 'HH:mm:ss');
                  } catch {
                    return 'N/A';
                  }
                })()}
              </span>
            </div>
          )}
        </div>

        <div style={styles.actionButtons}>
          <button
            onClick={handleStartShift}
            disabled={!canStartShift}
            style={{
              ...styles.button,
              ...(canStartShift ? styles.buttonPrimary : styles.buttonDisabled),
            }}
          >
            Start Shift
          </button>
          <button
            onClick={handleEndShift}
            disabled={!canEndShift}
            style={{
              ...styles.button,
              ...(canEndShift ? styles.buttonDanger : styles.buttonDisabled),
            }}
          >
            End Shift
          </button>
        </div>
      </div>

      {vehicle && (
        <div style={styles.vehicleCard}>
          <h3 style={styles.sectionTitle}>Assigned Vehicle</h3>
          <div style={styles.vehicleInfo}>
            <div style={styles.vehicleDetail}>
              <span style={styles.vehicleLabel}>Registration:</span>
              <span style={styles.vehicleValue}>{vehicle.registrationNumber}</span>
            </div>
            <div style={styles.vehicleDetail}>
              <span style={styles.vehicleLabel}>Make & Model:</span>
              <span style={styles.vehicleValue}>
                {vehicle.make} {vehicle.model}
              </span>
            </div>
            <div style={styles.vehicleDetail}>
              <span style={styles.vehicleLabel}>Year:</span>
              <span style={styles.vehicleValue}>{vehicle.year}</span>
            </div>
            <div style={styles.vehicleDetail}>
              <span style={styles.vehicleLabel}>Capacity:</span>
              <span style={styles.vehicleValue}>{vehicle.capacity} units</span>
            </div>
          </div>
        </div>
      )}

      <div style={styles.ordersCard}>
        <div style={styles.ordersHeader}>
          <h3 style={styles.sectionTitle}>Assigned Orders</h3>
          <div style={styles.orderStats}>
            <span style={styles.statItem}>
              Total: <strong>{assignedOrders.length}</strong>
            </span>
            <span style={styles.statItem}>
              Completed: <strong>{completedOrders}</strong>
            </span>
            <span style={styles.statItem}>
              Pending: <strong>{pendingOrders}</strong>
            </span>
          </div>
        </div>

        {assignedOrders.length === 0 ? (
          <p style={styles.noOrders}>No orders assigned for this shift</p>
        ) : (
          <div style={styles.ordersList}>
            {assignedOrders.map((order) => {
              const product = order.productId ? getProductById(order.productId) : undefined;
              return (
                <div key={order.id} style={styles.orderItem}>
                  <div style={styles.orderHeader}>
                    <span style={styles.orderDestination}>{order.destination || 'N/A'}</span>
                    <span
                      style={{
                        ...styles.orderBadge,
                        ...(order.status === 'completed' && styles.orderBadgeSuccess),
                        ...(order.status === 'failed' && styles.orderBadgeDanger),
                        ...(order.status === 'in-transit' && styles.orderBadgeInfo),
                        ...(order.status === 'assigned' && styles.orderBadgeWarning),
                      }}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div style={styles.orderDetails}>
                    <p style={styles.orderDetail}>
                      <strong>Product:</strong> {product?.name || order.productCode || 'Unknown'}
                    </p>
                    <p style={styles.orderDetail}>
                      <strong>Quantity:</strong> {order.quantity}
                    </p>
                    {order.failureReason && (
                      <p style={styles.orderDetail}>
                        <strong>Failure Reason:</strong> {order.failureReason}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '20px',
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
  noShiftTitle: {
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#555',
    marginBottom: '10px',
  },
  noShiftText: {
    fontSize: '16px',
    color: '#777',
    margin: 0,
  },
  shiftStatusCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '25px',
    marginBottom: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  statusHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  statusTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
    margin: 0,
  },
  statusBadge: {},
  badge: {
    padding: '6px 12px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '500',
  },
  badgeWarning: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  badgeSuccess: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  badgeInfo: {
    backgroundColor: '#d1ecf1',
    color: '#0c5460',
  },
  statusGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '20px',
  },
  statusItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  statusLabel: {
    fontSize: '14px',
    color: '#666',
    fontWeight: '500',
  },
  statusValue: {
    fontSize: '16px',
    color: '#333',
    fontWeight: '600',
  },
  actionButtons: {
    display: 'flex',
    gap: '15px',
  },
  button: {
    flex: 1,
    padding: '12px 24px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  buttonPrimary: {
    backgroundColor: '#28a745',
    color: 'white',
  },
  buttonDanger: {
    backgroundColor: '#dc3545',
    color: 'white',
  },
  buttonDisabled: {
    backgroundColor: '#e9ecef',
    color: '#adb5bd',
    cursor: 'not-allowed',
  },
  vehicleCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '25px',
    marginBottom: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '15px',
    marginTop: 0,
  },
  vehicleInfo: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px',
  },
  vehicleDetail: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
  },
  vehicleLabel: {
    fontSize: '14px',
    color: '#666',
    fontWeight: '500',
  },
  vehicleValue: {
    fontSize: '15px',
    color: '#333',
    fontWeight: '600',
  },
  ordersCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '25px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  ordersHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  orderStats: {
    display: 'flex',
    gap: '20px',
    fontSize: '14px',
    color: '#666',
  },
  statItem: {},
  noOrders: {
    textAlign: 'center',
    color: '#999',
    fontSize: '16px',
    padding: '20px',
  },
  ordersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  orderItem: {
    border: '1px solid #e0e0e0',
    borderRadius: '6px',
    padding: '15px',
    transition: 'box-shadow 0.2s',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  orderDestination: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#333',
  },
  orderBadge: {
    padding: '4px 10px',
    borderRadius: '4px',
    fontSize: '13px',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  orderBadgeSuccess: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  orderBadgeDanger: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
  },
  orderBadgeInfo: {
    backgroundColor: '#d1ecf1',
    color: '#0c5460',
  },
  orderBadgeWarning: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  orderDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  orderDetail: {
    fontSize: '14px',
    color: '#555',
    margin: 0,
  },
};

export default ShiftView;
