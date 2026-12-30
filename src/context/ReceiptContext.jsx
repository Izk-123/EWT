import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const ReceiptContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/* ──────────────────────────────────────────────────────────────────────────
 * Enum mirror — keep in sync with the NestJS backend:
 *   src/receipts/enums/receipt-status.enum.ts
 * ────────────────────────────────────────────────────────────────────────── */
export const RECEIPT_STATUS = {
  DRAFT: 'draft',
  ISSUED: 'issued',
  // CANCELLED: 'cancelled', // Add if needed
};

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export function ReceiptProvider({ children }) {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /** GET /receipts — list all receipts (scoped to user role) */
  const fetchReceipts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/receipts`);
      setReceipts(data);
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load receipts.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  /** GET /receipts/:id — get a single receipt by ID */
  const getReceipt = useCallback(async (id) => {
    try {
      const { data } = await axios.get(`${API_URL}/receipts/${id}`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load receipt.') 
      };
    }
  }, []);

  /** GET /receipts/by-invoice/:invoiceId — get all receipts for an invoice */
  const getReceiptsByInvoice = useCallback(async (invoiceId) => {
    try {
      const { data } = await axios.get(`${API_URL}/receipts/by-invoice/${invoiceId}`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load receipts for invoice.') 
      };
    }
  }, []);

  /** POST /receipts — create a receipt from scratch */
  const createReceipt = useCallback(async (dto) => {
    try {
      const { data } = await axios.post(`${API_URL}/receipts`, dto);
      setReceipts((prev) => [data, ...prev]);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to create receipt.') 
      };
    }
  }, []);

  /** PUT /receipts/:id — update a receipt */
  const updateReceipt = useCallback(async (id, dto) => {
    try {
      const { data } = await axios.put(`${API_URL}/receipts/${id}`, dto);
      setReceipts((prev) => prev.map((r) => (r.id === id ? data : r)));
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to update receipt.') 
      };
    }
  }, []);

  /** DELETE /receipts/:id — delete a receipt (Admin only) */
  const deleteReceipt = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/receipts/${id}`);
      setReceipts((prev) => prev.filter((r) => r.id !== id));
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to delete receipt.') 
      };
    }
  }, []);

  /** GET /receipts/:id/pdf — download receipt as PDF */
  const downloadReceiptPdf = useCallback(async (id, filename) => {
    try {
      const response = await axios.get(`${API_URL}/receipts/${id}/pdf`, { 
        responseType: 'blob' 
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `receipt-${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to download receipt PDF.') 
      };
    }
  }, []);

  /** GET /receipts/:id/docx — download receipt as Word document */
  const downloadReceiptDocx = useCallback(async (id, filename) => {
    try {
      const response = await axios.get(`${API_URL}/receipts/${id}/docx`, { 
        responseType: 'blob' 
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `receipt-${id}.docx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to download receipt Word document.') 
      };
    }
  }, []);

  /** Helper: Get status display label */
  const getStatusDisplay = useCallback((status) => {
    const map = {
      [RECEIPT_STATUS.DRAFT]: 'Draft',
      [RECEIPT_STATUS.ISSUED]: 'Issued',
    };
    return map[status] || status || 'Unknown';
  }, []);

  /** Helper: Get status badge color */
  const getStatusColor = useCallback((status) => {
    const map = {
      [RECEIPT_STATUS.DRAFT]: 'gray',
      [RECEIPT_STATUS.ISSUED]: 'green',
    };
    return map[status] || 'gray';
  }, []);

  /** Helper: Format currency */
  const formatCurrency = useCallback((amount, currency = 'MWK') => {
    if (amount === null || amount === undefined) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'MWK',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }, []);

  /** Helper: Format date */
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
    receipts,
    loading,
    error,
    fetchReceipts,
    getReceipt,
    getReceiptsByInvoice,
    createReceipt,
    updateReceipt,
    deleteReceipt,
    downloadReceiptPdf,
    downloadReceiptDocx,
    getStatusDisplay,
    getStatusColor,
    formatCurrency,
    formatDate,
  };

  return (
    <ReceiptContext.Provider value={value}>
      {children}
    </ReceiptContext.Provider>
  );
}

export function useReceipts() {
  const context = useContext(ReceiptContext);
  if (!context) {
    throw new Error('useReceipts must be used within a ReceiptProvider');
  }
  return context;
}