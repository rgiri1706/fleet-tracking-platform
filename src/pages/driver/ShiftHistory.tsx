import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { AllocationWithDetails, Order } from '../../types';
import { format, differenceInMinutes } from 'date-fns';

const ShiftHistory: React.FC = () => {
  const {
    currentUser,
    allocations,
    orders,
    getVehicleById,
    getProductById,
  } = useApp();

  const [pastAllocations, setPastAllocations] = useState<AllocationWithDetails[]>([]);

  useEffect(() => {
    if (!currentUser?.driverId) return;

    // Get all completed allocations for the current driver
    const driverAllocations = allocations
      .filter(
        (a) => a.driverId === currentUser.driverId && a.shiftEnded
      )
      .sort((a, b) => {
        // Sort by date descending (most recent first)
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });

    // Enrich allocations with vehicle and order details
    const enrichedAllocations: AllocationWithDetails[] = driverAllocations.map(
      (allocation) => {
        const vehicle = getVehicleById(allocation.vehicleId);
        const allocationOrders = orders.filter((order) =>
          allocation.orderIds.includes(order.id)
        );

        const completedOrders = allocationOrders.filter(
          (order) => order.status === 'completed'
        );

        return {
          ...allocation,
          vehicle,
          orders: completedOrders,
        };
      }
    );

    setPastAllocations(enrichedAllocations);
  }, [currentUser, allocations, orders, getVehicleById]);

  const calculateShiftDuration = (startTime?: string, endTime?: string) => {
    if (!startTime || !endTime) return 'N/A';

    const start = new Date(startTime);
    const end = new Date(endTime);
    const minutes = differenceInMinutes(end, start);

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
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

  if (pastAllocations.length === 0) {
    return (
      <div style={styles.container}>
        <h2 style={styles.title}>Shift History</h2>
        <div style={styles.noHistoryCard}>
          <h3 style={styles.noHistoryTitle}>No Shift History</h3>
          <p style={styles.noHistoryText}>
            You don't have any completed shifts yet. Your shift history will appear here once
            you complete your first shift.
          </p>
        </div>
      </div>
    );
  }

  const totalShifts = pastAllocations.length;
  const totalDeliveries = pastAllocations.reduce(
    (sum, allocation) => sum + (allocation.orders?.length || 0),
    0
  );

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Shift History</h2>

      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{totalShifts}</div>
          <div style={styles.statLabel}>Total Shifts</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{totalDeliveries}</div>
          <div style={styles.statLabel}>Total Deliveries</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>
            {totalShifts > 0 ? (totalDeliveries / totalShifts).toFixed(1) : 0}
          </div>
          <div style={styles.statLabel}>Avg per Shift</div>
        </div>
      </div>

      <div style={styles.historyList}>
        {pastAllocations.map((allocation) => {
          const duration = calculateShiftDuration(
            allocation.startTime,
            allocation.endTime
          );

          return (
            <div key={allocation.id} style={styles.shiftCard}>
              <div style={styles.shiftHeader}>
                <div style={styles.shiftHeaderLeft}>
                  <h3 style={styles.shiftDate}>
                    {format(new Date(allocation.date), 'EEEE, MMMM dd, yyyy')}
                  </h3>
                  <p style={styles.shiftTime}>
                    {allocation.startTime && (
                      <>
                        {format(new Date(allocation.startTime), 'HH:mm')} -{' '}
                        {allocation.endTime &&
                          format(new Date(allocation.endTime), 'HH:mm')}
                      </>
                    )}
                  </p>
                </div>
                <div style={styles.shiftHeaderRight}>
                  <span style={styles.durationBadge}>{duration}</span>
                </div>
              </div>

              <div style={styles.shiftBody}>
                {allocation.vehicle && (
                  <div style={styles.vehicleSection}>
                    <h4 style={styles.sectionTitle}>Vehicle</h4>
                    <div style={styles.vehicleInfo}>
                      <div style={styles.infoItem}>
                        <span style={styles.infoLabel}>Registration:</span>
                        <span style={styles.infoValue}>
                          {allocation.vehicle.registrationNumber}
                        </span>
                      </div>
                      <div style={styles.infoItem}>
                        <span style={styles.infoLabel}>Model:</span>
                        <span style={styles.infoValue}>
                          {allocation.vehicle.make} {allocation.vehicle.model}
                        </span>
                      </div>
                      <div style={styles.infoItem}>
                        <span style={styles.infoLabel}>Capacity:</span>
                        <span style={styles.infoValue}>
                          {allocation.vehicle.capacity} units
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div style={styles.ordersSection}>
                  <div style={styles.ordersSectionHeader}>
                    <h4 style={styles.sectionTitle}>Completed Deliveries</h4>
                    <span style={styles.ordersCount}>
                      {allocation.orders?.length || 0} orders
                    </span>
                  </div>

                  {allocation.orders && allocation.orders.length > 0 ? (
                    <div style={styles.ordersList}>
                      {allocation.orders.map((order: Order) => {
                        const product = order.productId ? getProductById(order.productId) : undefined;
                        return (
                          <div key={order.id} style={styles.orderItem}>
                            <div style={styles.orderNumber}>
                              {allocation.orders?.indexOf(order)! + 1}
                            </div>
                            <div style={styles.orderContent}>
                              <div style={styles.orderHeader}>
                                <span style={styles.orderDestination}>
                                  {order.destination || 'N/A'}
                                </span>
                                <span style={styles.orderStatus}>
                                  {order.status}
                                </span>
                              </div>
                              <div style={styles.orderDetails}>
                                <span style={styles.orderDetail}>
                                  <strong>Product:</strong> {product?.name || order.productCode || 'Unknown'}
                                </span>
                                <span style={styles.orderDetail}>
                                  <strong>Qty:</strong> {order.quantity}
                                </span>
                                {order.completedAt && (
                                  <span style={styles.orderDetail}>
                                    <strong>Completed:</strong>{' '}
                                    {format(new Date(order.completedAt), 'HH:mm')}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p style={styles.noOrders}>No completed deliveries for this shift</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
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
  noHistoryCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '40px',
    textAlign: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  noHistoryTitle: {
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#555',
    marginBottom: '10px',
  },
  noHistoryText: {
    fontSize: '16px',
    color: '#777',
    margin: 0,
    lineHeight: '1.6',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '30px',
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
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
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  shiftCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    transition: 'box-shadow 0.2s',
  },
  shiftHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderBottom: '1px solid #e0e0e0',
  },
  shiftHeaderLeft: {
    flex: 1,
  },
  shiftHeaderRight: {},
  shiftDate: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
    margin: '0 0 5px 0',
  },
  shiftTime: {
    fontSize: '14px',
    color: '#666',
    margin: 0,
  },
  durationBadge: {
    padding: '8px 16px',
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
  },
  shiftBody: {
    padding: '20px',
  },
  vehicleSection: {
    marginBottom: '25px',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333',
    marginTop: 0,
    marginBottom: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  vehicleInfo: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '10px',
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
  },
  infoLabel: {
    fontSize: '14px',
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: '14px',
    color: '#333',
    fontWeight: '600',
  },
  ordersSection: {},
  ordersSectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  ordersCount: {
    fontSize: '14px',
    color: '#666',
    backgroundColor: '#f8f9fa',
    padding: '4px 12px',
    borderRadius: '12px',
  },
  ordersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  orderItem: {
    display: 'flex',
    gap: '12px',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px',
    alignItems: 'flex-start',
  },
  orderNumber: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#28a745',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '14px',
    flexShrink: 0,
  },
  orderContent: {
    flex: 1,
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  orderDestination: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#333',
  },
  orderStatus: {
    padding: '4px 10px',
    backgroundColor: '#d4edda',
    color: '#155724',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  orderDetails: {
    display: 'flex',
    gap: '15px',
    flexWrap: 'wrap',
  },
  orderDetail: {
    fontSize: '13px',
    color: '#555',
  },
  noOrders: {
    textAlign: 'center',
    color: '#999',
    fontSize: '14px',
    padding: '20px',
    fontStyle: 'italic',
  },
};

export default ShiftHistory;
