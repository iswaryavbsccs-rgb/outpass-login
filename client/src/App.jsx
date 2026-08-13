import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import RoleSwitcher from './components/RoleSwitcher';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import LoadingSpinner from './components/LoadingSpinner';

import StudentDashboard from './pages/StudentDashboard';
import ApplyOutpass from './pages/ApplyOutpass';
import MentorDashboard from './pages/MentorDashboard';
import HODDashboard from './pages/HODDashboard';
import PrincipalDashboard from './pages/PrincipalDashboard';
import WardenDashboard from './pages/WardenDashboard';
import SecurityDashboard from './pages/SecurityDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';

const MainLayout = () => {
  const { user, loading, activeTab } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <LoadingSpinner label="Initializing Gobi Arts & Science College System..." />
      </div>
    );
  }

  const renderContent = () => {
    const role = user?.role || 'student';

    if (activeTab === 'profile') {
      return <ProfilePage />;
    }

    if (role === 'student') {
      switch (activeTab) {
        case 'apply':
          return <ApplyOutpass />;
        case 'history':
        case 'dashboard':
        default:
          return <StudentDashboard />;
      }
    }

    if (role === 'tutor') {
      return <MentorDashboard />;
    }

    if (role === 'hod') {
      return <HODDashboard />;
    }

    if (role === 'principal') {
      return <PrincipalDashboard />;
    }

    if (role === 'warden') {
      return <WardenDashboard />;
    }

    if (role === 'security') {
      return <SecurityDashboard />;
    }

    if (role === 'admin') {
      switch (activeTab) {
        case 'users':
        case 'history':
        case 'dashboard':
        default:
          return <AdminDashboard />;
      }
    }

    return <StudentDashboard />;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <RoleSwitcher />
      <Navbar onOpenLogin={() => setShowLoginModal(true)} />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {renderContent()}
        </main>
      </div>

      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md">
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 z-50 text-white font-bold bg-slate-800 hover:bg-slate-700 w-8 h-8 rounded-full flex items-center justify-center"
            >
              ✕
            </button>
            <LoginPage onLoginSuccess={() => setShowLoginModal(false)} />
          </div>
        </div>
      )}

      <Toast />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}

export default App;
