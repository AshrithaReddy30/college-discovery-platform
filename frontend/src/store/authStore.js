import { create } from 'zustand';
import api from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('cdp_user')) || null,
  token: localStorage.getItem('cdp_token') || null,
  isAuthenticated: !!localStorage.getItem('cdp_token'),
  loading: false,
  error: null,
  savedBookmarks: [], // Array of College objects from populating
  savedComparisons: [], // Array of saved comparison setups

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user } = res.data.data;
      localStorage.setItem('cdp_token', token);
      localStorage.setItem('cdp_user', JSON.stringify(user));
      set({ token, user, isAuthenticated: true, loading: false });
      await get().fetchSavedData();
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error || 'Login failed. Please try again.';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },

  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/register', { name, email, password });
      const { token, user } = res.data.data;
      localStorage.setItem('cdp_token', token);
      localStorage.setItem('cdp_user', JSON.stringify(user));
      set({ token, user, isAuthenticated: true, loading: false });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error || 'Registration failed. Please try again.';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },

  logout: () => {
    localStorage.removeItem('cdp_token');
    localStorage.removeItem('cdp_user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      savedBookmarks: [],
      savedComparisons: []
    });
  },

  fetchSavedData: async () => {
    if (!get().isAuthenticated) return;
    try {
      const res = await api.get('/saved');
      set({
        savedBookmarks: res.data.data.bookmarks || [],
        savedComparisons: res.data.data.savedComparisons || []
      });
    } catch (err) {
      console.error('Failed to fetch saved items:', err.message);
    }
  },

  toggleBookmark: async (collegeId) => {
    if (!get().isAuthenticated) {
      return { success: false, error: 'Please log in to bookmark colleges' };
    }
    const isBookmarked = get().savedBookmarks.some(c => c._id === collegeId);
    try {
      if (isBookmarked) {
        await api.delete(`/saved/bookmarks/${collegeId}`);
        // Remove locally
        set({
          savedBookmarks: get().savedBookmarks.filter(c => c._id !== collegeId)
        });
      } else {
        await api.post(`/saved/bookmarks/${collegeId}`);
        // Refresh full populated bookmarks
        await get().fetchSavedData();
      }
      return { success: true, isBookmarked: !isBookmarked };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Failed to update bookmark' };
    }
  },

  saveComparisonSetup: async (name, collegeIds) => {
    if (!get().isAuthenticated) {
      return { success: false, error: 'Please log in to save comparisons' };
    }
    try {
      const res = await api.post('/saved/comparisons', { name, colleges: collegeIds });
      set({ savedComparisons: res.data.data });
      // Fetch full comparison details
      await get().fetchSavedData();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Failed to save comparison' };
    }
  },

  deleteComparisonSetup: async (comparisonId) => {
    if (!get().isAuthenticated) return;
    try {
      await api.delete(`/saved/comparisons/${comparisonId}`);
      set({
        savedComparisons: get().savedComparisons.filter(c => c._id !== comparisonId)
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Failed to delete comparison' };
    }
  }
}));
