import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Hub, Driver, Vehicle, Product } from '../../types';

type TabType = 'hubs' | 'drivers' | 'vehicles' | 'products';

const MasterData: React.FC = () => {
  const {
    hubs,
    drivers,
    vehicles,
    products,
    addHub,
    updateHub,
    deleteHub,
    addDriver,
    updateDriver,
    deleteDriver,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useApp();

  const [activeTab, setActiveTab] = useState<TabType>('hubs');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [errors, setErrors] = useState<any>({});

  const tabs = [
    { id: 'hubs' as TabType, label: 'Hubs & Terminals', icon: '🏢' },
    { id: 'drivers' as TabType, label: 'Drivers', icon: '👤' },
    { id: 'vehicles' as TabType, label: 'Vehicles', icon: '🚚' },
    { id: 'products' as TabType, label: 'Products', icon: '📦' },
  ];

  const handleAdd = () => {
    setEditingItem(null);
    setFormData({});
    setErrors({});
    setShowModal(true);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setFormData(item);
    setErrors({});
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    switch (activeTab) {
      case 'hubs':
        deleteHub(id);
        break;
      case 'drivers':
        deleteDriver(id);
        break;
      case 'vehicles':
        deleteVehicle(id);
        break;
      case 'products':
        deleteProduct(id);
        break;
    }
  };

  const validateForm = (): boolean => {
    const newErrors: any = {};

    switch (activeTab) {
      case 'hubs':
        if (!formData.name?.trim()) newErrors.name = 'Name is required';
        if (!formData.address?.trim()) newErrors.address = 'Address is required';
        if (!formData.latitude || isNaN(formData.latitude)) newErrors.latitude = 'Valid latitude is required';
        if (!formData.longitude || isNaN(formData.longitude)) newErrors.longitude = 'Valid longitude is required';
        if (!formData.type) newErrors.type = 'Type is required';
        break;
      case 'drivers':
        if (!formData.name?.trim()) newErrors.name = 'Name is required';
        if (!formData.licenseNumber?.trim()) newErrors.licenseNumber = 'License number is required';
        if (!formData.phone?.trim()) newErrors.phone = 'Phone is required';
        if (!formData.email?.trim()) newErrors.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
        break;
      case 'vehicles':
        if (!formData.registrationNumber?.trim()) newErrors.registrationNumber = 'Registration number is required';
        if (!formData.make?.trim()) newErrors.make = 'Make is required';
        if (!formData.model?.trim()) newErrors.model = 'Model is required';
        if (!formData.year || isNaN(formData.year)) newErrors.year = 'Valid year is required';
        if (!formData.capacity || isNaN(formData.capacity)) newErrors.capacity = 'Valid capacity is required';
        break;
      case 'products':
        if (!formData.name?.trim()) newErrors.name = 'Name is required';
        if (!formData.category?.trim()) newErrors.category = 'Category is required';
        if (!formData.price || isNaN(formData.price)) newErrors.price = 'Valid price is required';
        if (formData.stockQuantity === undefined || isNaN(formData.stockQuantity)) newErrors.stockQuantity = 'Valid stock quantity is required';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (editingItem) {
        // Update
        switch (activeTab) {
          case 'hubs':
            updateHub(editingItem.id, formData);
            break;
          case 'drivers':
            updateDriver(editingItem.id, formData);
            break;
          case 'vehicles':
            updateVehicle(editingItem.id, formData);
            break;
          case 'products':
            updateProduct(editingItem.id, formData);
            break;
        }
      } else {
        // Add
        switch (activeTab) {
          case 'hubs':
            addHub(formData);
            break;
          case 'drivers':
            addDriver({ ...formData, status: 'active' });
            break;
          case 'vehicles':
            addVehicle({ ...formData, status: 'available' });
            break;
          case 'products':
            addProduct(formData);
            break;
        }
      }
      setShowModal(false);
    } catch (error) {
      console.error('Error saving item:', error);
    }
  };

  const renderTable = () => {
    switch (activeTab) {
      case 'hubs':
        return (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Address</th>
                <th style={styles.th}>Coordinates</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {hubs.map(hub => (
                <tr key={hub.id} style={styles.tr}>
                  <td style={styles.td}>{hub.name}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      backgroundColor: hub.type === 'hub' ? '#3498db' : '#9b59b6'
                    }}>
                      {hub.type}
                    </span>
                  </td>
                  <td style={styles.td}>{hub.address}</td>
                  <td style={styles.td}>{hub.latitude.toFixed(4)}, {hub.longitude.toFixed(4)}</td>
                  <td style={styles.td}>
                    <button onClick={() => handleEdit(hub)} style={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(hub.id)} style={styles.deleteBtn}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'drivers':
        return (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>License Number</th>
                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map(driver => (
                <tr key={driver.id} style={styles.tr}>
                  <td style={styles.td}>{driver.name}</td>
                  <td style={styles.td}>{driver.licenseNumber}</td>
                  <td style={styles.td}>{driver.phone}</td>
                  <td style={styles.td}>{driver.email}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      backgroundColor: driver.status === 'active' ? '#27ae60' : '#95a5a6'
                    }}>
                      {driver.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button onClick={() => handleEdit(driver)} style={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(driver.id)} style={styles.deleteBtn}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'vehicles':
        return (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Registration</th>
                <th style={styles.th}>Make</th>
                <th style={styles.th}>Model</th>
                <th style={styles.th}>Year</th>
                <th style={styles.th}>Capacity (kg)</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map(vehicle => (
                <tr key={vehicle.id} style={styles.tr}>
                  <td style={styles.td}>{vehicle.registrationNumber}</td>
                  <td style={styles.td}>{vehicle.make}</td>
                  <td style={styles.td}>{vehicle.model}</td>
                  <td style={styles.td}>{vehicle.year}</td>
                  <td style={styles.td}>{vehicle.capacity}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      backgroundColor: vehicle.status === 'available' ? '#27ae60' : vehicle.status === 'in-use' ? '#f39c12' : '#e74c3c'
                    }}>
                      {vehicle.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button onClick={() => handleEdit(vehicle)} style={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(vehicle.id)} style={styles.deleteBtn}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'products':
        return (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Price ($)</th>
                <th style={styles.th}>Stock Quantity</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id} style={styles.tr}>
                  <td style={styles.td}>{product.name}</td>
                  <td style={styles.td}>{product.category}</td>
                  <td style={styles.td}>${product.price.toFixed(2)}</td>
                  <td style={styles.td}>{product.stockQuantity}</td>
                  <td style={styles.td}>
                    <button onClick={() => handleEdit(product)} style={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(product.id)} style={styles.deleteBtn}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
    }
  };

  const renderForm = () => {
    switch (activeTab) {
      case 'hubs':
        return (
          <>
            <div style={styles.formGroup}>
              <label style={styles.label}>Name *</label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                style={styles.input}
              />
              {errors.name && <span style={styles.errorText}>{errors.name}</span>}
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Type *</label>
              <select
                value={formData.type || ''}
                onChange={e => setFormData({ ...formData, type: e.target.value })}
                style={styles.input}
              >
                <option value="">Select Type</option>
                <option value="hub">Hub</option>
                <option value="terminal">Terminal</option>
              </select>
              {errors.type && <span style={styles.errorText}>{errors.type}</span>}
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Address *</label>
              <input
                type="text"
                value={formData.address || ''}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                style={styles.input}
              />
              {errors.address && <span style={styles.errorText}>{errors.address}</span>}
            </div>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Latitude *</label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.latitude || ''}
                  onChange={e => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                  style={styles.input}
                />
                {errors.latitude && <span style={styles.errorText}>{errors.latitude}</span>}
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Longitude *</label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.longitude || ''}
                  onChange={e => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                  style={styles.input}
                />
                {errors.longitude && <span style={styles.errorText}>{errors.longitude}</span>}
              </div>
            </div>
          </>
        );
      case 'drivers':
        return (
          <>
            <div style={styles.formGroup}>
              <label style={styles.label}>Name *</label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                style={styles.input}
              />
              {errors.name && <span style={styles.errorText}>{errors.name}</span>}
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>License Number *</label>
              <input
                type="text"
                value={formData.licenseNumber || ''}
                onChange={e => setFormData({ ...formData, licenseNumber: e.target.value })}
                style={styles.input}
              />
              {errors.licenseNumber && <span style={styles.errorText}>{errors.licenseNumber}</span>}
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Phone *</label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                style={styles.input}
              />
              {errors.phone && <span style={styles.errorText}>{errors.phone}</span>}
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Email *</label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                style={styles.input}
              />
              {errors.email && <span style={styles.errorText}>{errors.email}</span>}
            </div>
          </>
        );
      case 'vehicles':
        return (
          <>
            <div style={styles.formGroup}>
              <label style={styles.label}>Registration Number *</label>
              <input
                type="text"
                value={formData.registrationNumber || ''}
                onChange={e => setFormData({ ...formData, registrationNumber: e.target.value })}
                style={styles.input}
              />
              {errors.registrationNumber && <span style={styles.errorText}>{errors.registrationNumber}</span>}
            </div>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Make *</label>
                <input
                  type="text"
                  value={formData.make || ''}
                  onChange={e => setFormData({ ...formData, make: e.target.value })}
                  style={styles.input}
                />
                {errors.make && <span style={styles.errorText}>{errors.make}</span>}
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Model *</label>
                <input
                  type="text"
                  value={formData.model || ''}
                  onChange={e => setFormData({ ...formData, model: e.target.value })}
                  style={styles.input}
                />
                {errors.model && <span style={styles.errorText}>{errors.model}</span>}
              </div>
            </div>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Year *</label>
                <input
                  type="number"
                  value={formData.year || ''}
                  onChange={e => setFormData({ ...formData, year: parseInt(e.target.value) })}
                  style={styles.input}
                />
                {errors.year && <span style={styles.errorText}>{errors.year}</span>}
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Capacity (kg) *</label>
                <input
                  type="number"
                  value={formData.capacity || ''}
                  onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                  style={styles.input}
                />
                {errors.capacity && <span style={styles.errorText}>{errors.capacity}</span>}
              </div>
            </div>
          </>
        );
      case 'products':
        return (
          <>
            <div style={styles.formGroup}>
              <label style={styles.label}>Name *</label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                style={styles.input}
              />
              {errors.name && <span style={styles.errorText}>{errors.name}</span>}
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Category *</label>
              <input
                type="text"
                value={formData.category || ''}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                style={styles.input}
              />
              {errors.category && <span style={styles.errorText}>{errors.category}</span>}
            </div>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Price ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price || ''}
                  onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  style={styles.input}
                />
                {errors.price && <span style={styles.errorText}>{errors.price}</span>}
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Stock Quantity *</label>
                <input
                  type="number"
                  value={formData.stockQuantity || ''}
                  onChange={e => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) })}
                  style={styles.input}
                />
                {errors.stockQuantity && <span style={styles.errorText}>{errors.stockQuantity}</span>}
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Master Data Management</h2>
        <button onClick={handleAdd} style={styles.addButton}>
          + Add New
        </button>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.tab,
              ...(activeTab === tab.id ? styles.tabActive : {}),
            }}
          >
            <span style={styles.tabIcon}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={styles.tableContainer}>
        {renderTable()}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                {editingItem ? 'Edit' : 'Add'} {activeTab.slice(0, -1)}
              </h3>
              <button onClick={() => setShowModal(false)} style={styles.closeButton}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} style={styles.modalBody}>
              {renderForm()}
              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowModal(false)} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.saveButton}>
                  {editingItem ? 'Update' : 'Create'}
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
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    borderBottom: '2px solid #e0e0e0',
  },
  tab: {
    padding: '12px 20px',
    border: 'none',
    backgroundColor: 'transparent',
    fontSize: '16px',
    fontWeight: '500',
    cursor: 'pointer',
    borderBottom: '3px solid transparent',
    color: '#7f8c8d',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  tabActive: {
    color: '#3498db',
    borderBottomColor: '#3498db',
    fontWeight: '600',
  },
  tabIcon: {
    fontSize: '18px',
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
  editBtn: {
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

export default MasterData;
