import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Order } from '../../types';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

interface FailureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

const FailureModal: React.FC<FailureModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');

  const handleSubmit = () => {
    if (!reason.trim()) {
      toast.error('Please enter a failure reason');
      return;
    }
    onSubmit(reason);
    setReason('');
  };

  if (!isOpen) return null;

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 style={styles.modalTitle}>Mark Order as Failed</h3>
        <p style={styles.modalText}>Please provide a reason for the failure:</p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Enter failure reason..."
          style={styles.textarea}
          rows={4}
        />
        <div style={styles.modalButtons}>
          <button onClick={onClose} style={styles.cancelButton}>
            Cancel
          </button>
          <button onClick={handleSubmit} style={styles.submitButton}>
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

const DeliveryManagement: React.FC = () => {
  const {
    currentUser,
    allocations,
    orders,
    products,
    updateOrder,
    updateProduct,
  } = useApp();

  const [todayOrders, setTodayOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isFailureModalOpen, setIsFailureModalOpen] = useState(false);

  useEffect(() => {
    if (!currentUser?.driverId) return;

    // Get today's date in YYYY-MM-DD format
    const today = format(new Date(), 'yyyy-MM-dd');

    // Find today's allocation for the current driver
    const allocation = allocations.find(
      (a) => a.driverId === currentUser.driverId && a.date === today
    );

    if (allocation) {
      // Get all orders assigned to this driver for today
      const driverOrders = orders.filter((order) =>
        allocation.orderIds.includes(order.id)
      );
      setTodayOrders(driverOrders);
    } else {
      setTodayOrders([]);
    }
  }, [currentUser, allocations, orders]);

  const handleMarkAsCompleted = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      toast.error('Order not found');
      return;
    }

    // Update order status
    updateOrder(orderId, {
      status: 'completed',
      completedAt: new Date().toISOString(),
    });

    // Update product inventory (reduce stock)
    if (order.productId) {
      const product = products.find((p) => p.id === order.productId);
      if (product) {
        const newStockQuantity = product.stockQuantity - order.quantity;
        if (newStockQuantity >= 0) {
          updateProduct(product.id, {
            stockQuantity: newStockQuantity,
          });
          toast.success(`Order completed! Inventory updated for ${product.name}`);
        } else {
          toast.warning(`Order completed but inventory shows negative stock for ${product.name}`);
          updateProduct(product.id, {
            stockQuantity: newStockQuantity,
          });
        }
      } else {
        toast.success('Order marked as completed!');
      }
    } else {
      toast.success('Order marked as completed!');
    }
  };

  const handleMarkAsFailed = (orderId: string) => {
    setSelectedOrderId(orderId);
    setIsFailureModalOpen(true);
  };

  const handleFailureSubmit = (reason: string) => {
    if (!selectedOrderId) return;

    updateOrder(selectedOrderId, {
      status: 'failed',
      failureReason: reason,
      completedAt: new Date().toISOString(),
    });

    toast.error(`Order marked as failed: ${reason}`);
    setIsFailureModalOpen(false);
    setSelectedOrderId(null);
  };

  const getProductById = (productId: string) => {
    return products.find((p) => p.id === productId);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'completed':
        return { ...styles.statusBadge, ...styles.statusCompleted };
      case 'failed':
        return { ...styles.statusBadge, ...styles.statusFailed };
      case 'in-transit':
        return { ...styles.statusBadge, ...styles.statusInTransit };
      case 'assigned':
        return { ...styles.statusBadge, ...styles.statusAssigned };
      default:
        return { ...styles.statusBadge, ...styles.statusPending };
    }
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

  const pendingOrders = todayOrders.filter(
    (order) => order.status === 'assigned' || order.status === 'in-transit'
  );
  const completedOrders = todayOrders.filter((order) => order.status === 'completed');
  const failedOrders = todayOrders.filter((order) => order.status === 'failed');

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Delivery Management</h2>

      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{todayOrders.length}</div>
          <div style={styles.statLabel}>Total Orders</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#ffa500' }}>{pendingOrders.length}</div>
          <div style={styles.statLabel}>Pending</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#28a745' }}>{completedOrders.length}</div>
          <div style={styles.statLabel}>Completed</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#dc3545' }}>{failedOrders.length}</div>
          <div style={styles.statLabel}>Failed</div>
        </div>
      </div>

      {todayOrders.length === 0 ? (
        <div style={styles.noOrdersCard}>
          <h3 style={styles.noOrdersTitle}>No Orders Assigned</h3>
          <p style={styles.noOrdersText}>
            You don't have any orders assigned for today. Check with your administrator.
          </p>
        </div>
      ) : (
        <div style={styles.ordersList}>
          {todayOrders.map((order) => {
            const product = order.productId ? getProductById(order.productId) : undefined;
            const canComplete = order.status === 'assigned' || order.status === 'in-transit';
            const isCompleted = order.status === 'completed' || order.status === 'failed';

            return (
              <div key={order.id} style={styles.orderCard}>
                <div style={styles.orderHeader}>
                  <div>
                    <h3 style={styles.orderDestination}>{order.destination || 'N/A'}</h3>
                    {order.destinationLat !== undefined && order.destinationLng !== undefined && (
                      <p style={styles.orderCoordinates}>
                        Coordinates: {order.destinationLat.toFixed(4)},{' '}
                        {order.destinationLng.toFixed(4)}
                      </p>
                    )}
                  </div>
                  <span style={getStatusStyle(order.status)}>{order.status}</span>
                </div>

                <div style={styles.orderBody}>
                  <div style={styles.orderDetails}>
                    <div style={styles.orderDetail}>
                      <span style={styles.detailLabel}>Product:</span>
                      <span style={styles.detailValue}>{product?.name || 'Unknown'}</span>
                    </div>
                    <div style={styles.orderDetail}>
                      <span style={styles.detailLabel}>Category:</span>
                      <span style={styles.detailValue}>{product?.category || 'N/A'}</span>
                    </div>
                    <div style={styles.orderDetail}>
                      <span style={styles.detailLabel}>Quantity:</span>
                      <span style={styles.detailValue}>{order.quantity}</span>
                    </div>
                    {product && (
                      <div style={styles.orderDetail}>
                        <span style={styles.detailLabel}>Unit Price:</span>
                        <span style={styles.detailValue}>${product.price}</span>
                      </div>
                    )}
                    <div style={styles.orderDetail}>
                      <span style={styles.detailLabel}>Created:</span>
                      <span style={styles.detailValue}>
                        {format(new Date(order.createdAt), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                    {order.completedAt && (
                      <div style={styles.orderDetail}>
                        <span style={styles.detailLabel}>Completed:</span>
                        <span style={styles.detailValue}>
                          {format(new Date(order.completedAt), 'MMM dd, yyyy HH:mm')}
                        </span>
                      </div>
                    )}
                    {order.failureReason && (
                      <div style={styles.failureReason}>
                        <span style={styles.detailLabel}>Failure Reason:</span>
                        <p style={styles.failureText}>{order.failureReason}</p>
                      </div>
                    )}
                  </div>

                  {!isCompleted && (
                    <div style={styles.orderActions}>
                      <button
                        onClick={() => handleMarkAsCompleted(order.id)}
                        disabled={!canComplete}
                        style={{
                          ...styles.actionButton,
                          ...(canComplete ? styles.completeButton : styles.disabledButton),
                        }}
                      >
                        Mark as Completed
                      </button>
                      <button
                        onClick={() => handleMarkAsFailed(order.id)}
                        disabled={!canComplete}
                        style={{
                          ...styles.actionButton,
                          ...(canComplete ? styles.failButton : styles.disabledButton),
                        }}
                      >
                        Mark as Failed
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <FailureModal
        isOpen={isFailureModalOpen}
        onClose={() => {
          setIsFailureModalOpen(false);
          setSelectedOrderId(null);
        }}
        onSubmit={handleFailureSubmit}
      />
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    maxWidth: '1200px',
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
  noOrdersCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '40px',
    textAlign: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  noOrdersTitle: {
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#555',
    marginBottom: '10px',
  },
  noOrdersText: {
    fontSize: '16px',
    color: '#777',
    margin: 0,
  },
  ordersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    transition: 'box-shadow 0.2s',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderBottom: '1px solid #e0e0e0',
  },
  orderDestination: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
    margin: '0 0 5px 0',
  },
  orderCoordinates: {
    fontSize: '13px',
    color: '#666',
    margin: 0,
  },
  statusBadge: {
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    textTransform: 'capitalize',
    whiteSpace: 'nowrap',
  },
  statusPending: {
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
  },
  statusAssigned: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  statusInTransit: {
    backgroundColor: '#d1ecf1',
    color: '#0c5460',
  },
  statusCompleted: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  statusFailed: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
  },
  orderBody: {
    padding: '20px',
  },
  orderDetails: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px',
    marginBottom: '20px',
  },
  orderDetail: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
  },
  detailLabel: {
    fontSize: '14px',
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: '15px',
    color: '#333',
    fontWeight: '600',
  },
  failureReason: {
    gridColumn: '1 / -1',
    padding: '15px',
    backgroundColor: '#f8d7da',
    borderRadius: '4px',
    border: '1px solid #f5c6cb',
  },
  failureText: {
    fontSize: '14px',
    color: '#721c24',
    margin: '5px 0 0 0',
  },
  orderActions: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'flex-end',
  },
  actionButton: {
    padding: '12px 24px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  completeButton: {
    backgroundColor: '#28a745',
    color: 'white',
  },
  failButton: {
    backgroundColor: '#dc3545',
    color: 'white',
  },
  disabledButton: {
    backgroundColor: '#e9ecef',
    color: '#adb5bd',
    cursor: 'not-allowed',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '30px',
    maxWidth: '500px',
    width: '90%',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  modalTitle: {
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#333',
    marginTop: 0,
    marginBottom: '15px',
  },
  modalText: {
    fontSize: '16px',
    color: '#555',
    marginBottom: '15px',
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '15px',
    fontFamily: 'inherit',
    resize: 'vertical',
    marginBottom: '20px',
    boxSizing: 'border-box',
  },
  modalButtons: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    padding: '10px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '600',
  },
  submitButton: {
    padding: '10px 20px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '600',
  },
};

export default DeliveryManagement;
