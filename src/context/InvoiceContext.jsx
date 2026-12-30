import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const InvoiceContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/* ──────────────────────────────────────────────────────────────────────────
 * Enum mirror — keep in sync with the NestJS backend:
 *   src/invoices/enums/invoice-status.enum.ts
 * ────────────────────────────────────────────────────────────────────────── */
export const INVOICE_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  PARTIALLY_PAID: 'partially_paid',
  OVERDUE: 'overdue',
  PAID: 'paid',
  CANCELLED: 'cancelled',
};

// Manual transitions allowed by InvoiceService.ALLOWED_TRANSITIONS — used
// purely to decide which action buttons to render; PAID / PARTIALLY_PAID
// are reached only via recordPayment(), never offered as a manual choice.
// The backend remains the source of truth and will reject anything else.
export const ALLOWED_STATUS_TRANSITIONS = {
  [INVOICE_STATUS.DRAFT]: [INVOICE_STATUS.SENT, INVOICE_STATUS.CANCELLED],
  [INVOICE_STATUS.SENT]: [INVOICE_STATUS.OVERDUE, INVOICE_STATUS.CANCELLED],
  [INVOICE_STATUS.PARTIALLY_PAID]: [INVOICE_STATUS.OVERDUE, INVOICE_STATUS.CANCELLED],
  [INVOICE_STATUS.OVERDUE]: [INVOICE_STATUS.CANCELLED],
  [INVOICE_STATUS.PAID]: [],
  [INVOICE_STATUS.CANCELLED]: [],
};

// Statuses against which a payment can be recorded.
export const PAYABLE_STATUSES = [INVOICE_STATUS.SENT, INVOICE_STATUS.PARTIALLY_PAID, INVOICE_STATUS.OVERDUE];

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export function InvoiceProvider({ children }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /** GET /invoices?status= — list, scoped server-side to the caller's role. */
  const fetchInvoices = useCallback(async (status) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/invoices`, {
        params: status ? { status } : undefined,
      });
      setInvoices(data);
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load invoices.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  /** GET /invoices/:id */
  const getInvoice = useCallback(async (id) => {
    try {
      const { data } = await axios.get(`${API_URL}/invoices/${id}`);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to load invoice.') };
    }
  }, []);

  /** POST /invoices */
  const createInvoice = useCallback(async (dto) => {
    try {
      const { data } = await axios.post(`${API_URL}/invoices`, dto);
      setInvoices((prev) => [data, ...prev]);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to create invoice.') };
    }
  }, []);

  /** POST /invoices/from-quotation/:quotationId — quotation must be ACCEPTED. */
  const createInvoiceFromQuotation = useCallback(async (quotationId, dto) => {
    try {
      const { data } = await axios.post(`${API_URL}/invoices/from-quotation/${quotationId}`, dto);
      setInvoices((prev) => [data, ...prev]);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to generate invoice from quotation.') };
    }
  }, []);

  /** PUT /invoices/:id — only while status is DRAFT (backend-enforced). */
  const updateInvoice = useCallback(async (id, dto) => {
    try {
      const { data } = await axios.put(`${API_URL}/invoices/${id}`, dto);
      setInvoices((prev) => prev.map((i) => (i.id === id ? data : i)));
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to update invoice.') };
    }
  }, []);

  /** PATCH /invoices/:id/status */
  const updateStatus = useCallback(async (id, status) => {
    try {
      const { data } = await axios.patch(`${API_URL}/invoices/${id}/status`, { status });
      setInvoices((prev) => prev.map((i) => (i.id === id ? data : i)));
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to update status.') };
    }
  }, []);

  /** POST /invoices/:id/payments — auto-updates status to PARTIALLY_PAID / PAID. */
  const recordPayment = useCallback(async (id, amount) => {
    try {
      const { data } = await axios.post(`${API_URL}/invoices/${id}/payments`, { amount });
      setInvoices((prev) => prev.map((i) => (i.id === id ? data : i)));
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to record payment.') };
    }
  }, []);

  /** DELETE /invoices/:id — only while status is DRAFT (backend-enforced). */
  const removeInvoice = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/invoices/${id}`);
      setInvoices((prev) => prev.filter((i) => i.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to delete invoice.') };
    }
  }, []);

  /** GET /invoices/:id/pdf — streams the file and triggers a browser download. */
  const downloadPdf = useCallback(async (id, filename) => {
    try {
      const response = await axios.get(`${API_URL}/invoices/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `invoice.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to download PDF.') };
    }
  }, []);

  const value = {
    invoices,
    loading,
    error,
    fetchInvoices,
    getInvoice,
    createInvoice,
    createInvoiceFromQuotation,
    updateInvoice,
    updateStatus,
    recordPayment,
    removeInvoice,
    downloadPdf,
  };

  return (
    <InvoiceContext.Provider value={value}>
      {children}
    </InvoiceContext.Provider>
  );
}

export function useInvoices() {
  const context = useContext(InvoiceContext);
  if (!context) {
    throw new Error('useInvoices must be used within an InvoiceProvider');
  }
  return context;
}