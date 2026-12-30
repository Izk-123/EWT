import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const PurchaseOrderContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/* ──────────────────────────────────────────────────────────────────────────
 * Enum mirror — keep in sync with the NestJS backend:
 *   src/purchase-orders/enums/purchase-order-status.enum.ts
 * ────────────────────────────────────────────────────────────────────────── */
export const PURCHASE_ORDER_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  FULFILLED: 'fulfilled',
  CANCELLED: 'cancelled',
};

// Manual transitions allowed by PurchaseOrderService.ALLOWED_TRANSITIONS
export const ALLOWED_STATUS_TRANSITIONS = {
  [PURCHASE_ORDER_STATUS.DRAFT]: [PURCHASE_ORDER_STATUS.SENT, PURCHASE_ORDER_STATUS.CANCELLED],
  [PURCHASE_ORDER_STATUS.SENT]: [PURCHASE_ORDER_STATUS.FULFILLED, PURCHASE_ORDER_STATUS.CANCELLED],
  [PURCHASE_ORDER_STATUS.FULFILLED]: [],
  [PURCHASE_ORDER_STATUS.CANCELLED]: [],
};

const STATUS_META = {
  [PURCHASE_ORDER_STATUS.DRAFT]: { label: 'Draft', bg: 'var(--color-slate-100)', color: 'var(--color-slate-600)' },
  [PURCHASE_ORDER_STATUS.SENT]: { label: 'Sent', bg: '#dbeafe', color: '#1d4ed8' },
  [PURCHASE_ORDER_STATUS.FULFILLED]: { label: 'Fulfilled', bg: '#dcfce7', color: '#15803d' },
  [PURCHASE_ORDER_STATUS.CANCELLED]: { label: 'Cancelled', bg: '#fee2e2', color: '#b91c1c' },
};

const STATUS_VERB = {
  sent: 'Mark as Sent',
  fulfilled: 'Mark as Fulfilled',
  cancelled: 'Cancel',
};

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export function PurchaseOrderProvider({ children }) {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * GET /purchase-orders?status= — list, scoped server-side to the caller's role.
   * Only ADMIN and TRANSLATOR roles have access.
   */
  const fetchPurchaseOrders = useCallback(async (status) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/purchase-orders`, {
        params: status ? { status } : undefined,
      });
      setPurchaseOrders(data);
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load purchase orders.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * GET /purchase-orders/:id — single record.
   */
  const getPurchaseOrder = useCallback(async (id) => {
    try {
      const { data } = await axios.get(`${API_URL}/purchase-orders/${id}`);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to load purchase order.') };
    }
  }, []);

  /**
   * POST /purchase-orders — create a new purchase order.
   */
  const createPurchaseOrder = useCallback(async (dto) => {
    try {
      const { data } = await axios.post(`${API_URL}/purchase-orders`, dto);
      setPurchaseOrders((prev) => [data, ...prev]);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to create purchase order.') };
    }
  }, []);

  /**
   * PUT /purchase-orders/:id — only while status is DRAFT (backend-enforced).
   */
  const updatePurchaseOrder = useCallback(async (id, dto) => {
    try {
      const { data } = await axios.put(`${API_URL}/purchase-orders/${id}`, dto);
      setPurchaseOrders((prev) => prev.map((po) => (po.id === id ? data : po)));
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to update purchase order.') };
    }
  }, []);

  /**
   * PATCH /purchase-orders/:id/status — move through lifecycle.
   */
  const updateStatus = useCallback(async (id, status) => {
    try {
      const { data } = await axios.patch(`${API_URL}/purchase-orders/${id}/status`, { status });
      setPurchaseOrders((prev) => prev.map((po) => (po.id === id ? data : po)));
      return { success: true, data };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to update status.') };
    }
  }, []);

  /**
   * DELETE /purchase-orders/:id — only while status is DRAFT (backend-enforced).
   */
  const removePurchaseOrder = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/purchase-orders/${id}`);
      setPurchaseOrders((prev) => prev.filter((po) => po.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to delete purchase order.') };
    }
  }, []);

  /**
   * GET /purchase-orders/:id/pdf — download PDF.
   */
  const downloadPdf = useCallback(async (id, filename) => {
    try {
      const response = await axios.get(`${API_URL}/purchase-orders/${id}/pdf`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `purchase-order.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to download PDF.') };
    }
  }, []);

  /**
   * GET /purchase-orders/:id/docx — download Word document.
   */
  const downloadDocx = useCallback(async (id, filename) => {
    try {
      const response = await axios.get(`${API_URL}/purchase-orders/${id}/docx`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `purchase-order.docx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      return { success: false, error: extractErrorMessage(err, 'Failed to download Word document.') };
    }
  }, []);

  /**
   * Helper: Get status meta for badges
   */
  const getStatusMeta = useCallback((status) => {
    return STATUS_META[status] || STATUS_META[PURCHASE_ORDER_STATUS.DRAFT];
  }, []);

  /**
   * Helper: Format currency
   */
  const formatMoney = useCallback((amount, currency) => {
    const n = Number(amount) || 0;
    return `${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency || 'MWK'}`.trim();
  }, []);

  /**
   * Helper: Format date
   */
  const formatDate = useCallback((value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  }, []);

  const value = {
    purchaseOrders,
    loading,
    error,
    fetchPurchaseOrders,
    getPurchaseOrder,
    createPurchaseOrder,
    updatePurchaseOrder,
    updateStatus,
    removePurchaseOrder,
    downloadPdf,
    downloadDocx,
    getStatusMeta,
    formatMoney,
    formatDate,
  };

  return (
    <PurchaseOrderContext.Provider value={value}>
      {children}
    </PurchaseOrderContext.Provider>
  );
}

export function usePurchaseOrders() {
  const context = useContext(PurchaseOrderContext);
  if (!context) {
    throw new Error('usePurchaseOrders must be used within a PurchaseOrderProvider');
  }
  return context;
}