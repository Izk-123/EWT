import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const MilestoneContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export function MilestoneProvider({ children }) {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // ===== GET ALL MILESTONES =====
  const fetchMilestones = useCallback(async (options = {}) => {
    const { page = 1, limit = 10, active, search } = options;

    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);
      if (active !== undefined) params.append('active', active);
      if (search) params.append('search', search);

      const { data } = await axios.get(`${API_URL}/milestones?${params.toString()}`);
      
      setMilestones(data.data || []);
      setTotal(data.total || 0);
      setCurrentPage(data.page || page);
      setTotalPages(Math.ceil((data.total || 0) / limit));
      
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load milestones.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ===== GET SINGLE MILESTONE =====
  const getMilestone = useCallback(async (id) => {
    try {
      const { data } = await axios.get(`${API_URL}/milestones/${id}`);
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to load milestone.'),
      };
    }
  }, []);

  // ===== CREATE MILESTONE (with optional FormData) =====
  const createMilestone = useCallback(async (milestoneData, isFormData = false) => {
    try {
      const token = localStorage.getItem('accessToken');
      const headers = {
        Authorization: `Bearer ${token}`,
      };
      // If FormData, let axios set Content-Type automatically
      if (!isFormData) {
        headers['Content-Type'] = 'application/json';
      }

      const body = isFormData ? milestoneData : JSON.stringify(milestoneData);
      
      const { data } = await axios.post(`${API_URL}/milestones`, body, { headers });
      
      setMilestones((prev) => [data, ...prev]);
      setTotal((prev) => prev + 1);
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to create milestone.'),
      };
    }
  }, []);

  // ===== UPDATE MILESTONE (with optional FormData) =====
  const updateMilestone = useCallback(async (id, milestoneData, isFormData = false) => {
    try {
      const token = localStorage.getItem('accessToken');
      const headers = {
        Authorization: `Bearer ${token}`,
      };
      if (!isFormData) {
        headers['Content-Type'] = 'application/json';
      }

      const body = isFormData ? milestoneData : JSON.stringify(milestoneData);
      
      const { data } = await axios.put(`${API_URL}/milestones/${id}`, body, { headers });
      
      setMilestones((prev) => prev.map((m) => (m.id === id ? data : m)));
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to update milestone.'),
      };
    }
  }, []);

  // ===== DELETE MILESTONE =====
  const deleteMilestone = useCallback(async (id) => {
    try {
      const token = localStorage.getItem('accessToken');
      await axios.delete(`${API_URL}/milestones/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setMilestones((prev) => prev.filter((m) => m.id !== id));
      setTotal((prev) => prev - 1);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to delete milestone.'),
      };
    }
  }, []);

  // ===== TOGGLE ACTIVE STATUS =====
  const toggleActive = useCallback(async (id, currentActive) => {
    return await updateMilestone(id, { active: !currentActive });
  }, [updateMilestone]);

  // ===== REORDER MILESTONES =====
  const reorderMilestones = useCallback(async (orderedIds) => {
    try {
      const token = localStorage.getItem('accessToken');
      const promises = orderedIds.map((id, index) =>
        axios.put(
          `${API_URL}/milestones/${id}`,
          { displayOrder: index },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        )
      );
      await Promise.all(promises);
      
      // Refresh the list
      await fetchMilestones({ page: currentPage, limit: 10 });
      
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to reorder milestones.'),
      };
    }
  }, [fetchMilestones, currentPage]);

  // ===== HELPERS =====
  const getActiveMilestones = useCallback(() => {
    return milestones.filter((m) => m.active);
  }, [milestones]);

  const getInactiveMilestones = useCallback(() => {
    return milestones.filter((m) => !m.active);
  }, [milestones]);

  const value = {
    milestones,
    loading,
    error,
    total,
    currentPage,
    totalPages,
    fetchMilestones,
    getMilestone,
    createMilestone,
    updateMilestone,
    deleteMilestone,
    toggleActive,
    reorderMilestones,
    getActiveMilestones,
    getInactiveMilestones,
  };

  return (
    <MilestoneContext.Provider value={value}>
      {children}
    </MilestoneContext.Provider>
  );
}

export function useMilestones() {
  const context = useContext(MilestoneContext);
  if (!context) {
    throw new Error('useMilestones must be used within a MilestoneProvider');
  }
  return context;
}