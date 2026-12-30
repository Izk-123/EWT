import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const AnnouncementContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

// Enum mirrors
export const ANNOUNCEMENT_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
};

export const ANNOUNCEMENT_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

const PRIORITY_META = {
  [ANNOUNCEMENT_PRIORITY.LOW]: { label: 'Low', color: '#475569', bg: '#f1f5f9' },
  [ANNOUNCEMENT_PRIORITY.MEDIUM]: { label: 'Medium', color: '#1d4ed8', bg: '#dbeafe' },
  [ANNOUNCEMENT_PRIORITY.HIGH]: { label: 'High', color: '#c2410c', bg: '#ffedd5' },
  [ANNOUNCEMENT_PRIORITY.URGENT]: { label: 'Urgent', color: '#b91c1c', bg: '#fee2e2' },
};

const STATUS_META = {
  [ANNOUNCEMENT_STATUS.DRAFT]: { label: 'Draft', color: '#475569', bg: '#f1f5f9' },
  [ANNOUNCEMENT_STATUS.PUBLISHED]: { label: 'Published', color: '#15803d', bg: '#dcfce7' },
  [ANNOUNCEMENT_STATUS.ARCHIVED]: { label: 'Archived', color: '#64748b', bg: '#e2e8f0' },
};

export function AnnouncementProvider({ children }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);

  /**
   * GET /announcements - Fetch all announcements
   */
  const fetchAnnouncements = useCallback(async (params = {}) => {
  setLoading(true);
  setError(null);
  try {
    const { data } = await axios.get(`${API_URL}/announcements`, {
      params: {
        page: params.page || currentPage,
        limit: params.limit || limit,
        search: params.search || undefined,
        status: params.status || undefined,
        priority: params.priority || undefined,
        isPinned: params.isPinned !== undefined ? params.isPinned : undefined,
        sortBy: params.sortBy || 'createdAt',
        sortOrder: params.sortOrder || 'DESC',
      },
    });
    
    // ✅ GUARD: ensure items is always an array
    const items = Array.isArray(data.items) ? data.items : [];
    setAnnouncements(items);
    setTotal(data.total ?? 0);
    setTotalPages(data.totalPages ?? 0);
    setCurrentPage(data.page ?? 1);
    setLimit(data.limit ?? 10);
    
    return { success: true, data };
  } catch (err) {
    const message = extractErrorMessage(err, 'Failed to load announcements.');
    setError(message);
    console.error('Announcement fetch error:', err); // 👈 LOG THE ERROR
    return { success: false, error: message };
  } finally {
    setLoading(false);
  }
}, [currentPage, limit]);

  /**
   * GET /announcements/published - Fetch only published announcements
   */
  const getPublished = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/announcements/published`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load published announcements.') 
      };
    }
  }, []);

  /**
   * GET /announcements/pinned - Fetch only pinned announcements
   */
  const getPinned = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/announcements/pinned`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load pinned announcements.') 
      };
    }
  }, []);

  /**
   * GET /announcements/:id - Fetch a single announcement
   */
  const getAnnouncement = useCallback(async (id) => {
    try {
      const { data } = await axios.get(`${API_URL}/announcements/${id}`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load announcement.') 
      };
    }
  }, []);

  /**
   * POST /announcements - Create a new announcement
   */
  const createAnnouncement = useCallback(async (formData) => {
    try {
      let data;
      if (formData instanceof FormData) {
        const response = await axios.post(`${API_URL}/announcements`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        data = response.data;
      } else {
        // Ensure dates are properly formatted
        const payload = {
          ...formData,
          publishedAt: formData.publishedAt ? new Date(formData.publishedAt).toISOString() : undefined,
          expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : undefined,
        };
        const response = await axios.post(`${API_URL}/announcements`, payload);
        data = response.data;
      }
      
      setAnnouncements((prev) => [data, ...prev]);
      setTotal((prev) => prev + 1);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to create announcement.') 
      };
    }
  }, []);

  /**
   * PUT /announcements/:id - Update an announcement
   */
  const updateAnnouncement = useCallback(async (id, formData) => {
    try {
      let data;
      if (formData instanceof FormData) {
        const response = await axios.put(`${API_URL}/announcements/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        data = response.data;
      } else {
        // Ensure dates are properly formatted
        const payload = {
          ...formData,
          publishedAt: formData.publishedAt ? new Date(formData.publishedAt).toISOString() : undefined,
          expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : undefined,
        };
        const response = await axios.put(`${API_URL}/announcements/${id}`, payload);
        data = response.data;
      }
      
      setAnnouncements((prev) => prev.map((a) => (a.id === id ? data : a)));
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to update announcement.') 
      };
    }
  }, []);

  /**
   * DELETE /announcements/:id - Delete an announcement
   */
  const deleteAnnouncement = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/announcements/${id}`);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      setTotal((prev) => prev - 1);
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to delete announcement.') 
      };
    }
  }, []);

  /**
   * POST /announcements/:id/view - Increment view count
   */
  const incrementView = useCallback(async (id) => {
    try {
      await axios.post(`${API_URL}/announcements/${id}/view`);
      setAnnouncements((prev) => 
        prev.map((a) => 
          a.id === id ? { ...a, viewCount: (a.viewCount || 0) + 1 } : a
        )
      );
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to increment view count.') 
      };
    }
  }, []);

  /**
   * Helper: Get priority meta
   */
  const getPriorityMeta = useCallback((priority) => {
    return PRIORITY_META[priority] || PRIORITY_META[ANNOUNCEMENT_PRIORITY.MEDIUM];
  }, []);

  /**
   * Helper: Get status meta
   */
  const getStatusMeta = useCallback((status) => {
    return STATUS_META[status] || STATUS_META[ANNOUNCEMENT_STATUS.DRAFT];
  }, []);

  /**
   * Helper: Format date
   */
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
    announcements,
    loading,
    error,
    total,
    totalPages,
    currentPage,
    limit,
    fetchAnnouncements,
    getPublished,
    getPinned,
    getAnnouncement,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    incrementView,
    getPriorityMeta,
    getStatusMeta,
    formatDate,
    setCurrentPage,
    setLimit,
  };

  return (
    <AnnouncementContext.Provider value={value}>
      {children}
    </AnnouncementContext.Provider>
  );
}

export function useAnnouncements() {
  const context = useContext(AnnouncementContext);
  if (!context) {
    throw new Error('useAnnouncements must be used within an AnnouncementProvider');
  }
  return context;
}