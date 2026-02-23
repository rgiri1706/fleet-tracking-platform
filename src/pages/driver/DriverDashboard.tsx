import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { toast } from 'react-toastify';

const DriverDashboard: React.FC = () => {
  const { currentUser, setCurrentUser } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    setCurrentUser(null);
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <h2 style={styles.logoText}>Fleet Tracker</h2>
        </div>

        <nav style={styles.nav}>
          <Link to="/driver/shift" style={styles.navLink}>
            <div style={styles.navItem}>
              <span style={styles.navIcon}>&#128337;</span>
              <span>Shift</span>
            </div>
          </Link>
          <Link to="/driver/map" style={styles.navLink}>
            <div style={styles.navItem}>
              <span style={styles.navIcon}>&#128506;</span>
              <span>Map</span>
            </div>
          </Link>
          <Link to="/driver/deliveries" style={styles.navLink}>
            <div style={styles.navItem}>
              <span style={styles.navIcon}>&#128666;</span>
              <span>Deliveries</span>
            </div>
          </Link>
          <Link to="/driver/history" style={styles.navLink}>
            <div style={styles.navItem}>
              <span style={styles.navIcon}>&#128221;</span>
              <span>History</span>
            </div>
          </Link>
        </nav>
      </aside>

      <div style={styles.main}>
        <header style={styles.header}>
          <div style={styles.headerContent}>
            <h1 style={styles.greeting}>
              Welcome, {currentUser?.name || 'Driver'}
            </h1>
            <p style={styles.role}>Driver Dashboard</p>
          </div>
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </header>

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
    height: '100vh',
    backgroundColor: '#f5f5f5',
  },
  sidebar: {
    width: '250px',
    backgroundColor: '#2c3e50',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
  },
  logo: {
    padding: '20px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
  },
  logoText: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 'bold',
    color: 'white',
  },
  nav: {
    flex: 1,
    padding: '20px 0',
  },
  navLink: {
    textDecoration: 'none',
    color: 'white',
    display: 'block',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '15px 20px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    gap: '15px',
    fontSize: '16px',
  },
  navIcon: {
    fontSize: '20px',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    backgroundColor: 'white',
    padding: '20px 30px',
    borderBottom: '1px solid #ddd',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    margin: '0 0 5px 0',
    fontSize: '24px',
    fontWeight: '600',
    color: '#333',
  },
  role: {
    margin: 0,
    fontSize: '14px',
    color: '#666',
  },
  logoutButton: {
    padding: '10px 20px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'background-color 0.2s',
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '20px',
  },
};

export default DriverDashboard;
