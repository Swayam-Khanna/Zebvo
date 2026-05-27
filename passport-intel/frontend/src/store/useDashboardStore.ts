import { create } from 'zustand';
import axios from 'axios';

const API_BASE = 'http://localhost:3000';

interface DashboardState {
  posts: any[];
  meta: any;
  analytics: any;
  clusters: any[];
  loading: boolean;
  activeTab: 'dashboard' | 'feed' | 'clusters';
  search: string;
  platform: string;
  category: string;
  sentiment: string;
  language: string;
  showSpam: boolean;
  page: number;

  setSearch: (search: string) => void;
  setPlatform: (platform: string) => void;
  setCategory: (category: string) => void;
  setSentiment: (sentiment: string) => void;
  setLanguage: (language: string) => void;
  setShowSpam: (showSpam: boolean) => void;
  setPage: (page: number) => void;
  setActiveTab: (tab: 'dashboard' | 'feed' | 'clusters') => void;

  fetchPosts: () => Promise<void>;
  fetchAnalytics: () => Promise<void>;
  fetchClusters: () => Promise<void>;
  triggerScrape: (platform: string) => Promise<string>;
  translatePost: (postId: string, lang: string) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  posts: [],
  meta: { total: 0, page: 1, limit: 10, totalPages: 1 },
  analytics: null,
  clusters: [],
  loading: false,
  activeTab: 'dashboard',
  search: '',
  platform: '',
  category: '',
  sentiment: '',
  language: '',
  showSpam: false,
  page: 1,

  setSearch: (search) => { set({ search, page: 1 }); get().fetchPosts(); },
  setPlatform: (platform) => { set({ platform, page: 1 }); get().fetchPosts(); },
  setCategory: (category) => { set({ category, page: 1 }); get().fetchPosts(); },
  setSentiment: (sentiment) => { set({ sentiment, page: 1 }); get().fetchPosts(); },
  setLanguage: (language) => { set({ language, page: 1 }); get().fetchPosts(); },
  setShowSpam: (showSpam) => { set({ showSpam, page: 1 }); get().fetchPosts(); },
  setPage: (page) => { set({ page }); get().fetchPosts(); },
  setActiveTab: (activeTab) => set({ activeTab }),

  fetchPosts: async () => {
    set({ loading: true });
    try {
      const { search, platform, category, sentiment, language, showSpam, page } = get();
      const res = await axios.get(`${API_BASE}/posts`, {
        params: { page, limit: 10, search, platform, category, sentiment, language, showSpam },
      });
      set({ posts: res.data.posts, meta: res.data.meta });
    } catch (e) {
      console.error('Error fetching posts', e);
    } finally {
      set({ loading: false });
    }
  },

  fetchAnalytics: async () => {
    try {
      const res = await axios.get(`${API_BASE}/posts/analytics`);
      set({ analytics: res.data });
    } catch (e) {
      console.error('Error fetching analytics', e);
    }
  },

  fetchClusters: async () => {
    set({ loading: true });
    try {
      const res = await axios.get(`${API_BASE}/clusters`);
      set({ clusters: res.data });
    } catch (e) {
      console.error('Error fetching clusters', e);
    } finally {
      set({ loading: false });
    }
  },

  triggerScrape: async (platform) => {
    try {
      const res = await axios.post(`${API_BASE}/scrape/start`, { platform });
      setTimeout(() => {
        get().fetchPosts();
        get().fetchAnalytics();
      }, 5000); // refresh after 5s
      return res.data.jobId;
    } catch (e) {
      console.error('Error triggering scrape', e);
      throw e;
    }
  },

  translatePost: async (postId, lang) => {
    try {
      const res = await axios.post(`${API_BASE}/posts/${postId}/translate`, { targetLanguage: lang });
      set((state) => ({
        posts: state.posts.map((p) => (p.id === postId ? res.data : p)),
      }));
    } catch (e) {
      console.error('Error translating post', e);
    }
  },
}));
