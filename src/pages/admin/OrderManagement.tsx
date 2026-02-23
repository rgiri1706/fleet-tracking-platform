import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Order } from '../../types';

const OrderManagement: React.FC = () => {
  const {
    orders,
    products,
    drivers,
    vehicles,
    addOrder,
    updateOrder,
    deleteOrder,
    assignDriver,
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDriver, setFilterDriver] = useState<string>('all');
  const [formData, setFormData] = useState({
    productId: '',
    quantity: 0,
    destination: '',
    destinationLat: 40.7589,
    destinationLng: -73.9851,
    status: 'pending' as const,
  });
  const [assignData, setAssignData] = useState({
    driverId: '',
    vehicleId: '',
  });
  const [errors, setErrors] = useState<any>({});

  const handleCreateOrder = () => {
    setFormData({
      productId: '',
      quantity: 0,
      destination: '',
      destinationLat: 40.7589,
      destinationLng: -73.9851,
      status: 'pending',
    });
    setErrors({});
    setShowCreateModal(true);
  };

  const validateOrderForm = (): boolean => {
    const newErrors: any = {};
    if (!formData.productId) newErrors.productId = 'Product is required';
    if (!formData.quantity || formData.quantity <= 0) newErrors.quantity = 'Valid quantity is required';
    if (!formData.destination?.trim()) newErrors.destination = 'Destination is required';
    if (!formData.destinationLat || isNaN(formData.destinationLat)) newErrors.destinationLat = 'Valid latitude is required';
    if (!formData.destinationLng || isNaN(formData.destinationLng)) newErrors.destinationLng = 'Valid longitude is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateOrderForm()) return;

    addOrder(formData);
    setShowCreateModal(false);
  };

  const handleAssignDriverClick = (order: Order) => {
    if (order.status !== 'pending') {
      alert('Only pending orders can be assigned');
      return;
    }
    setSelectedOrder(order);
    setAssignData({ driverId: '', vehicleId: '' });
    setErrors({});
    setShowAssignModal(true);
  };

  const validateAssignForm = (): boolean => {
    const newErrors: any = {};
    if (!assignData.driverId) newErrors.driverId = 'Driver is required';
    if (!assignData.vehicleId) newErrors.vehicleId = 'Vehicle is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAssignForm() || !selectedOrder) return;

    assignDriver(selectedOrder.id, assignData.driverId, assignData.vehicleId);
    setShowAssignModal(false);
  };

  const handleDeleteOrder = (id: string) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      deleteOrder(id);
    }
  };

  const filteredOrders = orders.filter(order => {
    if (filterStatus !== 'all' && order.status !== filterStatus) return false;
    if (filterDriver !== 'all' && order.assignedDriverId !== filterDriver) return false;
    return true;
  });

  const getProductName = (productId: string) => {
    return products.find(p => p.id === productId)?.name || 'Unknown';
  };

  const getDriverName = (driverId?: string) => {
    if (!driverId) return '-';
    return drivers.find(d => d.id === driverId)?.name || 'Unknown';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f39c12';
      case 'assigned': return '#3498db';
      case 'in-transit': return '#9b59b6';
      case 'completed': return '#27ae60';
      case 'failed': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Order Management</h2>
        <button onClick={handleCreateOrder} style={styles.addButton}>
          + Create Order
        </button>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Status:</label>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="assigned">Assigned</option>
            <option value="in-transit">In Transit</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Driver:</label>
          <select
            value={filterDriver}
            onChange={e => setFilterDriver(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Drivers</option>
            {drivers.map(driver => (
              <option key={driver.id} value={driver.id}>{driver.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Order ID</th>
              <th style={styles.th}>Product</th>
              <th style={styles.th}>Quantity</th>
              <th style={styles.th}>Destination</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Assigned Driver</th>
              <th style={styles.th}>Created</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.id} style={styles.tr}>
                <td style={styles.td}>{order.id}</td>
                <td style={styles.td}>{order.productId ? getProductName(order.productId) : order.productCode || 'N/A'}</td>
                <td style={styles.td}>{order.quantity}</td>
                <td style={styles.td}>{order.destination || 'N/A'}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: getStatusColor(order.status)
                  }}>
                    {order.status}
                  </span>
                </td>
                <td style={styles.td}>{getDriverName(order.assignedDriverId)}</td>
                <td style={styles.td}>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td style={styles.td}>
                  {order.status === 'pending' && (
                    <button
                      onClick={() => handleAssignDriverClick(order)}
                      style={styles.assignBtn}
                    >
                      Assign
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteOrder(order.id)}
                    style={styles.deleteBtn}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredOrders.length === 0 && (
          <div style={styles.emptyState}>
            No orders found matching the filters
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      {showCreateModal && (
        <div style={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Create New Order</h3>
              <button onClick={() => setShowCreateModal(false)} style={styles.closeButton}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmitOrder} style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Product *</label>
                <select
                  value={formData.productId}
                  onChange={e => setFormData({ ...formData, productId: e.target.value })}
                  style={styles.input}
                >
                  <option value="">Select Product</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} (Stock: {product.stockQuantity})
                    </option>
                  ))}
                </select>
                {errors.productId && <span style={styles.errorText}>{errors.productId}</span>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Quantity *</label>
                <input
                  type="number"
                  value={formData.quantity || ''}
                  onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                  style={styles.input}
                />
                {errors.quantity && <span style={styles.errorText}>{errors.quantity}</span>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Destination *</label>
                <input
                  type="text"
                  value={formData.destination}
                  onChange={e => setFormData({ ...formData, destination: e.target.value })}
                  style={styles.input}
                />
                {errors.destination && <span style={styles.errorText}>{errors.destination}</span>}
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Latitude *</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.destinationLat}
                    onChange={e => setFormData({ ...formData, destinationLat: parseFloat(e.target.value) })}
                    style={styles.input}
                  />
                  {errors.destinationLat && <span style={styles.errorText}>{errors.destinationLat}</span>}
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Longitude *</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.destinationLng}
                    onChange={e => setFormData({ ...formData, destinationLng: parseFloat(e.target.value) })}
                    style={styles.input}
                  />
                  {errors.destinationLng && <span style={styles.errorText}>{errors.destinationLng}</span>}
                </div>
              </div>

              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowCreateModal(false)} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.saveButton}>
                  Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Driver Modal */}
      {showAssignModal && selectedOrder && (
        <div style={styles.modalOverlay} onClick={() => setShowAssignModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Assign Driver to Order #{selectedOrder.id}</h3>
              <button onClick={() => setShowAssignModal(false)} style={styles.closeButton}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmitAssignment} style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Select Driver *</label>
                <select
                  value={assignData.driverId}
                  onChange={e => setAssignData({ ...assignData, driverId: e.target.value })}
                  style={styles.input}
                >
                  <option value="">Select Driver</option>
                  {drivers.filter(d => !d.status || d.status === 'active').map(driver => (
                    <option key={driver.id} value={driver.id}>
                      {driver.name} - {driver.licenseNumber || (driver as any).license || 'N/A'}
                    </option>
                  ))}
                </select>
                {errors.driverId && <span style={styles.errorText}>{errors.driverId}</span>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Select Vehicle *</label>
                <select
                  value={assignData.vehicleId}
                  onChange={e => setAssignData({ ...assignData, vehicleId: e.target.value })}
                  style={styles.input}
                >
                  <option value="">Select Vehicle</option>
                  {vehicles.filter(v => !v.status || v.status === 'available' || v.status === 'in-use').map(vehicle => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.registrationNumber} - {vehicle.make} {vehicle.model} (Capacity: {vehicle.capacity}kg)
                    </option>
                  ))}
                </select>
                {errors.vehicleId && <span style={styles.errorText}>{errors.vehicleId}</span>}
              </div>

              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowAssignModal(false)} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.saveButton}>
                  Assign Driver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  addButton: {
    padding: '12px 24px',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  filters: {
    display: 'flex',
    gap: '20px',
    marginBottom: '20px',
    padding: '16px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
  },
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  filterLabel: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#2c3e50',
  },
  filterSelect: {
    padding: '8px 12px',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '14px',
    cursor: 'pointer',
  },
  tableContainer: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    padding: '12px',
    textAlign: 'left',
    backgroundColor: '#f8f9fa',
    borderBottom: '2px solid #e0e0e0',
    fontWeight: '600',
    color: '#2c3e50',
    fontSize: '14px',
  },
  tr: {
    borderBottom: '1px solid #e0e0e0',
  },
  td: {
    padding: '12px',
    fontSize: '14px',
    color: '#34495e',
  },
  badge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    color: 'white',
    display: 'inline-block',
  },
  assignBtn: {
    padding: '6px 12px',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '12px',
    cursor: 'pointer',
    marginRight: '8px',
  },
  deleteBtn: {
    padding: '6px 12px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '12px',
    cursor: 'pointer',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px',
    color: '#7f8c8d',
    fontSize: '16px',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '90vh',
    overflow: 'auto',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #e0e0e0',
  },
  modalTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '32px',
    cursor: 'pointer',
    color: '#7f8c8d',
    lineHeight: '1',
  },
  modalBody: {
    padding: '24px',
  },
  formGroup: {
    marginBottom: '20px',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#2c3e50',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  errorText: {
    display: 'block',
    marginTop: '4px',
    fontSize: '12px',
    color: '#e74c3c',
  },
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '24px',
  },
  cancelButton: {
    padding: '10px 20px',
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  saveButton: {
    padding: '10px 20px',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default OrderManagement;
