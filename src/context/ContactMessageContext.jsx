import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const ContactMessageContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export const CONTACT_STATUS = {
  PENDING: 'pending',
  READ: 'read',
  REPLIED: 'replied',
  ARCHIVED: 'archived',
};

export function ContactMessageProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    read: 0,
    replied: 0,
    archived: 0,
  });

  const getToken = useCallback(() => {
    return localStorage.getItem('accessToken');
  }, []);

  const sendMessage = useCallback(async (data) => {
    try {
      const response = await axios.post(`${API_URL}/contact-messages`, data);
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to send message. Please try again.'),
      };
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const response = await axios.get(`${API_URL}/contact-messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(response.data || []);
      return { success: true, data: response.data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load messages.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  const fetchStats = useCallback(async () => {
    try {
      const token = getToken();
      const response = await axios.get(`${API_URL}/contact-messages/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to load stats.'),
      };
    }
  }, [getToken]);

  const getMessage = useCallback(async (id) => {
    try {
      const token = getToken();
      const response = await axios.get(`${API_URL}/contact-messages/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to load message.'),
      };
    }
  }, [getToken]);

  const updateMessage = useCallback(async (id, data) => {
    try {
      const token = getToken();
      const response = await axios.put(`${API_URL}/contact-messages/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages((prev) => prev.map((m) => (m.id === id ? response.data : m)));
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to update message.'),
      };
    }
  }, [getToken]);

  const deleteMessage = useCallback(async (id) => {
    try {
      const token = getToken();
      await axios.delete(`${API_URL}/contact-messages/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages((prev) => prev.filter((m) => m.id !== id));
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: extractErrorMessage(err, 'Failed to delete message.'),
      };
    }
  }, [getToken]);

  const markAsRead = useCallback(async (id) => {
    return await updateMessage(id, { status: CONTACT_STATUS.READ });
  }, [updateMessage]);

  const markAsReplied = useCallback(async (id) => {
    return await updateMessage(id, { status: CONTACT_STATUS.REPLIED });
  }, [updateMessage]);

  const archiveMessage = useCallback(async (id) => {
    return await updateMessage(id, { status: CONTACT_STATUS.ARCHIVED });
  }, [updateMessage]);

  const getPendingCount = useCallback(() => {
    return messages.filter((m) => m.status === CONTACT_STATUS.PENDING).length;
  }, [messages]);

  const getUnreadCount = useCallback(() => {
    return messages.filter((m) => m.status === CONTACT_STATUS.PENDING || m.status === CONTACT_STATUS.READ).length;
  }, [messages]);

  const value = {
    messages,
    loading,
    error,
    stats,
    sendMessage,
    fetchMessages,
    fetchStats,
    getMessage,
    updateMessage,
    deleteMessage,
    markAsRead,
    markAsReplied,
    archiveMessage,
    getPendingCount,
    getUnreadCount,
  };

  return (
    <ContactMessageContext.Provider value={value}>
      {children}
    </ContactMessageContext.Provider>
  );
}

export function useContactMessages() {
  const context = useContext(ContactMessageContext);
  if (!context) {
    throw new Error('useContactMessages must be used within a ContactMessageProvider');
  }
  return context;
}
