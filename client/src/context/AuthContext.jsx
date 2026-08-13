import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoUsers, setDemoUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'apply', 'gate', 'history', 'profile', 'users'
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const loadInitialData = async () => {
    setLoading(true);
    try {
      // Load demo users
      const demoRes = await authAPI.getDemoUsers();
      setDemoUsers(demoRes.data || []);

      const savedRole = localStorage.getItem('gasc_demo_role') || 'student';
      const matchedUser = (demoRes.data || []).find((u) => u.role === savedRole);
      if (matchedUser) {
        setUser(matchedUser);
      } else if (demoRes.data && demoRes.data.length > 0) {
        setUser(demoRes.data[0]);
      }
    } catch (error) {
      console.warn('Backend API connection warning, using default fallback user:', error);
      // Fallback student
      setUser({
        _id: 'user-student-01',
        name: 'K. Vigneshwaran',
        identifier: '22UCS045',
        email: 'vignesh.22ucs045@gascgobi.ac.in',
        role: 'student',
        department: 'Computer Science',
        degreeProgram: 'B.Sc Computer Science',
        isHosteller: true,
        hostelBlock: 'Bharathiar Hostel (Block A)',
        roomNumber: 'A-204',
        phone: '+91 98427 12345',
        parentName: 'R. Kaliappan',
        parentPhone: '+91 94432 98765',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const switchRole = (roleName) => {
    localStorage.setItem('gasc_demo_role', roleName);
    const targetUser = demoUsers.find((u) => u.role === roleName);
    if (targetUser) {
      setUser(targetUser);
      setActiveTab('dashboard');
      showToast(`Switched persona to ${targetUser.name} (${targetUser.role.toUpperCase()})`, 'info');
    }
  };

  const logout = () => {
    localStorage.removeItem('gasc_token');
    localStorage.removeItem('gasc_demo_role');
    setUser(null);
    showToast('Logged out successfully', 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        demoUsers,
        switchRole,
        logout,
        activeTab,
        setActiveTab,
        toast,
        showToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
