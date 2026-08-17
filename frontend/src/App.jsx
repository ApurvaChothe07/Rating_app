import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import OwnerDashboard from './pages/OwnerDashboard';

function MainRouter() {
  const { user } = useAuth();
  const [authView, setAuthView] = useState('LOGIN'); // 'LOGIN' or 'SIGNUP'

  // If user is not logged in, render Auth pages
  if (!user) {
    if (authView === 'SIGNUP') {
      return <Signup onSwitchToLogin={() => setAuthView('LOGIN')} />;
    }
    return <Login onSwitchToSignup={() => setAuthView('SIGNUP')} />;
  }

  // Render Dashboard according to User Role
  return (
    <>
      <Navbar />
      {user.role === 'ADMIN' && <AdminDashboard />}
      {user.role === 'NORMAL_USER' && <UserDashboard />}
      {user.role === 'STORE_OWNER' && <OwnerDashboard />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div className="app-container">
        <MainRouter />
      </div>
    </AuthProvider>
  );
}
