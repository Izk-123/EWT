import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const DashboardContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Period enum matching backend
export const PERIOD = {
  TODAY: 'today',
  WEEK: 'week',
  MONTH: 'month',
  QUARTER: 'quarter',
  YEAR: 'year',
  ALL: 'all',
};

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export function DashboardProvider({ children }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentFilters, setCurrentFilters] = useState({
    period: PERIOD.MONTH,
    startDate: null,
    endDate: null,
  });

  /**
   * GET /dashboard - Full dashboard with all stats
   */
  const fetchDashboard = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    
    // Merge with current filters
    const queryParams = { ...currentFilters, ...filters };
    setCurrentFilters(queryParams);
    
    try {
      const { data } = await axios.get(`${API_URL}/dashboard`, {
        params: queryParams,
      });
      setDashboardData(data);
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load dashboard data.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [currentFilters]);

  /**
   * GET /dashboard/summary - Quick summary (lighter version)
   */
  const fetchSummary = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data } = await axios.get(`${API_URL}/dashboard/summary`, {
        params: { ...currentFilters, ...filters },
      });
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load summary.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [currentFilters]);

  /**
   * GET /dashboard/revenue - Revenue analytics
   */
  const fetchRevenueAnalytics = useCallback(async (filters = {}) => {
    try {
      const { data } = await axios.get(`${API_URL}/dashboard/revenue`, {
        params: { ...currentFilters, ...filters },
      });
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load revenue analytics.') 
      };
    }
  }, [currentFilters]);

  /**
   * GET /dashboard/translator-performance - Translator performance (Admin only)
   */
  const fetchTranslatorPerformance = useCallback(async (filters = {}) => {
    try {
      const { data } = await axios.get(`${API_URL}/dashboard/translator-performance`, {
        params: { ...currentFilters, ...filters },
      });
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load translator performance.') 
      };
    }
  }, [currentFilters]);

  /**
   * GET /dashboard/client-analytics - Client analytics (Admin only)
   */
  const fetchClientAnalytics = useCallback(async (filters = {}) => {
    try {
      const { data } = await axios.get(`${API_URL}/dashboard/client-analytics`, {
        params: { ...currentFilters, ...filters },
      });
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load client analytics.') 
      };
    }
  }, [currentFilters]);

  /**
   * GET /dashboard/language-pair-stats - Language pair statistics
   */
  const fetchLanguagePairStats = useCallback(async (filters = {}) => {
    try {
      const { data } = await axios.get(`${API_URL}/dashboard/language-pair-stats`, {
        params: { ...currentFilters, ...filters },
      });
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load language pair stats.') 
      };
    }
  }, [currentFilters]);

  /**
   * GET /dashboard/recent-activity - Recent activity feed
   */
  const fetchRecentActivity = useCallback(async (limit = 20) => {
    try {
      const { data } = await axios.get(`${API_URL}/dashboard/recent-activity`, {
        params: { limit },
      });
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load recent activity.') 
      };
    }
  }, []);

  /**
   * Update filters and refresh dashboard
   */
  const updateFilters = useCallback(async (filters) => {
    return fetchDashboard(filters);
  }, [fetchDashboard]);

  /**
   * Helper: Format currency (MWK)
   */
  const formatCurrency = useCallback((amount) => {
    if (amount === null || amount === undefined) return 'MK 0.00';
    return new Intl.NumberFormat('en-MW', {
      style: 'currency',
      currency: 'MWK',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }, []);

  /**
   * Helper: Get status color
   */
  const getStatusColor = useCallback((status) => {
    const colors = {
      draft: 'gray',
      sent: 'blue',
      accepted: 'green',
      rejected: 'red',
      expired: 'orange',
      converted: 'purple',
      paid: 'green',
      partially_paid: 'yellow',
      overdue: 'red',
      cancelled: 'gray',
      fulfilled: 'green',
    };
    return colors[status] || 'gray';
  }, []);

  /**
   * Helper: Get status label
   */
  const getStatusLabel = useCallback((status) => {
    const labels = {
      draft: 'Draft',
      sent: 'Sent',
      accepted: 'Accepted',
      rejected: 'Rejected',
      expired: 'Expired',
      converted: 'Converted',
      paid: 'Paid',
      partially_paid: 'Partially Paid',
      overdue: 'Overdue',
      cancelled: 'Cancelled',
      fulfilled: 'Fulfilled',
    };
    return labels[status] || status || 'Unknown';
  }, []);

  const value = {
    dashboardData,
    loading,
    error,
    currentFilters,
    fetchDashboard,
    fetchSummary,
    fetchRevenueAnalytics,
    fetchTranslatorPerformance,
    fetchClientAnalytics,
    fetchLanguagePairStats,
    fetchRecentActivity,
    updateFilters,
    formatCurrency,
    getStatusColor,
    getStatusLabel,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}