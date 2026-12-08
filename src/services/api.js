import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
    } else if (error.response?.status === 403) {
      toast.error('You do not have permission to perform this action.');
    } else if (error.response?.status === 400) {
    } else {
      toast.error(error.response?.data?.error || 'An unexpected error occurred');
    }
    return Promise.reject(error);
  }
);

// Auth API (already correct)
export const authAPI = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  verifyOtp: (email, otp) => api.post('/api/auth/verify-otp', { email, otp }),
};

// Super Admin API

export const superAdminAPI = {
  createCompany: (data) => api.post('/api/super-admin/companies', data),
  getCompanies: (page = 0, size = 10) => api.get(`/api/super-admin/companies?page=${page}&size=${size}`),
  createCompanyAdmin: (companyId, data) => api.post(`/api/super-admin/companies/${companyId}/admin`, data),
  getAuditLogs: (page = 0, size = 15) => api.get(`/api/super-admin/audit-logs?page=${page}&size=${size}`),
  getStats: () => api.get('/api/super-admin/stats'),
  updateCompany: (id, data) => api.put(`/api/super-admin/companies/${id}`, data),
  deleteCompany: (id) => api.delete(`/api/super-admin/companies/${id}`),
  toggleCompanyStatus: (id) => api.patch(`/api/super-admin/companies/${id}/status`),
  getAllUsers: (page = 0, size = 10) => api.get(`/api/super-admin/users?page=${page}&size=${size}`),
  updateUser: (id, data) => api.put(`/api/super-admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/api/super-admin/users/${id}`),
  getDealStages: () => api.get('/api/super-admin/analytics/deal-stages'),
  getMonthlySales: () => api.get('/api/super-admin/analytics/monthly-sales'),
  getSalesByCompany: () => api.get('/api/super-admin/analytics/sales-by-company'),
  getLeadFunnel: () => api.get('/api/super-admin/analytics/lead-funnel'),
  getUserPerformance: (startDate, endDate) => 
  api.get(`/api/super-admin/user-performance?startDate=${startDate}&endDate=${endDate}`),
  getAchievementRanking: (startDate, endDate) => 
  api.get(`/api/super-admin/achievement-ranking?startDate=${startDate}&endDate=${endDate}`),
};

// Company Admin API 

export const companyAPI = {
  getStats: () => api.get('/api/company/dashboard/stats'),

  getUsers: (page = 0, size = 10) => api.get(`/api/company/users?page=${page}&size=${size}`),
  createUser: (data) => api.post('/api/company/users', data),
  updateUser: (id, data) => api.put(`/api/company/users/${id}`, data),
  deleteUser: (id) => api.delete(`/api/company/users/${id}`),
  toggleUserStatus: (id) => api.patch(`/api/company/users/${id}/status`),
  getRoles: () => api.get('/api/company/users/roles'),
  updateProfile: (data) => api.put('/api/company/users/profile', data),
  getDealStages: () => api.get('/api/super-admin/analytics/deal-stages'),

  getPermissionsForRoles: (roleIds) => api.post('/api/company/users/roles/permissions', { roleIds }),
  getAllPermissions: () => api.get('/api/company/users/permissions'),
  getRolePermissions: (roleId) => api.get(`/api/company/users/roles/${roleId}/permissions`),

  // Leads
  getLeads: (page = 0, size = 10) => api.get(`/api/company/leads?page=${page}&size=${size}`),
  createLead: (data) => api.post('/api/company/leads', data),
  updateLead: (id, data) => api.put(`/api/company/leads/${id}`, data),
  deleteLead: (id) => api.delete(`/api/company/leads/${id}`),
  changeLeadStatus: (id, status) => api.patch(`/api/company/leads/${id}/status?status=${status}`),

  // Deals
  getDeals: (page = 0, size = 10) => api.get(`/api/company/deals?page=${page}&size=${size}`),
  createDeal: (data) => api.post('/api/company/deals', data),
  updateDeal: (id, data) => api.put(`/api/company/deals/${id}`, data),
  deleteDeal: (id) => api.delete(`/api/company/deals/${id}`),
  changeDealStage: (id, stage) => api.patch(`/api/company/deals/${id}/stage?stage=${stage}`),

  // Sales
  getSales: (page = 0, size = 10) => api.get(`/api/company/sales?page=${page}&size=${size}`),
  createSale: (data) => api.post('/api/company/sales', data),
  updateSale: (id, data) => api.put(`/api/company/sales/${id}`, data),
  deleteSale: (id) => api.delete(`/api/company/sales/${id}`),

  // Targets
  getTargets: (page = 0, size = 10) => api.get(`/api/company/targets?page=${page}&size=${size}`),
  createTarget: (data) => api.post('/api/company/targets', data),
  updateTarget: (id, data) => api.put(`/api/company/targets/${id}`, data),
  deleteTarget: (id) => api.delete(`/api/company/targets/${id}`),

  // Reports
  getUserPerformance: (year, month, page = 0, size = 10) =>
    api.get(`/api/company/reports/user-performance?year=${year}&month=${month}&page=${page}&size=${size}`),
  getConversionRates: () => api.get('/api/company/reports/conversion-rates'),
  getSalesSummary: (startDate, endDate) =>
    api.get(`/api/company/reports/sales-summary?startDate=${startDate}&endDate=${endDate}`),
  getAchievementReport: (year, month, page = 0, size = 10) =>
    api.get(`/api/company/reports/achievement-report?year=${year}&month=${month}&page=${page}&size=${size}`),
};

export default api;