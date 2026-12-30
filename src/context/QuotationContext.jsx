import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const QuotationContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/* ──────────────────────────────────────────────────────────────────────────
 * Enum mirrors — keep in sync with the NestJS backend:
 *   src/quotations/enums/quotation-status.enum.ts
 *   src/quotations/enums/quotation-type.enum.ts
 * ────────────────────────────────────────────────────────────────────────── */
export const QUOTATION_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
  CONVERTED: 'converted',
};

export const QUOTATION_TYPE = {
  GENERAL: 'general',
  TRANSLATION: 'translation',
  INTERPRETATION: 'interpretation',
};

// Manual transitions allowed by QuotationService.ALLOWED_TRANSITIONS —
// used purely to decide which action buttons to render; the backend is
// still the source of truth and will reject anything not actually allowed.
export const ALLOWED_STATUS_TRANSITIONS = {
  [QUOTATION_STATUS.DRAFT]: [QUOTATION_STATUS.SENT],
  [QUOTATION_STATUS.SENT]: [QUOTATION_STATUS.ACCEPTED, QUOTATION_STATUS.REJECTED, QUOTATION_STATUS.EXPIRED],
  [QUOTATION_STATUS.ACCEPTED]: [],
  [QUOTATION_STATUS.REJECTED]: [],
  [QUOTATION_STATUS.EXPIRED]: [],
  [QUOTATION_STATUS.CONVERTED]: [],
};

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export function QuotationProvider({ children }) {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /** GET /quotations?status= — list, scoped server-side to the caller's role. */
  const fetchQuotations = useCallback(async (status) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/quotations`, {
        params: status ? { status } : undefined,
      });
      setQuotations(data);
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load quotations.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  /** GET /quotations/:id — single record, not necessarily already in list state. */
  const getQuotation = useCallback(async (id) => {
    try {
      const { data } = await axios.get(`${API_URL}/quotations/${id}`);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to load quotation.') };
    }
  }, []);

  /** POST /quotations */
  const createQuotation = useCallback(async (dto) => {
    try {
      const { data } = await axios.post(`${API_URL}/quotations`, dto);
      setQuotations((prev) => [data, ...prev]);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to create quotation.') };
    }
  }, []);

  /** PUT /quotations/:id — only while status is DRAFT (backend-enforced). */
  const updateQuotation = useCallback(async (id, dto) => {
    try {
      const { data } = await axios.put(`${API_URL}/quotations/${id}`, dto);
      setQuotations((prev) => prev.map((q) => (q.id === id ? data : q)));
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to update quotation.') };
    }
  }, []);

  /** PATCH /quotations/:id/status */
  const updateStatus = useCallback(async (id, status) => {
    try {
      const { data } = await axios.patch(`${API_URL}/quotations/${id}/status`, { status });
      setQuotations((prev) => prev.map((q) => (q.id === id ? data : q)));
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to update status.') };
    }
  }, []);

  /** DELETE /quotations/:id — only while status is DRAFT (backend-enforced). */
  const removeQuotation = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/quotations/${id}`);
      setQuotations((prev) => prev.filter((q) => q.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to delete quotation.') };
    }
  }, []);

  /**
   * GET /quotations/:id/pdf or /docx — streams the file and triggers a
   * browser download. `kind` is 'pdf' | 'docx'.
   */
  const downloadFile = useCallback(async (id, kind, filename) => {
    try {
      const response = await axios.get(`${API_URL}/quotations/${id}/${kind}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `quotation.${kind}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, `Failed to download ${kind.toUpperCase()}.`) };
    }
  }, []);

  const value = {
    quotations,
    loading,
    error,
    fetchQuotations,
    getQuotation,
    createQuotation,
    updateQuotation,
    updateStatus,
    removeQuotation,
    downloadFile,
  };

  return (
    <QuotationContext.Provider value={value}>
      {children}
    </QuotationContext.Provider>
  );
}

export function useQuotations() {
  const context = useContext(QuotationContext);
  if (!context) {
    throw new Error('useQuotations must be used within a QuotationProvider');
  }
  return context;
}