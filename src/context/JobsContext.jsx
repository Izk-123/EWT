import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const JobsContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/* ──────────────────────────────────────────────────────────────────────────
 * Enum mirror — keep in sync with the NestJS backend:
 *   src/jobs/enums/job-status.enum.ts
 *   src/jobs/enums/job-application-status.enum.ts
 * ────────────────────────────────────────────────────────────────────────── */
export const JOB_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  CLOSED: 'closed',
  CANCELLED: 'cancelled',
};

export const JOB_APPLICATION_STATUS = {
  PENDING: 'pending',
  REVIEWING: 'reviewing',
  SHORTLISTED: 'shortlisted',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
};

const STATUS_META = {
  [JOB_APPLICATION_STATUS.PENDING]: { label: 'Pending', tone: 'neutral' },
  [JOB_APPLICATION_STATUS.REVIEWING]: { label: 'Reviewing', tone: 'sky' },
  [JOB_APPLICATION_STATUS.SHORTLISTED]: { label: 'Shortlisted', tone: 'violet' },
  [JOB_APPLICATION_STATUS.ACCEPTED]: { label: 'Accepted', tone: 'success' },
  [JOB_APPLICATION_STATUS.REJECTED]: { label: 'Rejected', tone: 'danger' },
  [JOB_APPLICATION_STATUS.WITHDRAWN]: { label: 'Withdrawn', tone: 'neutral' },
};

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

// Get token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('accessToken');
};

export function JobsProvider({ children }) {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ── PUBLIC ENDPOINTS (No auth required) ──────────────────────────────────

  /** GET /jobs — list all jobs (published only for non-admin) */
  const fetchJobs = useCallback(async (query = {}) => {
    setLoading(true);
    setError(null);
    try {
      // Public endpoint - NO AUTH required for viewing published jobs
      const { data } = await axios.get(`${API_URL}/jobs`, { 
        params: query 
      });
      setJobs(data);
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load jobs.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  /** GET /jobs/:id — get a single job (public) */
  const getJob = useCallback(async (id) => {
    try {
      // Public endpoint - NO AUTH required
      const { data } = await axios.get(`${API_URL}/jobs/${id}`);
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to load job.'),
      };
    }
  }, []);

  // ── AUTHENTICATED ENDPOINTS (require token) ──────────────────────────────

  /** POST /jobs — create a job (Admin only) */
  const createJob = useCallback(async (dto) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return { success: false, error: 'Authentication required' };
      }
      const { data } = await axios.post(`${API_URL}/jobs`, dto, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJobs((prev) => [data, ...prev]);
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to create job.'),
      };
    }
  }, []);

  /** PUT /jobs/:id — update a job (Admin only) */
  const updateJob = useCallback(async (id, dto) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return { success: false, error: 'Authentication required' };
      }
      const { data } = await axios.put(`${API_URL}/jobs/${id}`, dto, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJobs((prev) => prev.map((j) => (j.id === id ? data : j)));
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to update job.'),
      };
    }
  }, []);

  /** DELETE /jobs/:id — delete a job (Admin only) */
  const deleteJob = useCallback(async (id) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return { success: false, error: 'Authentication required' };
      }
      await axios.delete(`${API_URL}/jobs/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJobs((prev) => prev.filter((j) => j.id !== id));
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to delete job.'),
      };
    }
  }, []);

/** POST /jobs/:id/apply — apply for a job (public, no auth required) */
const applyForJob = useCallback(async (jobId, data, file) => {
  try {
    const formData = new FormData();
    formData.append('firstName', data.firstName || '');
    formData.append('lastName', data.lastName || '');
    formData.append('email', data.email || '');
    formData.append('coverLetter', data.coverLetter || '');
    if (data.portfolioUrl) {
      formData.append('portfolioUrl', data.portfolioUrl);
    }
    if (file) {
      formData.append('resume', file);
    }

    // Attach auth header only if the user happens to be logged in —
    // backend treats it as optional context, not a requirement.
    const token = getAuthToken();
    const headers = { 'Content-Type': 'multipart/form-data' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const { data: response } = await axios.post(
      `${API_URL}/jobs/${jobId}/apply`,
      formData,
      { headers }
    );
    setApplications((prev) => [response, ...prev]);
    return { success: true, data: response };
  } catch (err) {
    return {
      success: false,
      error: extractErrorMessage(err, 'Failed to submit application.'),
    };
  }
}, []);

  /** GET /jobs/applications/my — get current user's applications (requires auth) */
  const fetchMyApplications = useCallback(async () => {
    try {
      const token = getAuthToken();
      if (!token) {
        return { success: false, error: 'Authentication required' };
      }
      const { data } = await axios.get(`${API_URL}/jobs/applications/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApplications(data);
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to load applications.'),
      };
    }
  }, []);

  /** DELETE /jobs/applications/:id/withdraw — withdraw an application (requires auth) */
  const withdrawApplication = useCallback(async (applicationId) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return { success: false, error: 'Authentication required' };
      }
      await axios.delete(`${API_URL}/jobs/applications/${applicationId}/withdraw`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId
            ? { ...app, status: JOB_APPLICATION_STATUS.WITHDRAWN }
            : app
        )
      );
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to withdraw application.'),
      };
    }
  }, []);

  // ── ADMIN ENDPOINTS ─────────────────────────────────────────────────────────

  /** GET /jobs/:id/applications — get all applications for a job (Admin only) */
  const getJobApplications = useCallback(async (jobId) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return { success: false, error: 'Authentication required' };
      }
      const { data } = await axios.get(`${API_URL}/jobs/${jobId}/applications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to load job applications.'),
      };
    }
  }, []);

  /** PUT /jobs/applications/:id/status — update application status (Admin only) */
  const updateApplicationStatus = useCallback(async (applicationId, status, adminNotes) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return { success: false, error: 'Authentication required' };
      }
      const { data } = await axios.put(
        `${API_URL}/jobs/applications/${applicationId}/status`,
        { status, adminNotes },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setApplications((prev) =>
        prev.map((app) => (app.id === applicationId ? data : app))
      );
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to update application status.'),
      };
    }
  }, []);

  // ── HELPERS ──────────────────────────────────────────────────────────────────

  const getStatusDisplay = useCallback((status) => {
    const meta = STATUS_META[status];
    return meta?.label || status || 'Unknown';
  }, []);

  const getStatusColor = useCallback((status) => {
    const meta = STATUS_META[status];
    return meta?.tone || 'neutral';
  }, []);

  const formatSalary = useCallback((min, max, currency) => {
    if (!min && !max) return 'Not specified';
    const curr = currency || 'USD';
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    if (min && max) {
      return `${formatter.format(min)} - ${formatter.format(max)}`;
    }
    if (min) {
      return `From ${formatter.format(min)}`;
    }
    if (max) {
      return `Up to ${formatter.format(max)}`;
    }
    return 'Not specified';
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
  
  
/** PUT /jobs/:id/publish — publish a job (Admin only) */
const publishJob = useCallback(async (id) => {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: 'Authentication required' };
    }
    const { data } = await axios.put(`${API_URL}/jobs/${id}/publish`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setJobs((prev) => prev.map((j) => (j.id === id ? data : j)));
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: extractErrorMessage(err, 'Failed to publish job.'),
    };
  }
}, []);

/** PUT /jobs/:id/close — close a job (Admin only) */
const closeJob = useCallback(async (id) => {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: 'Authentication required' };
    }
    const { data } = await axios.put(`${API_URL}/jobs/${id}/close`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setJobs((prev) => prev.map((j) => (j.id === id ? data : j)));
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: extractErrorMessage(err, 'Failed to close job.'),
    };
  }
}, []);

/** Aggregates applications across every job (Admin only) — no single backend
 *  endpoint for "all applications" exists, so we fetch per-job and flatten. */
const fetchAllApplications = useCallback(async () => {
  setLoading(true);
  setError(null);
  try {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return { success: false, error: 'Authentication required' };
    }

    // Get the full job list first (admin sees all statuses when authenticated)
    const { data: jobList } = await axios.get(`${API_URL}/jobs`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const results = await Promise.all(
      jobList.map((job) =>
        axios
          .get(`${API_URL}/jobs/${job.id}/applications`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .then((res) => res.data.map((app) => ({ ...app, job })))
          .catch(() => [])
      )
    );

    const flattened = results.flat().sort(
      (a, b) => new Date(b.appliedAt) - new Date(a.appliedAt)
    );

    setApplications(flattened);
    setLoading(false);
    return { success: true, data: flattened };
  } catch (err) {
    const message = extractErrorMessage(err, 'Failed to load applications.');
    setError(message);
    setLoading(false);
    return { success: false, error: message };
  }
}, []);

  const value = {
    jobs,
    applications,
    loading,
    error,
    fetchJobs,
    getJob,
    createJob,
    updateJob,
    deleteJob,
    applyForJob,
    closeJob,
    publishJob,
    fetchAllApplications,
    fetchMyApplications,
    withdrawApplication,
    getJobApplications,
    updateApplicationStatus,
    getStatusDisplay,
    getStatusColor,
    formatSalary,
    formatDate,
  };

  return (
    <JobsContext.Provider value={value}>
      {children}
    </JobsContext.Provider>
  );
}

export function useJobs() {
  const context = useContext(JobsContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobsProvider');
  }
  return context;
}