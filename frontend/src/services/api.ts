/* ===== LPU Bites — API Service Layer ===== */
import axios from 'axios';
import type { Outlet, Review, AIScoreResult, User } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lpu_bites_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* ===== Auth Service ===== */
export const authService = {
  login: async (email: string, password: string) =>
    api.post<{ user: User; token: string }>('/auth/login', { email, password }),

  register: async (data: { name: string; email: string; password: string; role: string }) =>
    api.post<{ user: User; token: string }>('/auth/register', data),

  getProfile: async () => api.get<User>('/auth/me'),
};

/* ===== Outlet Service ===== */
export const outletService = {
  getAll: async () => api.get<Outlet[]>('/outlets'),
  getById: async (id: string) => api.get<Outlet>(`/outlets/${id}`),
  update: async (id: string, data: Partial<Outlet>) => api.put<Outlet>(`/outlets/${id}`, data),
  uploadPhoto: async (id: string, file: File) => {
    const form = new FormData();
    form.append('photo', file);
    return api.post<{ url: string }>(`/outlets/${id}/photos`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

/* ===== Review Service ===== */
export const reviewService = {
  getByOutlet: async (outletId: string) => api.get<Review[]>(`/reviews/outlet/${outletId}`),
  create: async (data: Omit<Review, 'id' | 'createdAt'>) => api.post<Review>('/reviews', data),
  update: async (id: string, data: Partial<Review>) => api.put<Review>(`/reviews/${id}`, data),
  replyAsVendor: async (id: string, reply: string) => api.post(`/reviews/${id}/reply`, { reply }),
};

/* ===== AI Service ===== */
export const analyzeHygiene = async (files: File[]): Promise<any> => {
  const formData = new FormData();
  files.forEach(file => formData.append('photos', file));

  const response = await fetch('http://localhost:5000/api/hygiene/analyze', {
    method: 'POST',
    body: formData
  });

  if (!response.ok) throw new Error('Analysis failed');
  return await response.json();
};

/* ===== Admin Service ===== */
export const adminService = {
  getStats: async () => api.get('/admin/stats'),
  getPendingScores: async () => api.get('/admin/pending-scores'),
  approveScore: async (id: string) => api.post(`/admin/scores/${id}/approve`),
  rejectScore: async (id: string) => api.post(`/admin/scores/${id}/reject`),
  flagOutlet: async (outletId: string, reason: string) => api.post(`/admin/outlets/${outletId}/flag`, { reason }),
  getAuditLog: async () => api.get('/admin/audit-log'),
};

export default api;
