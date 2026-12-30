import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const inactivityTimerRef = useRef(null);
  const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes

  // ===== GET TOKEN =====
  const getToken = useCallback(() => {
    return localStorage.getItem('accessToken');
  }, []);

  // ===== LOGOUT =====
  const logout = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
    setUser(null);
  }, []);

  // ===== VALIDATE TOKEN ON PAGE LOAD =====
  useEffect(() => {
    const validateToken = async () => {
      const token = localStorage.getItem('accessToken');
      const storedUser = localStorage.getItem('user');
      
      if (token && storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          await axios.get(`${API_URL}/auth/profile`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
        } catch (err) {
          console.error('Token validation failed:', err);
          logout();
        }
      }
      setLoading(false);
    };
    
    validateToken();
  }, [logout]);

  // ===== RESET INACTIVITY TIMER =====
  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
    if (user) {
      const timer = setTimeout(() => {
        logout();
        alert('You have been logged out due to inactivity.');
      }, INACTIVITY_TIMEOUT);
      inactivityTimerRef.current = timer;
    }
  }, [user, logout]);

  // ===== SET UP ACTIVITY LISTENERS =====
  useEffect(() => {
    if (!user) return;
    
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    const handleActivity = () => resetInactivityTimer();
    
    events.forEach(event => document.addEventListener(event, handleActivity));
    resetInactivityTimer();
    
    return () => {
      events.forEach(event => document.removeEventListener(event, handleActivity));
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
    };
  }, [user, resetInactivityTimer]);

  // ===== LOGIN =====
  const login = useCallback(async (email, password) => {
    try {
      setError(null);
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      const { accessToken, user: userData } = response.data;

      const userToStore = {
        ...userData,
        profilePictureUrl: userData.profilePictureUrl || null,
        profilePicture: userData.profilePictureUrl || null,
      };

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('user', JSON.stringify(userToStore));
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      setUser(userToStore);
      
      let redirectPath = '/';
      if (userToStore.role === 'admin') {
        redirectPath = '/dashboard';
      } else if (userToStore.role === 'translator') {
        redirectPath = '/translator';
      }
      
      return { success: true, user: userToStore, redirectPath };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Login failed. Please try again.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  // ===== REGISTER – OTP FLOW (no auto‑login) =====
  const register = async (userData) => {
    try {
      setError(null);
      const payload = {
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        password: userData.password,
        role: userData.role || 'translator',
      };
      
      const response = await axios.post(`${API_URL}/auth/register`, payload);
      // Backend returns { success: true, userId, email } – no token yet
      return { success: true, email: response.data.email };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // ===== GOOGLE SIGN-IN =====
  const googleSignIn = useCallback(async ({ credential, role }) => {
    try {
      setError(null);
      const response = await axios.post(`${API_URL}/auth/google`, {
        credential,
        role: role || 'translator',
      });

      const { accessToken, user: userData } = response.data;

      const userToStore = {
        ...userData,
        profilePictureUrl: userData.profilePictureUrl || null,
        profilePicture: userData.profilePictureUrl || null,
      };

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('user', JSON.stringify(userToStore));
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      setUser(userToStore);
      
      let redirectPath = '/';
      if (userToStore.role === 'admin') {
        redirectPath = '/dashboard';
      } else if (userToStore.role === 'translator') {
        redirectPath = '/translator/complete-profile';
      }
      
      return { success: true, user: userToStore, redirectPath };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Google sign-in failed. Please try again.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  // ===== SET USER (exposed to manually set user after OTP verification) =====
  const setUser2 = useCallback((updatedUser) => {
    const userToStore = {
      ...updatedUser,
      profilePictureUrl: updatedUser.profilePictureUrl || updatedUser.profilePicture || null,
      profilePicture: updatedUser.profilePictureUrl || updatedUser.profilePicture || null,
    };
    setUser(userToStore);
    localStorage.setItem('user', JSON.stringify(userToStore));
  }, []);

  // ===== HELPERS =====
  const isAuthenticated = !!user;

  const hasRole = useCallback((role) => {
    return user && user.role === role;
  }, [user]);

  const getFullName = useCallback(() => {
    if (user) {
      return user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim();
    }
    return '';
  }, [user]);

  const getUserInitials = useCallback(() => {
    if (user) {
      const first = user.firstName?.charAt(0) || '';
      const last = user.lastName?.charAt(0) || '';
      return (first + last).toUpperCase();
    }
    return '';
  }, [user]);

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    googleSignIn,
    isAuthenticated,
    hasRole,
    getFullName,
    getUserInitials,
    setUser: setUser2,
    getToken, 
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}