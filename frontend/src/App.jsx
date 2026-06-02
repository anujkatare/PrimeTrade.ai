import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import LoginRegister from './pages/LoginRegister';
import AdminDashboard from './pages/AdminDashboard';
import { ShieldAlert, Info, Shield, HelpCircle } from 'lucide-react';

function AppContent() {
  const { user, isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('homes'); // 'homes', 'mylistinigs', 'admin', 'login', 'register'
  const [onCreateListingTrigger, setOnCreateListingTrigger] = useState(false);
  const [alertMessage, setAlertMessage] = useState(null);

  const handleCreateListingClick = () => {
    if (!isAuthenticated) {
      setAlertMessage('Please sign up or log in to list your home on HotelBnB.');
      setActiveTab('login');
      return;
    }
    setOnCreateListingTrigger(true);
  };

  const handleAuthSuccess = () => {
    setActiveTab('homes');
    setAlertMessage(null);
  };

  if (loading) {
    return (
      <div style={styles.loadingScreen}>
        <div style={styles.spinner} />
        <h3 style={styles.loadingText}>Loading HotelBnB Experience...</h3>
      </div>
    );
  }

  // View Selector Routing Logic
  const renderActiveView = () => {
    switch (activeTab) {
      case 'login':
        return <LoginRegister initialMode="login" onSuccess={handleAuthSuccess} />;
      case 'register':
        return <LoginRegister initialMode="register" onSuccess={handleAuthSuccess} />;
      case 'admin':
        if (!isAuthenticated || user.role !== 'admin') {
          setActiveTab('homes');
          return null;
        }
        return <AdminDashboard />;
      case 'mylistinigs':
        if (!isAuthenticated) {
          setActiveTab('login');
          return null;
        }
        return (
          <Dashboard
            viewMode="mylistinigs"
            onCreateListingTrigger={onCreateListingTrigger}
            setOnCreateListingTrigger={setOnCreateListingTrigger}
          />
        );
      case 'homes':
      default:
        return (
          <Dashboard
            viewMode="all"
            onCreateListingTrigger={onCreateListingTrigger}
            setOnCreateListingTrigger={setOnCreateListingTrigger}
          />
        );
    }
  };

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onCreateListingClick={handleCreateListingClick}
      />

      {/* Main View Container */}
      <main className="main-content">
        {/* Banner Alert Banner */}
        {alertMessage && (
          <div style={styles.alertBanner}>
            <Info size={16} color="var(--color-primary)" style={{ marginRight: '8px' }} />
            <span>{alertMessage}</span>
            <button style={styles.closeAlertBtn} onClick={() => setAlertMessage(null)}>×</button>
          </div>
        )}

        {renderActiveView()}
      </main>

      {/* HotelBnB Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContainer}>
          <div style={styles.footerColumns}>
            <div style={styles.footerColumn}>
              <h4 style={styles.columnHeader}>Support</h4>
              <a href="#" style={styles.footerLink}>Help Center</a>
              <a href="#" style={styles.footerLink}>AirCover</a>
              <a href="#" style={styles.footerLink}>Anti-discrimination</a>
              <a href="#" style={styles.footerLink}>Disability support</a>
              <a href="#" style={styles.footerLink}>Cancellation options</a>
            </div>
            <div style={styles.footerColumn}>
              <h4 style={styles.columnHeader}>Hosting</h4>
              <a href="#" style={styles.footerLink}>HotelBnB your home</a>
              <a href="#" style={styles.footerLink}>AirCover for Hosts</a>
              <a href="#" style={styles.footerLink}>Hosting resources</a>
              <a href="#" style={styles.footerLink}>Community forum</a>
              <a href="#" style={styles.footerLink}>Hosting responsibly</a>
            </div>
            <div style={styles.footerColumn}>
              <h4 style={styles.columnHeader}>HotelBnB</h4>
              <a href="#" style={styles.footerLink}>Newsroom</a>
              <a href="#" style={styles.footerLink}>New features</a>
              <a href="#" style={styles.footerLink}>Careers</a>
              <a href="#" style={styles.footerLink}>Investors</a>
              <a href="#" style={styles.footerLink}>Gift cards</a>
            </div>
          </div>

          <div style={styles.legalBand}>
            <div style={styles.legalLeft}>
              <span>© 2026 HotelBnB, Inc.</span>
              <span style={styles.dotSeparator}>·</span>
              <a href="#" style={styles.legalLink}>Privacy</a>
              <span style={styles.dotSeparator}>·</span>
              <a href="#" style={styles.legalLink}>Terms</a>
              <span style={styles.dotSeparator}>·</span>
              <a href="#" style={styles.legalLink}>Sitemap</a>
            </div>
            <div style={styles.legalRight}>
              <span style={styles.legalLink}>English (US)</span>
              <span style={styles.legalLink} style={{ marginLeft: '24px' }}>$ USD</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const styles = {
  loadingScreen: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--color-canvas)',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid var(--color-hairline)',
    borderTopColor: 'var(--color-primary)',
    borderRadius: 'var(--rounded-full)',
    animation: 'spin 0.8s linear infinite',
    marginBottom: '20px',
  },
  loadingText: {
    fontSize: '18px',
    fontWeight: '600',
    color: 'var(--color-ink)',
  },
  alertBanner: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#fff1f0',
    border: '1px solid #ffa39e',
    borderRadius: 'var(--rounded-sm)',
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: '500',
    color: 'var(--color-error)',
    marginBottom: '24px',
    position: 'relative',
  },
  closeAlertBtn: {
    position: 'absolute',
    right: '16px',
    background: 'none',
    border: 'none',
    fontSize: '18px',
    fontWeight: '700',
    color: 'var(--color-error)',
    cursor: 'pointer',
    outline: 'none',
  },
  footer: {
    backgroundColor: 'var(--color-surface-soft)',
    borderTop: '1px solid var(--color-hairline)',
    padding: '48px 0 24px 0',
    marginTop: 'var(--spacing-section)',
  },
  footerContainer: {
    maxWidth: '1280px',
    width: '100%',
    margin: '0 auto',
    padding: '0 var(--spacing-lg)',
  },
  footerColumns: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '32px',
    paddingBottom: '32px',
    borderBottom: '1px solid var(--color-hairline-soft)',
  },
  footerColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  columnHeader: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    marginBottom: '4px',
  },
  footerLink: {
    fontSize: '14px',
    color: 'var(--color-muted)',
    textDecoration: 'none',
    transition: 'color 0.15s ease',
    ':hover': {
      color: 'var(--color-ink)',
      textDecoration: 'underline',
    },
  },
  legalBand: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '24px',
    flexWrap: 'wrap',
    gap: '16px',
    fontSize: '13px',
    color: 'var(--color-muted)',
  },
  legalLeft: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  legalLink: {
    color: 'var(--color-muted)',
    textDecoration: 'none',
    fontWeight: '500',
    ':hover': {
      textDecoration: 'underline',
    },
  },
  dotSeparator: {
    margin: '0 8px',
  },
  legalRight: {
    display: 'flex',
    alignItems: 'center',
  },
};
