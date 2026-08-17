import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import PasswordModal from './PasswordModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  if (!user) return null;

  return (
    <header className="navbar">
      <div className="nav-brand">
        Store Rating Platform
      </div>

      <div className="nav-user">
        <div style={{ textAlign: 'right' }}>
          <div className="user-name">{user.name}</div>
          <span className={`role-badge ${user.role}`}>
            {user.role === 'ADMIN' ? 'System Admin' : user.role === 'STORE_OWNER' ? 'Store Owner' : 'Normal User'}
          </span>
        </div>

        <button 
          className="btn btn-outline btn-sm" 
          onClick={() => setIsPasswordModalOpen(true)}
        >
          Change Password
        </button>

        <button 
          className="btn btn-danger btn-sm" 
          onClick={logout}
        >
          Logout
        </button>
      </div>

      <PasswordModal 
        isOpen={isPasswordModalOpen} 
        onClose={() => setIsPasswordModalOpen(false)} 
      />
    </header>
  );
}
