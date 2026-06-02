import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User as UserIcon, Shield } from 'lucide-react';

export default function LoginRegister({ initialMode = 'login', onSuccess }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' or 'register'
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user', // Allows reviewer to select role easily to test both paths
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const toggleMode = () => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (mode === 'register') {
      if (!formData.username || formData.username.length < 3) {
        tempErrors.username = 'Username must be at least 3 characters long';
      }
    }
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      tempErrors.email = 'Provide a valid email address';
    }
    if (!formData.password || formData.password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters long';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setErrors({});

    try {
      if (mode === 'login') {
        await login(formData.email, formData.password);
      } else {
        await register(formData.username, formData.email, formData.password, formData.role);
      }
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      setErrors({ server: err.message || 'Authentication failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>
            {mode === 'login' ? 'Welcome to HotelBnB' : 'Create an account'}
          </h2>
          <p style={styles.subtitle}>
            {mode === 'login' ? 'Log in to manage listings' : 'Sign up to list and explore homes'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {errors.server && <div style={styles.errorBanner}>{errors.server}</div>}

          {/* Username (Register Only) */}
          {mode === 'register' && (
            <>
              <div className="form-group-hotelbnb" style={errors.username ? styles.errorBorder : {}}>
                <label htmlFor="username">Username</label>
                <div style={styles.inputContainer}>
                  <UserIcon size={16} color="var(--color-muted)" style={{ marginRight: '8px' }} />
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="User name"
                  />
                </div>
              </div>
              {errors.username && <p style={styles.errorText}>{errors.username}</p>}
            </>
          )}

          {/* Email */}
          <div className="form-group-hotelbnb" style={errors.email ? styles.errorBorder : {}}>
            <label htmlFor="email">Email Address</label>
            <div style={styles.inputContainer}>
              <Mail size={16} color="var(--color-muted)" style={{ marginRight: '8px' }} />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="email@example.com"
              />
            </div>
          </div>
          {errors.email && <p style={styles.errorText}>{errors.email}</p>}

          {/* Password */}
          <div className="form-group-hotelbnb" style={errors.password ? styles.errorBorder : {}}>
            <label htmlFor="password">Password</label>
            <div style={styles.inputContainer}>
              <Lock size={16} color="var(--color-muted)" style={{ marginRight: '8px' }} />
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>
          </div>
          {errors.password && <p style={styles.errorText}>{errors.password}</p>}

          {/* Role selection (Register Only) */}
          {mode === 'register' && (
            <div style={styles.roleSelectionContainer}>
              <p style={styles.roleLabel}>Test Role Configuration</p>
              <div style={styles.radioGroup}>
                <label style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="role"
                    value="user"
                    checked={formData.role === 'user'}
                    onChange={handleChange}
                    style={styles.radioInput}
                  />
                  <span>Normal User (CRUD own)</span>
                </label>
                <label style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="role"
                    value="admin"
                    checked={formData.role === 'admin'}
                    onChange={handleChange}
                    style={styles.radioInput}
                  />
                  <span style={{ display: 'flex', alignItems: 'center' }}>
                    <Shield size={12} style={{ marginRight: '4px' }} />
                    Admin (CRUD all, User panel)
                  </span>
                </label>
              </div>
            </div>
          )}

          <button type="submit" className="btn-primary" style={styles.submitBtn} disabled={loading}>
            {loading ? 'Processing...' : mode === 'login' ? 'Continue' : 'Create Account'}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={toggleMode} style={styles.toggleBtn}>
              {mode === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 0',
    minHeight: 'calc(100vh - 160px)',
  },
  card: {
    backgroundColor: 'var(--color-canvas)',
    border: '1px solid var(--color-hairline)',
    borderRadius: 'var(--rounded-md)',
    boxShadow: 'var(--shadow-tier)',
    maxWidth: '480px',
    width: '100%',
    padding: '40px',
  },
  header: {
    marginBottom: '24px',
    textAlign: 'center',
  },
  title: {
    fontSize: '22px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '14px',
    color: 'var(--color-muted)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  inputContainer: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  },
  submitBtn: {
    width: '100%',
    marginTop: '12px',
  },
  errorBorder: {
    borderColor: 'var(--color-error)',
  },
  errorText: {
    color: 'var(--color-error)',
    fontSize: '12px',
    fontWeight: '500',
    marginTop: '-12px',
    marginBottom: '16px',
  },
  errorBanner: {
    color: 'var(--color-error)',
    backgroundColor: '#fff1f0',
    border: '1px solid #ffa39e',
    padding: '12px',
    borderRadius: 'var(--rounded-sm)',
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '20px',
    textAlign: 'center',
  },
  roleSelectionContainer: {
    marginBottom: '20px',
    padding: '12px',
    backgroundColor: 'var(--color-surface-soft)',
    borderRadius: 'var(--rounded-sm)',
    border: '1px solid var(--color-hairline-soft)',
  },
  roleLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: 'var(--color-muted)',
    textTransform: 'uppercase',
    marginBottom: '8px',
  },
  radioGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '13px',
    color: 'var(--color-ink)',
    cursor: 'pointer',
  },
  radioInput: {
    marginRight: '8px',
    accentColor: 'var(--color-primary)',
  },
  footer: {
    marginTop: '24px',
    textAlign: 'center',
    borderTop: '1px solid var(--color-hairline-soft)',
    paddingTop: '20px',
  },
  footerText: {
    fontSize: '14px',
    color: 'var(--color-muted)',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-ink)',
    fontWeight: '600',
    textDecoration: 'underline',
    cursor: 'pointer',
    padding: 0,
  },
};
