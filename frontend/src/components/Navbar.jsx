import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Globe, Menu, User as UserIcon, LogOut, Home, Shield, PlusCircle } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onCreateListingClick }) {
  const { user, logout, isAuthenticated } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav style={styles.nav}>
      <div style={styles.navContainer}>
        {/* Logo */}
        <div style={styles.logoContainer} onClick={() => setActiveTab('homes')}>
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="var(--color-primary)"
            style={{ marginRight: '8px' }}
          >
            <path d="M16 1c-2.008 0-3.468.896-4.57 2.457-1.12 1.585-2.062 4.195-2.864 7.42-.44 1.764-.789 3.585-1.045 5.375C5.163 16.48 3.5 17.75 3.5 20c0 3.327 2.915 6 6.5 6h12c3.585 0 6.5-2.673 6.5-6 0-2.25-1.663-3.52-4.02-3.748-.257-1.79-.606-3.611-1.046-5.375-.802-3.225-1.744-5.835-2.864-7.42C19.468 1.896 18.008 1 16 1zm0 2c1.233 0 2.215.65 3.03 1.805.908 1.285 1.762 3.655 2.512 6.67.432 1.734.773 3.522 1.023 5.281l.035.244h-13.2l.036-.244c.25-1.759.59-3.547 1.022-5.28C10.223 8.46 11.077 6.09 11.986 4.805c.82-1.155 1.782-1.805 3.014-1.805zM9.965 17h12.07c-.367 2.127-1.127 3.86-2.219 4.88C18.666 22.95 17.376 23.5 16 23.5c-1.376 0-2.666-.55-3.816-1.62-1.092-1.02-1.852-2.753-2.219-4.88zm-.465 2c-.694 0-1.25.448-1.25 1 0 .552.556 1 1.25 1s1.25-.448 1.25-1c0-.552-.556-1-1.25-1zm13 0c-.694 0-1.25.448-1.25 1 0 .552.556 1 1.25 1s1.25-.448 1.25-1c0-.552-.556-1-1.25-1z" />
          </svg>
          <span style={styles.logoText}>HotelBnB</span>
        </div>

        {/* Center Tabs */}
        {isAuthenticated && (
          <div style={styles.tabsContainer}>
            <div
              style={{
                ...styles.tab,
                ...(activeTab === 'homes' || activeTab === 'mylistinigs' ? styles.tabActive : {}),
              }}
              onClick={() => setActiveTab('homes')}
            >
              <Home size={18} style={{ marginRight: '6px' }} />
              Homes
            </div>

            {user.role === 'admin' && (
              <div
                style={{
                  ...styles.tab,
                  ...(activeTab === 'admin' ? styles.tabActive : {}),
                }}
                onClick={() => setActiveTab('admin')}
              >
                <Shield size={18} style={{ marginRight: '6px' }} />
                Admin Panel
                <span style={styles.adminBadge}>NEW</span>
              </div>
            )}
          </div>
        )}

        {/* User Utilities */}
        <div style={styles.utilitiesContainer}>
          {isAuthenticated && (
            <button style={styles.shareHomeBtn} onClick={onCreateListingClick}>
              <PlusCircle size={16} style={{ marginRight: '6px' }} />
              Share your home
            </button>
          )}

          <div style={styles.globeContainer}>
            <Globe size={18} />
          </div>

          {/* User Menu Dropdown */}
          <div style={styles.dropdownWrapper} ref={dropdownRef}>
            <button style={styles.menuBtn} onClick={() => setDropdownOpen(!dropdownOpen)}>
              <Menu size={16} style={{ marginRight: '12px' }} />
              <div style={styles.avatarContainer}>
                {isAuthenticated ? (
                  <span style={styles.avatarInitial}>
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <UserIcon size={16} color="var(--color-muted)" />
                )}
              </div>
            </button>

            {dropdownOpen && (
              <div style={styles.dropdownMenu}>
                {isAuthenticated ? (
                  <>
                    <div style={styles.dropdownUserInfo}>
                      <p style={styles.usernameText}>{user.username}</p>
                      <p style={styles.emailText}>{user.email}</p>
                      <span
                        style={{
                          ...styles.roleBadge,
                          backgroundColor:
                            user.role === 'admin' ? '#ffd1da' : 'var(--color-surface-soft)',
                          color: user.role === 'admin' ? 'var(--color-primary)' : 'var(--color-ink)',
                        }}
                      >
                        {user.role.toUpperCase()}
                      </span>
                    </div>
                    <div style={styles.divider} />
                    <button
                      style={{
                        ...styles.dropdownItem,
                        fontWeight: activeTab === 'mylistinigs' ? '600' : '400',
                      }}
                      onClick={() => {
                        setActiveTab('mylistinigs');
                        setDropdownOpen(false);
                      }}
                    >
                      My Listings
                    </button>
                    <button
                      style={styles.dropdownItem}
                      onClick={() => {
                        setActiveTab('homes');
                        setDropdownOpen(false);
                      }}
                    >
                      Browse Homes
                    </button>
                    <div style={styles.divider} />
                    <button
                      style={{ ...styles.dropdownItem, color: 'var(--color-error)' }}
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                      }}
                    >
                      <LogOut size={16} style={{ marginRight: '8px' }} />
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      style={{ ...styles.dropdownItem, fontWeight: '600' }}
                      onClick={() => {
                        setActiveTab('login');
                        setDropdownOpen(false);
                      }}
                    >
                      Log in
                    </button>
                    <button
                      style={styles.dropdownItem}
                      onClick={() => {
                        setActiveTab('register');
                        setDropdownOpen(false);
                      }}
                    >
                      Sign up
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: '80px',
    backgroundColor: 'var(--color-canvas)',
    borderBottom: '1px solid var(--color-hairline)',
    display: 'flex',
    alignItems: 'center',
    zIndex: 900,
  },
  navContainer: {
    maxWidth: '1280px',
    width: '100%',
    margin: '0 auto',
    padding: '0 var(--spacing-lg)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
  },
  logoText: {
    color: 'var(--color-primary)',
    fontSize: '22px',
    fontWeight: '800',
    letterSpacing: '-1.5px',
    fontFamily: 'Inter, sans-serif',
  },
  tabsContainer: {
    display: 'flex',
    gap: '24px',
    alignItems: 'center',
  },
  tab: {
    color: 'var(--color-muted)',
    fontSize: '16px',
    fontWeight: '600',
    padding: '8px 12px 10px 12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    transition: 'color 0.15s ease',
    borderBottom: '2px solid transparent',
  },
  tabActive: {
    color: 'var(--color-ink)',
    borderBottom: '2px solid var(--color-ink)',
  },
  adminBadge: {
    fontSize: '8px',
    fontWeight: '700',
    letterSpacing: '0.32px',
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-canvas)',
    padding: '2px 4px',
    borderRadius: 'var(--rounded-full)',
    marginLeft: '6px',
    transform: 'translateY(-1px)',
  },
  utilitiesContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  shareHomeBtn: {
    background: 'none',
    border: 'none',
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    borderRadius: '24px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    transition: 'background-color 0.15s ease',
  },
  globeContainer: {
    padding: '12px',
    borderRadius: 'var(--rounded-full)',
    cursor: 'pointer',
    color: 'var(--color-ink)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownWrapper: {
    position: 'relative',
  },
  menuBtn: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'var(--color-canvas)',
    border: '1px solid var(--color-hairline)',
    borderRadius: '24px',
    padding: '5px 5px 5px 12px',
    cursor: 'pointer',
    transition: 'box-shadow 0.15s ease',
    outline: 'none',
    ':hover': {
      boxShadow: 'rgba(0, 0, 0, 0.08) 0px 1px 2px, rgba(0, 0, 0, 0.05) 0px 2px 8px',
    },
  },
  avatarContainer: {
    width: '30px',
    height: '30px',
    borderRadius: 'var(--rounded-full)',
    backgroundColor: 'var(--color-ink)',
    color: 'var(--color-canvas)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarInitial: {
    fontSize: '14px',
    fontWeight: '700',
  },
  dropdownMenu: {
    position: 'absolute',
    top: '50px',
    right: 0,
    backgroundColor: 'var(--color-canvas)',
    borderRadius: 'var(--rounded-md)',
    boxShadow: 'var(--shadow-tier)',
    width: '240px',
    padding: '8px 0',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 999,
  },
  dropdownUserInfo: {
    padding: '8px 16px 12px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  usernameText: {
    fontSize: '15px',
    fontWeight: '600',
    color: 'var(--color-ink)',
  },
  emailText: {
    fontSize: '12px',
    color: 'var(--color-muted)',
    wordBreak: 'break-all',
  },
  roleBadge: {
    alignSelf: 'flex-start',
    fontSize: '9px',
    fontWeight: '700',
    padding: '2px 6px',
    borderRadius: '4px',
    marginTop: '6px',
  },
  divider: {
    height: '1px',
    backgroundColor: 'var(--color-hairline-soft)',
    margin: '4px 0',
  },
  dropdownItem: {
    background: 'none',
    border: 'none',
    textAlign: 'left',
    padding: '10px 16px',
    fontSize: '14px',
    color: 'var(--color-ink)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    transition: 'background-color 0.1s ease',
    ':hover': {
      backgroundColor: 'var(--color-surface-soft)',
    },
  },
};
