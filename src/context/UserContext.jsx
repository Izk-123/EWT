import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const UserContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const USER_ROLE = {
  ADMIN: 'admin',
  CUSTOMER: 'customer',
  TRANSLATOR: 'translator',
  EDITOR: 'editor',
};

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/users`);
      setUsers(data);
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load users.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const getUser = useCallback(async (id) => {
    try {
      const { data } = await axios.get(`${API_URL}/users/${id}`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load user.') 
      };
    }
  }, []);

  const createUser = useCallback(async (userData) => {
    try {
      const { data } = await axios.post(`${API_URL}/users`, userData);
      setUsers((prev) => [data, ...prev]);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to create user.') 
      };
    }
  }, []);

  const updateUser = useCallback(async (id, userData) => {
    try {
      const { data } = await axios.put(`${API_URL}/users/${id}`, userData);
      setUsers((prev) => prev.map((u) => (u.id === id ? data : u)));
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to update user.') 
      };
    }
  }, []);

  const deleteUser = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to delete user.') 
      };
    }
  }, []);

  const toggleUserStatus = useCallback(async (id, isActive) => {
    try {
      const { data } = await axios.put(`${API_URL}/users/${id}/status`, { isActive });
      setUsers((prev) => prev.map((u) => (u.id === id ? data : u)));
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to update user status.') 
      };
    }
  }, []);

  const getUsersByRole = useCallback(async (role) => {
    try {
      const { data } = await axios.get(`${API_URL}/users/role/${role}`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load users by role.') 
      };
    }
  }, []);

  const searchUsers = useCallback(async (query) => {
    try {
      const { data } = await axios.get(`${API_URL}/users/search`, {
        params: { query },
      });
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to search users.') 
      };
    }
  }, []);

  const uploadProfilePicture = useCallback(async (id, imageFile) => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      
      const { data } = await axios.put(
        `${API_URL}/users/${id}/profile-picture`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      
      setUsers((prev) => prev.map((u) => (u.id === id ? data : u)));
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to upload profile picture.') 
      };
    }
  }, []);

  const getFullName = useCallback((user) => {
    if (!user) return 'Unknown';
    return user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown';
  }, []);

  const getUserInitials = useCallback((user) => {
    if (!user) return 'U';
    const first = user.firstName?.charAt(0) || '';
    const last = user.lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'U';
  }, []);

  const getRoleDisplay = useCallback((role) => {
    const map = {
      [USER_ROLE.ADMIN]: 'Admin',
      [USER_ROLE.CUSTOMER]: 'Customer',
      [USER_ROLE.TRANSLATOR]: 'Translator',
      [USER_ROLE.EDITOR]: 'Editor',
    };
    return map[role] || role || 'Unknown';
  }, []);

  const formatDate = useCallback((date) => {
    if (!date) return '—';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, []);

  const value = {
    users,
    loading,
    error,
    fetchUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    getUsersByRole,
    searchUsers,
    uploadProfilePicture,
    getFullName,
    getUserInitials,
    getRoleDisplay,
    formatDate,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export function useUsers() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return context;
}