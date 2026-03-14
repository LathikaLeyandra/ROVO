import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './pages/Login';
import Register from './pages/Register';
import CitizenDashboard from './pages/CitizenDashboard';
import ReportViolation from './pages/ReportViolation';
import AdminDashboard from './pages/AdminDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login'); // login, register, dashboard, report

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (token && role) {
      setUser({ role });
      setView('dashboard');
    }
  }, []);

  const handleLoginSuccess = (role) => {
    setUser({ role });
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setUser(null);
    setView('login');
  };

  const handleNavigate = (newView) => {
    setView(newView);
  };

  const renderDashboard = () => {
    if (!user) return <Login onLoginSuccess={handleLoginSuccess} onRegisterClick={() => setView('register')} />;
    
    switch (user.role) {
      case 'superadmin':
      case 'super_admin':
        return <SuperAdminDashboard handleLogout={handleLogout} onNavigate={handleNavigate} currentView={view} />;
      case 'admin':
        return <AdminDashboard handleLogout={handleLogout} onNavigate={handleNavigate} currentView={view} />;
      default:
        if (view === 'report') {
          return <ReportViolation handleLogout={handleLogout} onNavigate={handleNavigate} currentView={view} />;
        }
        return <CitizenDashboard handleLogout={handleLogout} onNavigate={handleNavigate} currentView={view} />;
    }
  };

  if (view === 'login') {
    return <Login onLoginSuccess={handleLoginSuccess} onRegisterClick={() => setView('register')} />;
  }

  if (view === 'register') {
    return <Register onBackToLogin={() => setView('login')} />;
  }

  return (
    <div className="min-h-screen bg-background-dark text-slate-100 font-body transition-colors duration-500 overflow-x-hidden">
      <div className="animate-fade-in h-full">
        {renderDashboard()}
      </div>
    </div>
  );
}

export default App;
