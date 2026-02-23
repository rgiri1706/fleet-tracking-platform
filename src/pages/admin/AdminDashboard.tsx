import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const AdminDashboard: React.FC = () => {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { path: '/admin/master-data', label: 'Master Data', icon: '📊' },
    { path: '/admin/orders', label: 'Orders', icon: '📦' },
    { path: '/admin/allocations', label: 'Vehicle Allocations', icon: '🚚' },
    { path: '/admin/fleet-map', label: 'Fleet Map', icon: '🗺️' },
    { path: '/admin/inventory', label: 'Inventory', icon: '📋' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <h2 style={styles.logo}>Fleet Tracking</h2>
          <p style={styles.userInfo}>{currentUser?.name}</p>
          <p style={styles.roleInfo}>Administrator</p>
        </div>

        <nav style={styles.nav}>
          {menuItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                ...styles.navLink,
                ...(isActive(item.path) ? styles.navLinkActive : {}),
              }}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <button onClick={handleLogout} style={styles.logoutButton}>
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <div style={styles.header}>
          <h1 style={styles.headerTitle}>Admin Dashboard</h1>
          <div style={styles.headerActions}>
            <span style={styles.dateTime}>
              {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>

        <div style={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  sidebar: {
    width: '280px',
    backgroundColor: '#2c3e50',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '2px 0 10px rgba(0, 0, 0, 0.1)',
  },
  sidebarHeader: {
    padding: '30px 20px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  },
  logo: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 'bold',
    color: 'white',
    marginBottom: '12px',
  },
  userInfo: {
    margin: 0,
    fontSize: '14px',
    color: '#ecf0f1',
    marginBottom: '4px',
  },
  roleInfo: {
    margin: 0,
    fontSize: '12px',
    color: '#95a5a6',
  },
  nav: {
    flex: 1,
    padding: '20px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 20px',
    color: '#ecf0f1',
    textDecoration: 'none',
    transition: 'all 0.2s',
    borderLeft: '3px solid transparent',
  },
  navLinkActive: {
    backgroundColor: 'rgba(52, 152, 219, 0.2)',
    borderLeftColor: '#3498db',
    color: 'white',
    fontWeight: '600',
  },
  navIcon: {
    fontSize: '20px',
  },
  logoutButton: {
    margin: '20px',
    padding: '12px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    backgroundColor: 'white',
    padding: '20px 30px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  dateTime: {
    fontSize: '14px',
    color: '#7f8c8d',
  },
  content: {
    flex: 1,
    padding: '30px',
    overflow: 'auto',
  },
};

export default AdminDashboard;
