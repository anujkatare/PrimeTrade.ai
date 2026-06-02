import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import { Shield, Trash2, UserCheck, RefreshCw, Users, Database } from 'lucide-react';

export default function AdminDashboard() {
  const { apiRequest, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Deletion Modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [targetUser, setTargetUser] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest('/admin/users');
      if (data.success) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch user directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleToggle = async (target) => {
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    try {
      const data = await apiRequest(`/admin/users/${target.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === target.id ? { ...u, role: nextRole } : u))
        );
      }
    } catch (err) {
      alert(err.message || 'Failed to update user role.');
    }
  };

  const handleDeleteUser = async () => {
    if (!targetUser) return;
    try {
      const data = await apiRequest(`/admin/users/${targetUser.id}`, {
        method: 'DELETE',
      });
      if (data.success) {
        setUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
      }
    } catch (err) {
      alert(err.message || 'Failed to delete user.');
    } finally {
      setIsDeleteModalOpen(false);
      setTargetUser(null);
    }
  };

  const triggerDeleteConfirm = (target) => {
    if (target.id === user.id) {
      alert('You cannot delete your own admin account.');
      return;
    }
    setTargetUser(target);
    setIsDeleteModalOpen(true);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>System Control Console</h2>
          <p style={styles.subtitle}>Manage registrations, promote user roles, and purge user data.</p>
        </div>
        <button style={styles.refreshBtn} onClick={fetchUsers}>
          <RefreshCw size={14} style={{ marginRight: '6px' }} />
          Reload Database
        </button>
      </div>

      {/* Stats row */}
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <Users size={20} color="var(--color-primary)" style={{ marginBottom: '8px' }} />
          <h4 style={styles.statTitle}>Total Registered Users</h4>
          <p style={styles.statNumber}>{users.length}</p>
        </div>
        <div style={styles.statCard}>
          <Shield size={20} color="var(--color-ink)" style={{ marginBottom: '8px' }} />
          <h4 style={styles.statTitle}>Administrators</h4>
          <p style={styles.statNumber}>{users.filter((u) => u.role === 'admin').length}</p>
        </div>
        <div style={styles.statCard}>
          <Database size={20} color="var(--color-muted)" style={{ marginBottom: '8px' }} />
          <h4 style={styles.statTitle}>Secure Engine</h4>
          <p style={styles.statNumber}>SQLite / JWT</p>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div style={styles.loaderContainer}>
          <div style={styles.spinner} />
          <p style={styles.loaderText}>Syncing user directory...</p>
        </div>
      ) : error ? (
        <div style={styles.errorState}>
          <p style={styles.errorText}>{error}</p>
        </div>
      ) : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Username</th>
                <th style={styles.th}>Email Address</th>
                <th style={styles.th}>System Role</th>
                <th style={styles.th}>Registered At</th>
                <th style={styles.th}>Control Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((target) => {
                const isSelf = target.id === user.id;
                return (
                  <tr key={target.id} style={styles.tr}>
                    <td style={styles.td}>
                      <span style={styles.usernameText}>
                        {target.username} {isSelf && <span style={styles.selfLabel}>(You)</span>}
                      </span>
                    </td>
                    <td style={styles.td}>{target.email}</td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.roleBadge,
                          backgroundColor:
                            target.role === 'admin' ? '#ffd1da' : 'var(--color-surface-soft)',
                          color:
                            target.role === 'admin' ? 'var(--color-primary)' : 'var(--color-ink)',
                        }}
                      >
                        {target.role.toUpperCase()}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {new Date(target.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actionGroup}>
                        <button
                          style={{
                            ...styles.actionBtn,
                            color: target.role === 'admin' ? 'var(--color-muted)' : 'var(--color-ink)',
                          }}
                          onClick={() => handleRoleToggle(target)}
                          disabled={isSelf}
                          title={target.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                        >
                          <UserCheck size={16} />
                          <span style={styles.btnLabel}>
                            {target.role === 'admin' ? 'Demote' : 'Promote'}
                          </span>
                        </button>
                        <button
                          style={{ ...styles.actionBtn, color: 'var(--color-error)' }}
                          onClick={() => triggerDeleteConfirm(target)}
                          disabled={isSelf}
                          title="Purge user and all listings"
                        >
                          <Trash2 size={16} />
                          <span style={styles.btnLabel}>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete User Confirm Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setTargetUser(null);
        }}
        onConfirm={handleDeleteUser}
        title="Purge User Account?"
        message={
          targetUser
            ? `Are you sure you want to permanently delete user '${targetUser.username}' and ALL of their listings? This action is immediate and cannot be recovered from.`
            : ''
        }
      />
    </div>
  );
}

const styles = {
  container: {
    paddingBottom: 'var(--spacing-section)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--spacing-xl)',
    flexWrap: 'wrap',
    gap: '16px',
  },
  title: {
    fontSize: '22px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    letterSpacing: '-0.3px',
  },
  subtitle: {
    fontSize: '14px',
    color: 'var(--color-muted)',
    marginTop: '2px',
  },
  refreshBtn: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'var(--color-canvas)',
    border: '1px solid var(--color-hairline)',
    borderRadius: 'var(--rounded-full)',
    padding: '8px 16px',
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    cursor: 'pointer',
    outline: 'none',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
    marginBottom: 'var(--spacing-xl)',
  },
  statCard: {
    backgroundColor: 'var(--color-canvas)',
    border: '1px solid var(--color-hairline-soft)',
    borderRadius: 'var(--rounded-md)',
    padding: '20px',
  },
  statTitle: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--color-muted)',
    marginBottom: '4px',
  },
  statNumber: {
    fontSize: '22px',
    fontWeight: '700',
    color: 'var(--color-ink)',
  },
  loaderContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 0',
  },
  spinner: {
    width: '32px',
    height: '32px',
    border: '3px solid var(--color-hairline)',
    borderTopColor: 'var(--color-primary)',
    borderRadius: 'var(--rounded-full)',
    animation: 'spin 0.8s linear infinite',
    marginBottom: '12px',
  },
  loaderText: {
    fontSize: '14px',
    color: 'var(--color-muted)',
  },
  errorState: {
    padding: '20px',
    backgroundColor: '#fff1f0',
    border: '1px solid #ffa39e',
    borderRadius: 'var(--rounded-sm)',
    color: 'var(--color-error)',
    textAlign: 'center',
  },
  tableCard: {
    backgroundColor: 'var(--color-canvas)',
    border: '1px solid var(--color-hairline-soft)',
    borderRadius: 'var(--rounded-md)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-tier)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  tableHeaderRow: {
    borderBottom: '1px solid var(--color-hairline)',
    backgroundColor: 'var(--color-surface-soft)',
  },
  th: {
    padding: '16px 20px',
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    color: 'var(--color-muted)',
    letterSpacing: '0.5px',
  },
  tr: {
    borderBottom: '1px solid var(--color-hairline-soft)',
    ':hover': {
      backgroundColor: 'var(--color-surface-soft)',
    },
  },
  td: {
    padding: '16px 20px',
    fontSize: '14px',
    color: 'var(--color-ink)',
  },
  usernameText: {
    fontWeight: '600',
  },
  selfLabel: {
    color: 'var(--color-primary)',
    fontWeight: '500',
    fontSize: '12px',
    marginLeft: '4px',
  },
  roleBadge: {
    fontSize: '10px',
    fontWeight: '700',
    padding: '3px 8px',
    borderRadius: '4px',
  },
  actionGroup: {
    display: 'flex',
    gap: '16px',
  },
  actionBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
    padding: 0,
    outline: 'none',
    transition: 'opacity 0.15s ease',
    ':disabled': {
      opacity: 0.3,
      cursor: 'not-allowed',
    },
  },
  btnLabel: {
    marginLeft: '6px',
  },
};
