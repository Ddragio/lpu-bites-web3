/* ===== LPU Bites — Global Store (Zustand) ===== */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Outlet, Review, Notification, PendingAIScore } from '../types';
import { outlets as mockOutlets, reviews as mockReviews, notifications as mockNotifications, pendingScores as mockPending, mockCurrentUser } from '../data';

interface AppState {
  /* Auth */
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: string) => void;
  logout: () => void;
  setUser: (u: User) => void;

  /* Outlets */
  outlets: Outlet[];
  selectedOutlet: Outlet | null;
  setSelectedOutlet: (o: Outlet | null) => void;
  toggleFavorite: (outletId: string) => void;

  /* Reviews */
  reviews: Review[];
  addReview: (r: Review) => void;

  /* Notifications */
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  unreadCount: () => number;

  /* Admin */
  pendingScores: PendingAIScore[];
  approveScore: (id: string) => void;
  rejectScore: (id: string) => void;

  /* UI */
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  mapFilters: { zone: string; scoreRange: [number, number]; openNow: boolean };
  setMapFilters: (f: Partial<AppState['mapFilters']>) => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  /* AI */
  aiScanning: boolean;
  setAiScanning: (v: boolean) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
  /* Auth */
  user: null,
  isAuthenticated: false,
  login: (_email: string, _password: string, role: string) => {
    const user = { ...mockCurrentUser, role: role as User['role'] };
    set({ user, isAuthenticated: true });
  },
  logout: () => set({ user: null, isAuthenticated: false }),
  setUser: (u) => set({ user: u }),

  /* Outlets */
  outlets: mockOutlets,
  selectedOutlet: null,
  setSelectedOutlet: (o) => set({ selectedOutlet: o }),
  toggleFavorite: (outletId) => {
    const { user } = get();
    if (!user) return;
    const favs = user.favoriteOutlets.includes(outletId)
      ? user.favoriteOutlets.filter(id => id !== outletId)
      : [...user.favoriteOutlets, outletId];
    set({ user: { ...user, favoriteOutlets: favs } });
  },

  /* Reviews */
  reviews: mockReviews,
  addReview: (r) => set(s => ({ reviews: [r, ...s.reviews] })),

  /* Notifications */
  notifications: mockNotifications,
  markNotificationRead: (id) => set(s => ({
    notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n)
  })),
  unreadCount: () => get().notifications.filter(n => !n.read).length,

  /* Admin */
  pendingScores: mockPending,
  approveScore: (id) => set(s => ({
    pendingScores: s.pendingScores.map(p => p.id === id ? { ...p, status: 'approved' as const } : p)
  })),
  rejectScore: (id) => set(s => ({
    pendingScores: s.pendingScores.map(p => p.id === id ? { ...p, status: 'rejected' as const } : p)
  })),

  /* UI */
  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),
  mapFilters: { zone: '', scoreRange: [0, 100], openNow: false },
  setMapFilters: (f) => set(s => ({ mapFilters: { ...s.mapFilters, ...f } })),
  sidebarOpen: false,
  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),

  /* AI */
  aiScanning: false,
  setAiScanning: (v) => set({ aiScanning: v }),
    }),
    {
      name: 'lpu-bites-storage',
      version: 3,
      partialize: (state) => ({
        pendingScores: state.pendingScores,
        notifications: state.notifications,
        user: state.user,
        isAuthenticated: state.isAuthenticated
      }),
      migrate: (persistedState: any, version: number) => {
        if (version < 2) {
          // Clear stale data from v1 that had old outlet names
          return {
            ...persistedState,
            pendingScores: mockPending,
            notifications: mockNotifications,
          };
        }
        return persistedState as any;
      },
    }
  )
);
