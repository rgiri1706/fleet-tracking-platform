import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Inventory } from '../../types';

const InventoryDashboard: React.FC = () => {
  const { inventory, hubs, products, updateInventory } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterHub, setFilterHub] = useState<string>('all');
  const [filterStockLevel, setFilterStockLevel] = useState<'all' | 'good' | 'low' | 'critical'>('all');

  const getStockStatus = (item: Inventory): 'good' | 'low' | 'critical' => {
    const percentage = (item.quantity / item.minStockLevel) * 100;
    if (percentage >= 100) return 'good';
    if (percentage >= 50) return 'low';
    return 'critical';
  };

  const getStockColor = (status: 'good' | 'low' | 'critical'): string => {
    switch (status) {
      case 'good':
        return '#27ae60';
      case 'low':
        return '#f39c12';
      case 'critical':
        return '#e74c3c';
    }
  };

  const getHubName = (hubId: string) => {
    return hubs.find(h => h.id === hubId)?.name || 'Unknown';
  };

  const getProductName = (productId: string) => {
    return products.find(p => p.id === productId)?.name || 'Unknown';
  };

  const filteredInventory = inventory.filter(item => {
    const hubName = getHubName(item.hubId).toLowerCase();
    const productName = getProductName(item.productId).toLowerCase();
    const matchesSearch = searchTerm === '' || hubName.includes(searchTerm.toLowerCase()) || productName.includes(searchTerm.toLowerCase());
    const matchesHub = filterHub === 'all' || item.hubId === filterHub;
    const status = getStockStatus(item);
    const matchesStockLevel = filterStockLevel === 'all' || status === filterStockLevel;

    return matchesSearch && matchesHub && matchesStockLevel;
  });

  // Group inventory by hub
  const inventoryByHub = hubs.map(hub => {
    const hubInventory = filteredInventory.filter(item => item.hubId === hub.id);
    return {
      hub,
      items: hubInventory,
    };
  }).filter(group => group.items.length > 0);

  // Calculate statistics
  const stats = {
    totalItems: inventory.length,
    goodStock: inventory.filter(i => getStockStatus(i) === 'good').length,
    lowStock: inventory.filter(i => getStockStatus(i) === 'low').length,
    criticalStock: inventory.filter(i => getStockStatus(i) === 'critical').length,
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Inventory Dashboard</h2>
      </div>

      {/* Statistics Cards */}
      <div style={styles.statsGrid}>
        <div style={{ ...styles.statCard, borderLeftColor: '#3498db' }}>
          <div style={styles.statValue}>{stats.totalItems}</div>
          <div style={styles.statLabel}>Total Items</div>
        </div>
        <div style={{ ...styles.statCard, borderLeftColor: '#27ae60' }}>
          <div style={styles.statValue}>{stats.goodStock}</div>
          <div style={styles.statLabel}>Good Stock</div>
        </div>
        <div style={{ ...styles.statCard, borderLeftColor: '#f39c12' }}>
          <div style={styles.statValue}>{stats.lowStock}</div>
          <div style={styles.statLabel}>Low Stock</div>
        </div>
        <div style={{ ...styles.statCard, borderLeftColor: '#e74c3c' }}>
          <div style={styles.statValue}>{stats.criticalStock}</div>
          <div style={styles.statLabel}>Critical Stock</div>
        </div>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Search:</label>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search hub or product..."
            style={styles.searchInput}
          />
        </div>
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Hub:</label>
          <select
            value={filterHub}
            onChange={e => setFilterHub(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Hubs</option>
            {hubs.map(hub => (
              <option key={hub.id} value={hub.id}>{hub.name}</option>
            ))}
          </select>
        </div>
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Stock Level:</label>
          <select
            value={filterStockLevel}
            onChange={e => setFilterStockLevel(e.target.value as any)}
            style={styles.filterSelect}
          >
            <option value="all">All Levels</option>
            <option value="good">Good (100%+)</option>
            <option value="low">Low (50-100%)</option>
            <option value="critical">Critical (&lt;50%)</option>
          </select>
        </div>
      </div>

      {/* Inventory by Hub */}
      {inventoryByHub.length === 0 ? (
        <div style={styles.emptyState}>
          No inventory items found matching the filters
        </div>
      ) : (
        inventoryByHub.map(group => (
          <div key={group.hub.id} style={styles.hubSection}>
            <div style={styles.hubHeader}>
              <h3 style={styles.hubName}>{group.hub.name}</h3>
              <div style={styles.hubBadge}>
                {group.hub.type === 'hub' ? '🏢 Hub' : '🏭 Terminal'}
              </div>
            </div>
            <div style={styles.hubAddress}>{group.hub.address}</div>

            <div style={styles.tableContainer}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Product</th>
                    <th style={styles.th}>Current Stock</th>
                    <th style={styles.th}>Min Stock Level</th>
                    <th style={styles.th}>Stock Percentage</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {group.items.map(item => {
                    const status = getStockStatus(item);
                    const percentage = (item.quantity / item.minStockLevel) * 100;

                    return (
                      <tr key={item.id} style={styles.tr}>
                        <td style={styles.td}>{getProductName(item.productId)}</td>
                        <td style={styles.td}>
                          <strong>{item.quantity}</strong> units
                        </td>
                        <td style={styles.td}>{item.minStockLevel} units</td>
                        <td style={styles.td}>
                          <div style={styles.progressBarContainer}>
                            <div
                              style={{
                                ...styles.progressBar,
                                width: `${Math.min(percentage, 100)}%`,
                                backgroundColor: getStockColor(status),
                              }}
                            />
                            <span style={styles.progressText}>{percentage.toFixed(0)}%</span>
                          </div>
                        </td>
                        <td style={styles.td}>
                          <span
                            style={{
                              ...styles.badge,
                              backgroundColor: getStockColor(status),
                            }}
                          >
                            {status === 'good' && '✓ Good'}
                            {status === 'low' && '⚠ Low'}
                            {status === 'critical' && '⚠ Critical'}
                          </span>
                        </td>
                        <td style={styles.td}>
                          {new Date(item.lastUpdated).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))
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
    marginBottom: '24px',
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    padding: '20px',
    borderLeft: '4px solid',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: '8px',
  },
  statLabel: {
    fontSize: '14px',
    color: '#7f8c8d',
    fontWeight: '500',
  },
  filters: {
    display: 'flex',
    gap: '20px',
    marginBottom: '24px',
    padding: '16px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    flexWrap: 'wrap',
  },
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: '1',
    minWidth: '200px',
  },
  filterLabel: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#2c3e50',
    whiteSpace: 'nowrap',
  },
  searchInput: {
    flex: 1,
    padding: '8px 12px',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '14px',
  },
  filterSelect: {
    flex: 1,
    padding: '8px 12px',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '14px',
    cursor: 'pointer',
  },
  hubSection: {
    marginBottom: '32px',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '20px',
    backgroundColor: '#fafbfc',
  },
  hubHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  hubName: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  hubBadge: {
    padding: '6px 12px',
    backgroundColor: '#3498db',
    color: 'white',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
  },
  hubAddress: {
    fontSize: '14px',
    color: '#7f8c8d',
    marginBottom: '16px',
  },
  tableContainer: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: 'white',
    borderRadius: '8px',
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
  progressBarContainer: {
    position: 'relative',
    width: '100%',
    height: '24px',
    backgroundColor: '#ecf0f1',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    transition: 'width 0.3s ease',
    borderRadius: '12px',
  },
  progressText: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px',
    color: '#7f8c8d',
    fontSize: '16px',
  },
};

export default InventoryDashboard;
