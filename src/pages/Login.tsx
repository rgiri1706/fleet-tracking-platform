import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const Login: React.FC = () => {
  const { drivers, setCurrentUser } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState<'admin' | 'driver'>('admin');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (role === 'driver' && !selectedDriverId) {
      setError('Please select a driver');
      return;
    }

    if (role === 'admin') {
      setCurrentUser({
        id: 'admin-1',
        email: 'admin@fleet.com',
        password: '',
        name: 'Admin User',
        role: 'admin',
      });
      navigate('/admin');
    } else {
      const driver = drivers.find(d => d.id === selectedDriverId);
      if (driver) {
        setCurrentUser({
          id: driver.id,
          email: driver.email,
          password: '',
          name: driver.name,
          role: 'driver',
          driverId: driver.id,
        });
        navigate('/driver');
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.loginBox}>
        <h1 style={styles.title}>Fleet Tracking Platform</h1>
        <p style={styles.subtitle}>Login to your account</p>

        <form onSubmit={handleLogin} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select Role</label>
            <div style={styles.roleButtons}>
              <button
                type="button"
                style={{
                  ...styles.roleButton,
                  ...(role === 'admin' ? styles.roleButtonActive : {}),
                }}
                onClick={() => setRole('admin')}
              >
                Admin
              </button>
              <button
                type="button"
                style={{
                  ...styles.roleButton,
                  ...(role === 'driver' ? styles.roleButtonActive : {}),
                }}
                onClick={() => setRole('driver')}
              >
                Driver
              </button>
            </div>
          </div>

          {role === 'driver' && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Select Driver</label>
              <select
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                style={styles.select}
                required
              >
                <option value="">-- Select Driver --</option>
                {drivers.map(driver => (
                  <option key={driver.id} value={driver.id}>
                    {driver.name} ({driver.licenseNumber})
                  </option>
                ))}
              </select>
            </div>
          )}

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" style={styles.submitButton}>
            Login
          </button>
        </form>

        <div style={styles.info}>
          <p style={styles.infoText}>Demo Credentials:</p>
          <ul style={styles.infoList}>
            <li>Admin: Select Admin role</li>
            <li>Driver: Select Driver role and choose from the list</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px',
  },
  loginBox: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '40px',
    width: '100%',
    maxWidth: '450px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: '8px',
  },
  subtitle: {
    margin: 0,
    fontSize: '16px',
    color: '#666',
    textAlign: 'center',
    marginBottom: '32px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#333',
  },
  roleButtons: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  roleButton: {
    padding: '12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    backgroundColor: 'white',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    color: '#666',
  },
  roleButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
    color: 'white',
  },
  select: {
    padding: '12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '16px',
    backgroundColor: 'white',
    cursor: 'pointer',
    transition: 'border-color 0.2s',
  },
  error: {
    padding: '12px',
    backgroundColor: '#fee',
    border: '1px solid #fcc',
    borderRadius: '8px',
    color: '#c33',
    fontSize: '14px',
  },
  submitButton: {
    padding: '14px',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    marginTop: '8px',
  },
  info: {
    marginTop: '32px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
  },
  infoText: {
    margin: 0,
    marginBottom: '8px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#333',
  },
  infoList: {
    margin: 0,
    paddingLeft: '20px',
    fontSize: '14px',
    color: '#666',
  },
};

export default Login;
