import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Allocation } from '../../types';

const VehicleAllocation: React.FC = () => {
  const {
    allocations,
    drivers,
    vehicles,
    addAllocation,
    updateAllocation,
    deleteAllocation,
    checkAllocationConflict,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    driverId: '',
    vehicleId: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '17:00',
    orderIds: [] as string[],
    shiftStarted: false,
    shiftEnded: false,
  });
  const [errors, setErrors] = useState<any>({});
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('list');

  const handleAddAllocation = () => {
    setFormData({
      driverId: '',
      vehicleId: '',
      date: selectedDate,
      startTime: '09:00',
      endTime: '17:00',
      orderIds: [],
      shiftStarted: false,
      shiftEnded: false,
    });
    setErrors({});
    setShowModal(true);
  };

  const validateForm = (): boolean => {
    const newErrors: any = {};
    if (!formData.driverId) newErrors.driverId = 'Driver is required';
    if (!formData.vehicleId) newErrors.vehicleId = 'Vehicle is required';
    if (!formData.date) newErrors.date = 'Date is required';

    // Check for vehicle allocation conflict
    if (formData.vehicleId && formData.date && checkAllocationConflict(formData.vehicleId, formData.date)) {
      newErrors.vehicleId = 'This vehicle is already allocated for this date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    addAllocation(formData);
    setShowModal(false);
  };

  const handleDeleteAllocation = (id: string) => {
    if (window.confirm('Are you sure you want to delete this allocation?')) {
      deleteAllocation(id);
    }
  };

  const getDriverName = (driverId: string) => {
    return drivers.find(d => d.id === driverId)?.name || 'Unknown';
  };

  const getVehicleName = (vehicleId: string) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.registrationNumber} (${vehicle.make} ${vehicle.model})` : 'Unknown';
  };

  const filteredAllocations = allocations.filter(a => a.date === selectedDate);

  const allAllocations = allocations.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Generate calendar dates
  const generateCalendarDates = () => {
    const today = new Date();
    const dates: string[] = [];
    for (let i = -7; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  const calendarDates = generateCalendarDates();

  const getAllocationsForDate = (date: string) => {
    return allocations.filter(a => a.date === date);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Vehicle Allocations</h2>
        <div style={styles.headerActions}>
          <div style={styles.viewToggle}>
            <button
              onClick={() => setViewMode('list')}
              style={{
                ...styles.toggleBtn,
                ...(viewMode === 'list' ? styles.toggleBtnActive : {}),
              }}
            >
              List View
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              style={{
                ...styles.toggleBtn,
                ...(viewMode === 'calendar' ? styles.toggleBtnActive : {}),
              }}
            >
              Calendar View
            </button>
          </div>
          <button onClick={handleAddAllocation} style={styles.addButton}>
            + New Allocation
          </button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div>
          {/* Calendar View */}
          <div style={styles.calendarContainer}>
            {calendarDates.map(date => {
              const dateAllocations = getAllocationsForDate(date);
              const isToday = date === new Date().toISOString().split('T')[0];
              const isSelected = date === selectedDate;

              return (
                <div
                  key={date}
                  style={{
                    ...styles.calendarDay,
                    ...(isToday ? styles.calendarDayToday : {}),
                    ...(isSelected ? styles.calendarDaySelected : {}),
                  }}
                  onClick={() => setSelectedDate(date)}
                >
                  <div style={styles.calendarDayHeader}>
                    <div style={styles.calendarDayDate}>
                      {new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div style={styles.calendarDayNumber}>
                      {new Date(date).getDate()}
                    </div>
                  </div>
                  <div style={styles.calendarDayContent}>
                    <div style={styles.allocationCount}>
                      {dateAllocations.length} allocation{dateAllocations.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Date Details */}
          <div style={styles.selectedDateSection}>
            <h3 style={styles.selectedDateTitle}>
              Allocations for {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </h3>
            {filteredAllocations.length === 0 ? (
              <div style={styles.emptyState}>No allocations for this date</div>
            ) : (
              <div style={styles.allocationList}>
                {filteredAllocations.map(allocation => (
                  <div key={allocation.id} style={styles.allocationCard}>
                    <div style={styles.allocationCardHeader}>
                      <div>
                        <div style={styles.allocationDriver}>{getDriverName(allocation.driverId)}</div>
                        <div style={styles.allocationVehicle}>{getVehicleName(allocation.vehicleId)}</div>
                      </div>
                      <button
                        onClick={() => handleDeleteAllocation(allocation.id)}
                        style={styles.deleteBtn}
                      >
                        Delete
                      </button>
                    </div>
                    <div style={styles.allocationDetails}>
                      <div style={styles.allocationTime}>
                        {allocation.startTime} - {allocation.endTime}
                      </div>
                      <div style={styles.allocationStatus}>
                        {allocation.shiftEnded ? '✓ Completed' : allocation.shiftStarted ? '🚚 In Progress' : '⏱ Scheduled'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        // List View
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Driver</th>
                <th style={styles.th}>Vehicle</th>
                <th style={styles.th}>Time</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allAllocations.map(allocation => (
                <tr key={allocation.id} style={styles.tr}>
                  <td style={styles.td}>{new Date(allocation.date).toLocaleDateString()}</td>
                  <td style={styles.td}>{getDriverName(allocation.driverId)}</td>
                  <td style={styles.td}>{getVehicleName(allocation.vehicleId)}</td>
                  <td style={styles.td}>{allocation.startTime} - {allocation.endTime}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      backgroundColor: allocation.shiftEnded ? '#27ae60' : allocation.shiftStarted ? '#3498db' : '#95a5a6'
                    }}>
                      {allocation.shiftEnded ? 'Completed' : allocation.shiftStarted ? 'In Progress' : 'Scheduled'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button
                      onClick={() => handleDeleteAllocation(allocation.id)}
                      style={styles.deleteBtn}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {allAllocations.length === 0 && (
            <div style={styles.emptyState}>No allocations found</div>
          )}
        </div>
      )}

      {/* Create Allocation Modal */}
      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Create Vehicle Allocation</h3>
              <button onClick={() => setShowModal(false)} style={styles.closeButton}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Date *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  style={styles.input}
                />
                {errors.date && <span style={styles.errorText}>{errors.date}</span>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Driver *</label>
                <select
                  value={formData.driverId}
                  onChange={e => setFormData({ ...formData, driverId: e.target.value })}
                  style={styles.input}
                >
                  <option value="">Select Driver</option>
                  {drivers.map(driver => (
                    <option key={driver.id} value={driver.id}>
                      {driver.name} - {driver.licenseNumber}
                    </option>
                  ))}
                </select>
                {errors.driverId && <span style={styles.errorText}>{errors.driverId}</span>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Vehicle *</label>
                <select
                  value={formData.vehicleId}
                  onChange={e => setFormData({ ...formData, vehicleId: e.target.value })}
                  style={styles.input}
                >
                  <option value="">Select Vehicle</option>
                  {vehicles.map(vehicle => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.registrationNumber} - {vehicle.make} {vehicle.model}
                    </option>
                  ))}
                </select>
                {errors.vehicleId && <span style={styles.errorText}>{errors.vehicleId}</span>}
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Start Time</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                    style={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>End Time</label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowModal(false)} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.saveButton}>
                  Create Allocation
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
    flexWrap: 'wrap',
    gap: '16px',
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  headerActions: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  viewToggle: {
    display: 'flex',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '2px solid #e0e0e0',
  },
  toggleBtn: {
    padding: '8px 16px',
    border: 'none',
    backgroundColor: 'white',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#7f8c8d',
    fontWeight: '500',
  },
  toggleBtnActive: {
    backgroundColor: '#3498db',
    color: 'white',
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
  calendarContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '12px',
    marginBottom: '30px',
  },
  calendarDay: {
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    padding: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    backgroundColor: 'white',
  },
  calendarDayToday: {
    borderColor: '#3498db',
    backgroundColor: '#ebf5fb',
  },
  calendarDaySelected: {
    borderColor: '#27ae60',
    backgroundColor: '#eafaf1',
  },
  calendarDayHeader: {
    marginBottom: '8px',
  },
  calendarDayDate: {
    fontSize: '12px',
    color: '#7f8c8d',
    fontWeight: '600',
  },
  calendarDayNumber: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  calendarDayContent: {
    paddingTop: '8px',
    borderTop: '1px solid #e0e0e0',
  },
  allocationCount: {
    fontSize: '12px',
    color: '#7f8c8d',
  },
  selectedDateSection: {
    marginTop: '30px',
  },
  selectedDateTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: '16px',
  },
  allocationList: {
    display: 'grid',
    gap: '12px',
  },
  allocationCard: {
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '16px',
    backgroundColor: '#f8f9fa',
  },
  allocationCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'start',
    marginBottom: '12px',
  },
  allocationDriver: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: '4px',
  },
  allocationVehicle: {
    fontSize: '14px',
    color: '#7f8c8d',
  },
  allocationDetails: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  allocationTime: {
    fontSize: '14px',
    color: '#34495e',
  },
  allocationStatus: {
    fontSize: '14px',
    color: '#27ae60',
    fontWeight: '600',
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

export default VehicleAllocation;
