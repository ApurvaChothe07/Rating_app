import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function UserDashboard() {
  const { authFetch } = useAuth();

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Sorting state
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');

  // Rating Modal state
  const [selectedStore, setSelectedStore] = useState(null);
  const [activeRating, setActiveRating] = useState(5);
  const [ratingError, setRatingError] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  const fetchStores = async () => {
    try {
      const res = await authFetch('/api/stores');
      if (res.ok) {
        const data = await res.json();
        setStores(data.stores);
      }
    } catch (err) {
      console.error('Error fetching stores for user:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const openRatingModal = (store) => {
    setSelectedStore(store);
    setActiveRating(store.user_submitted_rating || 5);
    setRatingError('');
  };

  const handleRatingSubmit = async () => {
    if (!selectedStore) return;
    setRatingError('');
    setSubmittingRating(true);

    try {
      const res = await authFetch(`/api/stores/${selectedStore.id}/rate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rating: activeRating })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit rating.');

      setSelectedStore(null);
      fetchStores();
    } catch (err) {
      setRatingError(err.message);
    } finally {
      setSubmittingRating(false);
    }
  };

  const filteredStores = stores.filter(s => {
    const term = searchTerm.toLowerCase();
    return s.name.toLowerCase().includes(term) || s.address.toLowerCase().includes(term);
  }).sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (valA === null || valA === undefined) valA = -1;
    if (valB === null || valB === undefined) valB = -1;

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
          <h1 className="dashboard-title">Store Directory</h1>
          <p className="dashboard-subtitle">Search registered stores and submit your ratings</p>
        </div>
      </div>

      {/* Toolbar & Search */}
      <div className="toolbar">
        <div className="search-filters">
          <input
            type="text"
            className="form-input search-input"
            placeholder="Search stores by Name or Address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Stores Directory Table */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>Store Name{getSortLabel('name')}</th>
              <th onClick={() => handleSort('address')}>Address{getSortLabel('address')}</th>
              <th onClick={() => handleSort('overall_rating')}>Overall Rating{getSortLabel('overall_rating')}</th>
              <th onClick={() => handleSort('user_submitted_rating')}>My Rating{getSortLabel('user_submitted_rating')}</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                  Loading stores...
                </td>
              </tr>
            ) : filteredStores.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                  No stores found matching "{searchTerm}".
                </td>
              </tr>
            ) : (
              filteredStores.map(store => (
                <tr key={store.id}>
                  <td style={{ fontWeight: 'bold' }}>{store.name}</td>
                  <td>{store.address}</td>
                  <td>
                    <span className="rating-badge">
                      {store.overall_rating} / 5 ({store.rating_count} reviews)
                    </span>
                  </td>
                  <td>
                    {store.user_submitted_rating ? (
                      <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                        {store.user_submitted_rating} / 5
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        Not Rated
                      </span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className={`btn btn-sm ${store.user_submitted_rating ? 'btn-outline' : 'btn-primary'}`}
                      onClick={() => openRatingModal(store)}
                    >
                      {store.user_submitted_rating ? 'Modify Rating' : 'Submit Rating'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* RATING MODAL */}
      {selectedStore && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ textAlign: 'center' }}>
            <div className="modal-header">
              <h3 className="modal-title">Rate {selectedStore.name}</h3>
              <button className="close-btn" onClick={() => setSelectedStore(null)}>&times;</button>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
              Select a rating between 1 and 5:
            </p>

            {ratingError && <div className="error-alert">{ratingError}</div>}

            <div className="rating-select-buttons">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`rating-num-btn ${activeRating === num ? 'active' : ''}`}
                  onClick={() => setActiveRating(num)}
                >
                  {num}
                </button>
              ))}
            </div>

            <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1rem' }}>
              Selected Rating: {activeRating} / 5
            </div>

            <div className="modal-footer" style={{ justifyContent: 'center' }}>
              <button className="btn btn-outline" onClick={() => setSelectedStore(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleRatingSubmit} disabled={submittingRating}>
                {submittingRating ? 'Saving...' : 'Save Rating'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
