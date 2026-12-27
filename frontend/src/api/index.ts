import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/authStore';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: any) => void; reject: (e: any) => void }> = [];

const processQueue = (error: any, token: string | null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as any;

    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      const { refreshToken, setTokens, logout } = useAuthStore.getState();

      if (!refreshToken) {
        logout();
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${BASE_URL}/api/v1/auth/refresh`, { refreshToken });
        setTokens(data.accessToken, data.refreshToken);
        processQueue(null, data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (err) {
        processQueue(err, null);
        logout();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  register: (data: any) => api.post('/api/v1/auth/register', data),
  login: (data: any) => api.post('/api/v1/auth/login', data),
  logout: (refreshToken: string) => api.post('/api/v1/auth/logout', { refreshToken }),
  forgotPassword: (email: string) => api.post('/api/v1/auth/forgot-password', { email }),
  resetPassword: (token: string, newPassword: string) =>
    api.post('/api/v1/auth/reset-password', { token, newPassword }),
  verifyEmail: (token: string) => api.post('/api/v1/auth/verify-email', { token }),
  me: () => api.get('/api/v1/auth/me'),
};

// ── Users ─────────────────────────────────────────────────────
export const usersApi = {
  getAll: (params?: any) => api.get('/api/v1/users', { params }),
  getMe: () => api.get('/api/v1/users/me'),
  getById: (id: string) => api.get(`/api/v1/users/${id}`),
  updateMe: (data: any) => api.put('/api/v1/users/me', data),
  update: (id: string, data: any) => api.put(`/api/v1/users/${id}`, data),
  delete: (id: string) => api.delete(`/api/v1/users/${id}`),
};

// ── Organizations ─────────────────────────────────────────────
export const orgsApi = {
  getCurrent: () => api.get('/api/v1/organizations/current'),
  updateCurrent: (data: any) => api.put('/api/v1/organizations/current', data),
  getMembers: () => api.get('/api/v1/organizations/current/members'),
};

// ── RBAC ──────────────────────────────────────────────────────
export const rbacApi = {
  getRoles: () => api.get('/api/v1/rbac/roles'),
  createRole: (data: any) => api.post('/api/v1/rbac/roles', data),
  updateRole: (id: string, data: any) => api.put(`/api/v1/rbac/roles/${id}`, data),
  deleteRole: (id: string) => api.delete(`/api/v1/rbac/roles/${id}`),
  assignPermissions: (roleId: string, permissionIds: string[]) =>
    api.put(`/api/v1/rbac/roles/${roleId}/permissions`, { permissionIds }),
  getPermissions: () => api.get('/api/v1/rbac/permissions'),
};

// ── Notifications ─────────────────────────────────────────────
export const notificationsApi = {
  getUnread: () => api.get('/api/v1/notifications'),
  markRead: (id: string) => api.put(`/api/v1/notifications/${id}/read`),
};

// ── Settings ──────────────────────────────────────────────────
export const settingsApi = {
  getAll: () => api.get('/api/v1/settings'),
  getGroup: (name: string) => api.get('/api/v1/settings/group', { params: { name } }),
  setBulk: (settings: { key: string; value: any; group?: string }[]) =>
    api.put('/api/v1/settings', { settings }),
};

// ── Activity Logs ─────────────────────────────────────────────
export const activityApi = {
  getLogs: (params?: any) => api.get('/api/v1/activity-logs', { params }),
};

// ── Search ────────────────────────────────────────────────────
export const searchApi = {
  search: (q: string, modules?: string) =>
    api.get('/api/v1/search', { params: { q, modules } }),
};

// ── Documents ─────────────────────────────────────────────────
export const documentsApi = {
  getDashboard: () => api.get('/api/v1/documents/dashboard'),
  getAll: (params?: any) => api.get('/api/v1/documents', { params }),
  getById: (id: string) => api.get(`/api/v1/documents/${id}`),
  create: (data: any) => api.post('/api/v1/documents', data),
  update: (id: string, data: any) => api.put(`/api/v1/documents/${id}`, data),
  updateStatus: (id: string, data: any) => api.patch(`/api/v1/documents/${id}/status`, data),
  move: (id: string, folderId?: string) => api.patch(`/api/v1/documents/${id}/move`, { folderId }),
  copy: (id: string) => api.post(`/api/v1/documents/${id}/copy`),
  archive: (id: string) => api.patch(`/api/v1/documents/${id}/archive`),
  restore: (id: string) => api.patch(`/api/v1/documents/${id}/restore`),
  delete: (id: string) => api.delete(`/api/v1/documents/${id}`),
  trackDownload: (id: string) => api.post(`/api/v1/documents/${id}/download`),
  getVersions: (id: string) => api.get(`/api/v1/documents/${id}/versions`),
  restoreVersion: (id: string, versionId: string) =>
    api.post(`/api/v1/documents/${id}/versions/${versionId}/restore`),
  getFolders: (parentId?: string) => api.get('/api/v1/documents/folders', { params: { parentId } }),
  getFolderTree: () => api.get('/api/v1/documents/folders/tree'),
  createFolder: (data: any) => api.post('/api/v1/documents/folders', data),
  updateFolder: (id: string, data: any) => api.put(`/api/v1/documents/folders/${id}`, data),
  deleteFolder: (id: string) => api.delete(`/api/v1/documents/folders/${id}`),
};

// ── Team Members ──────────────────────────────────────────────
export const teamMembersApi = {
  getAll: (params?: Record<string, any>) => api.get('/api/v1/team-members', { params }),
  getById: (id: string) => api.get(`/api/v1/team-members/${id}`),
  create: (data: any) => api.post('/api/v1/team-members', data),
  update: (id: string, data: any) => api.put(`/api/v1/team-members/${id}`, data),
  delete: (id: string) => api.delete(`/api/v1/team-members/${id}`),
  hardDelete: (id: string) => api.delete(`/api/v1/team-members/${id}/hard`),
  getDepartments: () => api.get('/api/v1/team-members/departments'),
  uploadProfilePhoto: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/api/v1/team-members/${id}/profile-photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getDashboardCount: () => api.get('/api/v1/team-members/dashboard/count'),
};

// ── Interns ───────────────────────────────────────────────────
export const internsApi = {
  getDashboardStats: () => api.get('/api/v1/interns/dashboard/stats'),
  getAll: () => api.get('/api/v1/interns'),
  getById: (id: string) => api.get(`/api/v1/interns/${id}`),
  create: (data: any) => api.post('/api/v1/interns', data),
  update: (id: string, data: any) => api.put(`/api/v1/interns/${id}`, data),
  delete: (id: string) => api.delete(`/api/v1/interns/${id}`),
};

// ── Tasks ─────────────────────────────────────────────────────
export const tasksApi = {
  getAll: () => api.get('/api/v1/tasks'),
  getById: (id: string) => api.get(`/api/v1/tasks/${id}`),
  create: (data: any) => api.post('/api/v1/tasks', data),
  update: (id: string, data: any) => api.put(`/api/v1/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/api/v1/tasks/${id}`),
};

// ── Audits ────────────────────────────────────────────────────
export const auditsApi = {
  getAll: (params?: any) => api.get('/api/v1/audits', { params }),
  getById: (id: string) => api.get(`/api/v1/audits/${id}`),
  create: (data: any) => api.post('/api/v1/audits', data),
  update: (id: string, data: any) => api.put(`/api/v1/audits/${id}`, data),
  delete: (id: string) => api.delete(`/api/v1/audits/${id}`),
  restore: (id: string) => api.post(`/api/v1/audits/${id}/restore`),
  getStats: () => api.get('/api/v1/audits/dashboard/stats'),
  export: (params?: any) => api.get('/api/v1/audits/export', { params, responseType: 'blob' }),
  
  // Findings
  getFindings: (auditId: string) => api.get(`/api/v1/audits/${auditId}/findings`),
  createFinding: (auditId: string, data: any) => api.post(`/api/v1/audits/${auditId}/findings`, data),
  updateFinding: (auditId: string, findingId: string, data: any) => api.put(`/api/v1/audits/${auditId}/findings/${findingId}`, data),
  deleteFinding: (auditId: string, findingId: string) => api.delete(`/api/v1/audits/${auditId}/findings/${findingId}`),
  restoreFinding: (auditId: string, findingId: string) => api.post(`/api/v1/audits/${auditId}/findings/${findingId}/restore`),
};

// ── Dashboard ─────────────────────────────────────────────────
export const dashboardApi = {
  getSummary: () => api.get('/api/v1/dashboard/summary'),
};

// ── Compliance ────────────────────────────────────────────────
export const complianceApi = {
  getFrameworks: (params?: any) => api.get('/api/v1/compliance/frameworks', { params }),
  getFramework: (id: string) => api.get(`/api/v1/compliance/frameworks/${id}`),
  createFramework: (data: any) => api.post('/api/v1/compliance/frameworks', data),
  updateFramework: (id: string, data: any) => api.put(`/api/v1/compliance/frameworks/${id}`, data),
  deleteFramework: (id: string) => api.delete(`/api/v1/compliance/frameworks/${id}`),

  getRequirements: (params?: any) => api.get('/api/v1/compliance/requirements', { params }),
  createRequirement: (data: any) => api.post('/api/v1/compliance/requirements', data),
  updateRequirement: (id: string, data: any) => api.put(`/api/v1/compliance/requirements/${id}`, data),
  deleteRequirement: (id: string) => api.delete(`/api/v1/compliance/requirements/${id}`),

  getControls: (params?: any) => api.get('/api/v1/compliance/controls', { params }),
  createControl: (data: any) => api.post('/api/v1/compliance/controls', data),
  updateControl: (id: string, data: any) => api.put(`/api/v1/compliance/controls/${id}`, data),
  deleteControl: (id: string) => api.delete(`/api/v1/compliance/controls/${id}`),
};

