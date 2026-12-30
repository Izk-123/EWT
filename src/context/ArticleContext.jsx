import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const ArticleContext = createContext(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export function ArticleProvider({ children }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const fetchArticles = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/articles`, {
        params: {
          page: params.page || currentPage,
          limit: params.limit || limit,
          search: params.search || undefined,
          category: params.category || undefined,
          tag: params.tag || undefined,
          isPublished: params.isPublished !== undefined ? params.isPublished : undefined,
          sortBy: params.sortBy || 'createdAt',
          sortOrder: params.sortOrder || 'DESC',
        },
      });
      
      setArticles(data.items);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      setCurrentPage(data.page);
      setLimit(data.limit);
      
      return { success: true, data };
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load articles.');
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [currentPage, limit]);

  const getArticle = useCallback(async (id) => {
    try {
      const { data } = await axios.get(`${API_URL}/articles/${id}`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load article.') 
      };
    }
  }, []);

  const getArticleBySlug = useCallback(async (slug) => {
    try {
      const { data } = await axios.get(`${API_URL}/articles/slug/${slug}`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load article.') 
      };
    }
  }, []);

  const getCategories = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/articles/categories`);
      return { success: true, data };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to load categories.') 
      };
    }
  }, []);

  const createArticle = useCallback(async (formData) => {
    try {
      let data;
      if (formData instanceof FormData) {
        // Create a new FormData with all values properly set
        const formDataCopy = new FormData();
        let hasIsPublished = false;
        
        for (const [key, value] of formData.entries()) {
          if (key === 'isPublished') {
            hasIsPublished = true;
            const boolVal = value === 'true' || value === true;
            formDataCopy.append(key, boolVal ? 'true' : 'false');
          } else {
            formDataCopy.append(key, value);
          }
        }
        
        // If isPublished wasn't in the form data, add it with default value
        if (!hasIsPublished) {
          formDataCopy.append('isPublished', 'false');
        }
        
        console.log('Creating article with FormData:', [...formDataCopy.entries()]);
        
        const response = await axios.post(`${API_URL}/articles`, formDataCopy, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        data = response.data;
      } else {
        // For JSON, ensure isPublished is a proper boolean
        const payload = {
          ...formData,
          isPublished: formData.isPublished === true || formData.isPublished === 'true'
        };
        
        console.log('Creating article with JSON payload:', payload);
        
        const response = await axios.post(`${API_URL}/articles`, payload);
        data = response.data;
      }
      
      setArticles((prev) => [data, ...prev]);
      setTotal((prev) => prev + 1);
      return { success: true, data };
    } catch (err) {
      console.error('Create article error:', err.response?.data);
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to create article.') 
      };
    }
  }, []);

  const updateArticle = useCallback(async (id, formData) => {
    try {
      let data;
      if (formData instanceof FormData) {
        // Create a new FormData with all values properly set
        const formDataCopy = new FormData();
        let hasIsPublished = false;
        
        for (const [key, value] of formData.entries()) {
          if (key === 'isPublished') {
            hasIsPublished = true;
            const boolVal = value === 'true' || value === true;
            formDataCopy.append(key, boolVal ? 'true' : 'false');
          } else {
            formDataCopy.append(key, value);
          }
        }
        
        // If isPublished wasn't in the form data, add it with default value
        if (!hasIsPublished) {
          formDataCopy.append('isPublished', 'false');
        }
        
        console.log('Updating article with FormData:', [...formDataCopy.entries()]);
        
        const response = await axios.put(`${API_URL}/articles/${id}`, formDataCopy, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        data = response.data;
      } else {
        // For JSON, ensure isPublished is a proper boolean
        const payload = {
          ...formData,
          isPublished: formData.isPublished === true || formData.isPublished === 'true'
        };
        
        console.log('Updating article with JSON payload:', payload);
        
        const response = await axios.put(`${API_URL}/articles/${id}`, payload);
        data = response.data;
      }
      
      setArticles((prev) => prev.map((a) => (a.id === id ? data : a)));
      return { success: true, data };
    } catch (err) {
      console.error('Update article error:', err.response?.data);
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to update article.') 
      };
    }
  }, []);

  const deleteArticle = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/articles/${id}`);
      setArticles((prev) => prev.filter((a) => a.id !== id));
      setTotal((prev) => prev - 1);
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: extractErrorMessage(err, 'Failed to delete article.') 
      };
    }
  }, []);

  const incrementView = useCallback(async (id) => {
    try {
      await axios.post(`${API_URL}/articles/${id}/view`);
      setArticles((prev) => 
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

  const getArticleImage = useCallback((article) => {
    if (article?.featuredImage) {
      return article.featuredImage;
    }
    return 'https://via.placeholder.com/800x400/2a9fa4/ffffff?text=Article';
  }, []);

  const getAuthorName = useCallback((article) => {
    return article?.authorFullName || 
           article?.authorName || 
           `${article?.authorFirstName || ''} ${article?.authorLastName || ''}`.trim() || 
           'Unknown Author';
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

  const value = {
    articles,
    loading,
    error,
    total,
    totalPages,
    currentPage,
    limit,
    fetchArticles,
    getArticle,
    getArticleBySlug,
    getCategories,
    createArticle,
    updateArticle,
    deleteArticle,
    incrementView,
    getArticleImage,
    getAuthorName,
    formatDate,
    setCurrentPage,
    setLimit,
  };

  return (
    <ArticleContext.Provider value={value}>
      {children}
    </ArticleContext.Provider>
  );
}

export function useArticles() {
  const context = useContext(ArticleContext);
  if (!context) {
    throw new Error('useArticles must be used within an ArticleProvider');
  }
  return context;
}