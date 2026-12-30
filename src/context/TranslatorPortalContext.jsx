import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const TranslatorPortalContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const TRANSLATOR_STATUS = {
  PENDING_VERIFICATION: 'pending_verification',
  EMAIL_VERIFIED: 'email_verified',
  PROFILE_PENDING: 'profile_pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
};

export const HIGHEST_EDUCATION = {
  HIGH_SCHOOL: 'high_school',
  DIPLOMA: 'diploma',
  ADVANCED_DIPLOMA: 'advanced_diploma',
  BACHELORS: 'bachelors',
  MASTERS: 'masters',
  PHD: 'phd',
  OTHER: 'other',
};

export const WORKING_WEEKEND = {
  YES: 'yes',
  NO: 'no',
  SOMETIMES: 'sometimes',
};

export function TranslatorPortalProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [translatorProfile, setTranslatorProfile] = useState(null);
  const [allTranslators, setAllTranslators] = useState([]);
  const [pendingTranslators, setPendingTranslators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [profileCompletion, setProfileCompletion] = useState({
    percentage: 0,
    isComplete: false,
    requiredFieldsFilled: false,
    missingRequiredFields: [],
  });

  // Monotonically increasing counter used to tag every request that can
  // write `translatorProfile`. Only the response whose tag still matches
  // the *latest* issued request is allowed to update state — any request
  // that resolves out of order (e.g. a stale auto-refetch landing after
  // a save) is silently dropped instead of clobbering fresher data.
  const requestSeq = useRef(0);

  // ===== GET TRANSLATOR PROFILE =====

  const fetchProfileCompletion = useCallback(async (userId) => {
    if (!userId) return;

    try {
      const { data } = await axios.get(`${API_URL}/translators/completion/${userId}`);
      setProfileCompletion(data);
      return { success: true, data };
    } catch (err) {
      console.error('Failed to fetch completion status:', err);
      return { success: false, error: err.message };
    }
  }, []);

  const fetchTranslatorProfile = useCallback(async () => {
    if (!isAuthenticated || !user) return { success: false, error: 'Not authenticated' };

    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/translators/me`);

      if (seq === requestSeq.current) {
        setTranslatorProfile(data);
        if (data && data.userId) {
          await fetchProfileCompletion(data.userId);
        }
      }

      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load translator profile.';
      if (seq === requestSeq.current) setError(message);
      return { success: false, error: message };
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [isAuthenticated, user, fetchProfileCompletion]);

  // ===== CREATE TRANSLATOR PROFILE =====

  const createTranslatorProfile = useCallback(async (profileData) => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.post(`${API_URL}/translators`, profileData);

      if (seq === requestSeq.current) {
        setTranslatorProfile(data);
        if (data && data.userId) {
          await fetchProfileCompletion(data.userId);
        }
      }

      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create translator profile.';
      if (seq === requestSeq.current) setError(message);
      return { success: false, error: message };
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [fetchProfileCompletion]);

  // ===== UPDATE TRANSLATOR PROFILE =====

  const updateTranslatorProfile = useCallback(async (id, updateData) => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.put(`${API_URL}/translators/${id}`, updateData);

      if (seq === requestSeq.current) {
        setTranslatorProfile(data);
        if (data && data.userId) {
          await fetchProfileCompletion(data.userId);
        }
      }

      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update translator profile.';
      if (seq === requestSeq.current) setError(message);
      return { success: false, error: message };
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [fetchProfileCompletion]);

  // ===== DIRECT SETTER (Bypass requestSeq) =====
  // This is used to force-update the context with fresh data after a save,
  // preventing the auto-refetch from overwriting it with stale data.
  const setTranslatorProfileDirect = useCallback((data) => {
    setTranslatorProfile(data);
    if (data && data.userId) {
      fetchProfileCompletion(data.userId);
    }
  }, [fetchProfileCompletion]);

  // ===== FILE UPLOAD =====

  const uploadCV = useCallback(async (file) => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await axios.post(`${API_URL}/translators/upload/cv`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (seq === requestSeq.current) {
        setTranslatorProfile(data);
        if (data && data.userId) {
          await fetchProfileCompletion(data.userId);
        }
      }

      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to upload CV.';
      if (seq === requestSeq.current) setError(message);
      return { success: false, error: message };
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [fetchProfileCompletion]);

  const uploadIDProof = useCallback(async (file) => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await axios.post(`${API_URL}/translators/upload/idproof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (seq === requestSeq.current) {
        setTranslatorProfile(data);
        if (data && data.userId) {
          await fetchProfileCompletion(data.userId);
        }
      }

      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to upload ID proof.';
      if (seq === requestSeq.current) setError(message);
      return { success: false, error: message };
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [fetchProfileCompletion]);

  // ===== DOWNLOAD FILES =====

  const downloadCV = useCallback(async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/translators/download/cv/${userId}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `cv-${userId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to download CV.';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const downloadIDProof = useCallback(async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/translators/download/idproof/${userId}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `idproof-${userId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to download ID proof.';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  // ===== ADMIN FUNCTIONS =====

  const fetchAllTranslators = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/translators`);
      setAllTranslators(data);
      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch translators.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPendingTranslators = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/translators/pending`);
      setPendingTranslators(data);
      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch pending translators.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const approveTranslator = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.put(`${API_URL}/translators/${id}/approve`);

      setTranslatorProfile(data);
      setAllTranslators((prev) => prev.map((t) => (t.id === id ? data : t)));
      setPendingTranslators((prev) => prev.filter((t) => t.id !== id));

      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to approve translator.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const rejectTranslator = useCallback(async (id, rejectionReason) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.put(`${API_URL}/translators/${id}/reject`, { rejectionReason });

      setAllTranslators((prev) => prev.map((t) => (t.id === id ? data : t)));
      setPendingTranslators((prev) => prev.filter((t) => t.id !== id));

      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to reject translator.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTranslator = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      await axios.delete(`${API_URL}/translators/${id}`);

      setAllTranslators((prev) => prev.filter((t) => t.id !== id));
      setPendingTranslators((prev) => prev.filter((t) => t.id !== id));

      if (translatorProfile && translatorProfile.id === id) {
        setTranslatorProfile(null);
      }

      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete translator.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [translatorProfile]);

  const searchTranslatorsByLanguage = useCallback(async (languagePair) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/translators/search/language`, {
        params: { pair: languagePair },
      });
      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to search translators.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ===== HELPER FUNCTIONS =====

  const getStatusDisplay = useCallback((status) => {
    const map = {
      [TRANSLATOR_STATUS.PENDING_VERIFICATION]: 'Pending Verification',
      [TRANSLATOR_STATUS.EMAIL_VERIFIED]: 'Email Verified',
      [TRANSLATOR_STATUS.PROFILE_PENDING]: 'Profile Pending',
      [TRANSLATOR_STATUS.APPROVED]: 'Approved ✅',
      [TRANSLATOR_STATUS.REJECTED]: 'Rejected ❌',
      [TRANSLATOR_STATUS.SUSPENDED]: 'Suspended ⚠️',
    };
    return map[status] || status || 'Unknown';
  }, []);

  const getEducationDisplay = useCallback((education) => {
    const map = {
      [HIGHEST_EDUCATION.HIGH_SCHOOL]: 'High School',
      [HIGHEST_EDUCATION.DIPLOMA]: 'Diploma',
      [HIGHEST_EDUCATION.ADVANCED_DIPLOMA]: 'Advanced Diploma',
      [HIGHEST_EDUCATION.BACHELORS]: 'Bachelors',
      [HIGHEST_EDUCATION.MASTERS]: 'Masters',
      [HIGHEST_EDUCATION.PHD]: 'PHD',
      [HIGHEST_EDUCATION.OTHER]: 'Other',
    };
    return map[education] || education || 'Not specified';
  }, []);

  const getWeekendDisplay = useCallback((weekend) => {
    const map = {
      [WORKING_WEEKEND.YES]: 'Yes',
      [WORKING_WEEKEND.NO]: 'No',
      [WORKING_WEEKEND.SOMETIMES]: 'Sometimes',
    };
    return map[weekend] || weekend || 'Not specified';
  }, []);

  const isProfileComplete = useCallback(() => {
    return profileCompletion.isComplete || false;
  }, [profileCompletion]);

  const getProfileProgress = useCallback(() => {
    return profileCompletion.percentage || 0;
  }, [profileCompletion]);

  // ===== AUTO-FETCH ON AUTH CHANGE =====
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetchTranslatorProfile();
    } else if (!isAuthenticated) {
      setTranslatorProfile(null);
      setProfileCompletion({
        percentage: 0,
        isComplete: false,
        requiredFieldsFilled: false,
        missingRequiredFields: [],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.id]);
  
  // ===== SUBMIT PROFILE FOR REVIEW =====

  const submitProfileForReview = useCallback(async () => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.put(`${API_URL}/translators/me/submit`);

      if (seq === requestSeq.current) {
        setTranslatorProfile(data);
        if (data && data.userId) {
          await fetchProfileCompletion(data.userId);
        }
      }

      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to submit profile for review.';
      if (seq === requestSeq.current) setError(message);
      return { success: false, error: message };
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [fetchProfileCompletion]);

  // ===== CONTEXT VALUE =====

  const value = {
    // State
    translatorProfile,
    allTranslators,
    pendingTranslators,
    loading,
    error,
    profileCompletion,

    // Profile functions
    fetchTranslatorProfile,
    fetchProfileCompletion,
    createTranslatorProfile,
    updateTranslatorProfile,
    setTranslatorProfile: setTranslatorProfileDirect, 
    submitProfileForReview,

    // File functions
    uploadCV,
    uploadIDProof,
    downloadCV,
    downloadIDProof,

    // Admin functions
    fetchAllTranslators,
    fetchPendingTranslators,
    approveTranslator,
    rejectTranslator,
    deleteTranslator,
    searchTranslatorsByLanguage,

    // Helper functions
    getStatusDisplay,
    getEducationDisplay,
    getWeekendDisplay,
    isProfileComplete,
    getProfileProgress,
  };

  return (
    <TranslatorPortalContext.Provider value={value}>
      {children}
    </TranslatorPortalContext.Provider>
  );
}

export function useTranslatorPortal() {
  const context = useContext(TranslatorPortalContext);
  if (!context) {
    throw new Error('useTranslatorPortal must be used within a TranslatorPortalProvider');
  }
  return context;
}