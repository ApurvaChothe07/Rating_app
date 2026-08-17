import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { authFetch } = useAuth();
  
  // Dashboard Stats
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });

  // Tab State: 'STORES' or 'USERS'
  const [activeTab, setActiveTab] = useState('STORES');

  // Data Arrays
  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Sorting State
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');

  // Modal States
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isAddStoreModalOpen, setIsAddStoreModalOpen] = useState(false);

  // Form States
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'NORMAL_USER' });
  const [userFormError, setUserFormError] = useState('');
  const [userFormLoading, setUserFormLoading] = useState(false);

  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [storeFormError, setStoreFormError] = useState('');
  const [storeFormLoading, setStoreFormLoading] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await authFetch('/api/admin/dashboard-stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    }
  };

  const fetchStores = async () => {
    try {
      const res = await authFetch('/api/admin/stores');
      if (res.ok) {
        const data = await res.json();
        setStores(data.stores);
      }
    } catch (err) {
      console.error('Error fetching admin stores:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await authFetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      }
    } catch (err) {
      console.error('Error fetching admin users:', err);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchStores();
    fetchUsers();
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setUserFormError('');
    setUserFormLoading(true);

    try {
      const res = await authFetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newUser)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add user.');

      setIsAddUserModalOpen(false);
      setNewUser({ name: '', email: '', password: '', address: '', role: 'NORMAL_USER' });
      fetchUsers();
      fetchStats();
    } catch (err) {
      setUserFormError(err.message);
    } finally {
      setUserFormLoading(false);
    }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    setStoreFormError('');
    setStoreFormLoading(true);

    try {
      const res = await authFetch('/api/admin/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newStore)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add store.');

      setIsAddStoreModalOpen(false);
      setNewStore({ name: '', email: '', address: '', owner_id: '' });
      fetchStores();
      fetchStats();
    } catch (err) {
      setStoreFormError(err.message);
    } finally {
      setStoreFormLoading(false);
    }
  };

  const filteredStores = stores.filter(s => {
    const term = searchTerm.toLowerCase();
    return (
      s.name.toLowerCase().includes(term) ||
      s.email.toLowerCase().includes(term) ||
      s.address.toLowerCase().includes(term)
    );
  }).sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';

    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredUsers = users.filter(u => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = (
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.address.toLowerCase().includes(term)
    );
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  }).sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';

    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const getSortLabel = (field) => {
    if (sortField !== field) return '';
    return sortDirection === 'asc' ? ' (Asc)' : ' (Desc)';
  };

  return (
    <div className="main-content">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">System Admin Dashboard</h1>
          <p className="dashboard-subtitle">Manage users, stores, and view system statistics</p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-outline" onClick={() => setIsAddStoreModalOpen(true)}>
            + Add Store
          </button>
          <button className="btn btn-primary" onClick={() => setIsAddUserModalOpen(true)}>
            + Add User
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-label">Total Users</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{stats.totalStores}</div>
          <div className="stat-label">Total Stores</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{stats.totalRatings}</div>
          <div className="stat-label">Submitted Ratings</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '2px solid var(--border-color)', marginBottom: '1rem' }}>
        <button
          onClick={() => { setActiveTab('STORES'); setSortField('name'); }}
          style={{
            padding: '0.5rem 1rem',
            fontWeight: 'bold',
            fontSize: '0.9rem',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'STORES' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'STORES' ? 'var(--primary)' : 'var(--text-muted)',
            cursor: 'pointer'
          }}
        >
          Stores ({filteredStores.length})
        </button>

        <button
          onClick={() => { setActiveTab('USERS'); setSortField('name'); }}
          style={{
            padding: '0.5rem 1rem',
            fontWeight: 'bold',
            fontSize: '0.9rem',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'USERS' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'USERS' ? 'var(--primary)' : 'var(--text-muted)',
            cursor: 'pointer'
          }}
        >
          Users ({filteredUsers.length})
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="toolbar">
        <div className="search-filters">
          <input
            type="text"
            className="form-input search-input"
            placeholder="Search by Name, Email, or Address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {activeTab === 'USERS' && (
            <select
              className="form-select"
              style={{ width: '160px' }}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">System Admin</option>
              <option value="NORMAL_USER">Normal User</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          )}
        </div>
      </div>

      {/* Stores Table */}
      {activeTab === 'STORES' && (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')}>Store Name{getSortLabel('name')}</th>
                <th onClick={() => handleSort('email')}>Email{getSortLabel('email')}</th>
                <th onClick={() => handleSort('address')}>Address{getSortLabel('address')}</th>
                <th onClick={() => handleSort('overall_rating')}>Overall Rating{getSortLabel('overall_rating')}</th>
                <th>Store Owner</th>
              </tr>
            </thead>
            <tbody>
              {filteredStores.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                    No stores found.
                  </td>
                </tr>
              ) : (
                filteredStores.map(store => (
                  <tr key={store.id}>
                    <td style={{ fontWeight: 'bold' }}>{store.name}</td>
                    <td>{store.email}</td>
                    <td>{store.address}</td>
                    <td>
                      <span className="rating-badge">
                        {store.overall_rating} / 5 ({store.total_ratings || 0} reviews)
                      </span>
                    </td>
                    <td>{store.owner_name || 'Unassigned'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Users Table */}
      {activeTab === 'USERS' && (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')}>Name{getSortLabel('name')}</th>
                <th onClick={() => handleSort('email')}>Email{getSortLabel('email')}</th>
                <th onClick={() => handleSort('address')}>Address{getSortLabel('address')}</th>
                <th onClick={() => handleSort('role')}>Role{getSortLabel('role')}</th>
                <th>Owner Store Rating</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 'bold' }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.address}</td>
                    <td>
                      <span className={`role-badge ${u.role}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      {u.role === 'STORE_OWNER' ? (
                        u.owner_rating !== null ? (
                          <span style={{ fontWeight: 'bold', color: 'var(--warning)' }}>
                            {u.owner_rating} / 5
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>No Ratings</span>
                        )
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>N/A</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add User Modal */}
      {isAddUserModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Add New User</h3>
              <button className="close-btn" onClick={() => setIsAddUserModalOpen(false)}>&times;</button>
            </div>

            {userFormError && <div className="error-alert">{userFormError}</div>}

            <form onSubmit={handleAddUser}>
              <div className="form-group">
                <label className="form-label">Full Name (20 to 60 characters)</label>
                <input
                  type="text"
                  className="form-input"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="e.g. System Administrator Secondary User"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="user@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password (8-16 chars, 1 Uppercase & 1 Special)</label>
                <input
                  type="password"
                  className="form-input"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="Password123!"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Address (Max 400 chars)</label>
                <textarea
                  className="form-textarea"
                  rows="2"
                  value={newUser.address}
                  onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
                  placeholder="Enter user address..."
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  className="form-select"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="NORMAL_USER">Normal User</option>
                  <option value="ADMIN">System Admin</option>
                  <option value="STORE_OWNER">Store Owner</option>
                </select>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setIsAddUserModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={userFormLoading}>
                  {userFormLoading ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Store Modal */}
      {isAddStoreModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Add New Store</h3>
              <button className="close-btn" onClick={() => setIsAddStoreModalOpen(false)}>&times;</button>
            </div>

            {storeFormError && <div className="error-alert">{storeFormError}</div>}

            <form onSubmit={handleAddStore}>
              <div className="form-group">
                <label className="form-label">Store Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={newStore.name}
                  onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                  placeholder="e.g. Fresh Grocery Supermarket"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Store Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={newStore.email}
                  onChange={(e) => setNewStore({ ...newStore, email: e.target.value })}
                  placeholder="contact@store.com"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Address (Max 400 chars)</label>
                <textarea
                  className="form-textarea"
                  rows="2"
                  value={newStore.address}
                  onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
                  placeholder="Store location..."
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label">Store Owner (Optional)</label>
                <select
                  className="form-select"
                  value={newStore.owner_id}
                  onChange={(e) => setNewStore({ ...newStore, owner_id: e.target.value })}
                >
                  <option value="">-- Unassigned --</option>
                  {users.filter(u => u.role === 'STORE_OWNER').map(owner => (
                    <option key={owner.id} value={owner.id}>
                      {owner.name} ({owner.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setIsAddStoreModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={storeFormLoading}>
                  {storeFormLoading ? 'Adding...' : 'Add Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
