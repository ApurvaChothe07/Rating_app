import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Signup({ onSwitchToLogin }) {
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Real-time Validation Checks
  const isNameValid = name.trim().length >= 20 && name.trim().length <= 60;
  const isAddressValid = address.trim().length > 0 && address.trim().length <= 400;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isPasswordValid = 
    password.length >= 8 && 
    password.length <= 16 && 
    /[A-Z]/.test(password) && 
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isNameValid) {
      setError('Name must be between 20 and 60 characters long.');
      return;
    }
    if (!isEmailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isAddressValid) {
      setError('Address cannot exceed 400 characters.');
      return;
    }
    if (!isPasswordValid) {
      setError('Password must be 8-16 characters with at least 1 uppercase and 1 special character.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, address })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      login(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <h2 className="auth-title">User Registration</h2>
          <p className="auth-subtitle">Create a normal user account to rate stores</p>
        </div>

        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Name Field */}
          <div className="form-group">
            <label className="form-label">Full Name (20 to 60 characters)</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jonathan Alexander Doe Smith"
              required
            />
            <div className={`validation-badge ${isNameValid ? 'valid' : 'invalid'}`}>
              {isNameValid ? 'Valid name length' : `Length: ${name.trim().length} chars (Must be 20-60)`}
            </div>
          </div>

          {/* Email Field */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              required
            />
            {email.length > 0 && (
              <div className={`validation-badge ${isEmailValid ? 'valid' : 'invalid'}`}>
                {isEmailValid ? 'Valid email format' : 'Invalid email format'}
              </div>
            )}
          </div>

          {/* Address Field */}
          <div className="form-group">
            <label className="form-label">Address (Max 400 characters)</label>
            <textarea
              className="form-textarea"
              rows="2"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your street address..."
              required
            ></textarea>
            {address.length > 0 && (
              <div className={`validation-badge ${isAddressValid ? 'valid' : 'invalid'}`}>
                {isAddressValid ? `Valid address (${address.length}/400)` : 'Exceeds 400 characters'}
              </div>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label className="form-label">Password (8-16 chars, 1 Uppercase, 1 Special)</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="e.g. Password123!"
              required
            />
            {password.length > 0 && (
              <div className={`validation-badge ${isPasswordValid ? 'valid' : 'invalid'}`}>
                {isPasswordValid ? 'Valid password' : 'Must be 8-16 chars with 1 uppercase & 1 special char'}
              </div>
            )}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '0.5rem' }} 
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <button 
            type="button"
            onClick={onSwitchToLogin}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Login here
          </button>
        </div>
      </div>
    </div>
  );
}
