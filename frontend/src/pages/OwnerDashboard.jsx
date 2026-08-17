import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function OwnerDashboard() {
  const { authFetch } = useAuth();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Table sorting
  const [sortField, setSortField] = useState('user_name');
  const [sortDirection, setSortDirection] = useState('asc');

  const fetchOwnerDashboard = async () => {
    try {
      const res = await authFetch('/api/owner/dashboard');
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to fetch dashboard.');
      }
      const data = await res.json();
      setDashboardData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwnerDashboard();
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortLabel = (field) => {
    if (sortField !== field) return '';
    return sortDirection === 'asc' ? ' (Asc)' : ' (Desc)';
  };

  if (loading) {
    return (
      <div className="main-content" style={{ textAlign: 'center', paddingTop: '3rem' }}>
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="main-content">
        <div className="error-alert">{error}</div>
      </div>
    );
  }

  const store = dashboardData?.store;
  const averageRating = dashboardData?.averageRating || 0;
  const totalRatings = dashboardData?.totalRatings || 0;
  const ratingsList = dashboardData?.ratingsList || [];

  const sortedRatings = [...ratingsList].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (valA === null || valA === undefined) valA = '';
    if (valB === null || valB === undefined) valB = '';

    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="main-content">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">
            {store ? store.name : 'Store Owner Dashboard'}
          </h1>
          <p className="dashboard-subtitle">
            {store ? `Address: ${store.address}` : 'Customer ratings and feedback overview'}
          </p>
        </div>
      </div>

      {!store ? (
        <div className="auth-card" style={{ maxWidth: '600px', margin: '2rem auto', textAlign: 'center' }}>
          <h3>No Store Assigned</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            No store has been assigned to your account yet by the System Administrator.
          </p>
        </div>
      ) : (
        <>
          {/* Average Rating Stat Card */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{averageRating} / 5</div>
              <div className="stat-label">Average Store Rating ({totalRatings} Total Reviews)</div>
            </div>
          </div>

          <h2 style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: '1.5rem 0 1rem 0' }}>
            User Ratings
          </h2>

          {/* Raters Table */}
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('user_name')}>Customer Name{getSortLabel('user_name')}</th>
                  <th onClick={() => handleSort('user_email')}>Customer Email{getSortLabel('user_email')}</th>
                  <th onClick={() => handleSort('user_address')}>Customer Address{getSortLabel('user_address')}</th>
                  <th onClick={() => handleSort('rating')}>Submitted Rating{getSortLabel('rating')}</th>
                </tr>
              </thead>
              <tbody>
                {sortedRatings.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                      No ratings submitted for your store yet.
                    </td>
                  </tr>
                ) : (
                  sortedRatings.map((item) => (
                    <tr key={item.rating_id}>
                      <td style={{ fontWeight: 'bold' }}>{item.user_name}</td>
                      <td>{item.user_email}</td>
                      <td>{item.user_address}</td>
                      <td>
                        <span style={{ fontWeight: 'bold', color: 'var(--warning)' }}>
                          {item.rating} / 5
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
