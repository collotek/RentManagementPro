import axios from 'axios';
import { config } from '../config/config';

// Version: 1.1 - Fixed API endpoint issues

// API Configuration
const API_BASE_URL = 'http://localhost:5006';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor (temporarily simplified to prevent auto-logout)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Temporarily disable all automatic logout behavior
    // Just return the error without any token refresh or logout logic
    return Promise.reject(error);
  }
);

// API Endpoints
export const API_ENDPOINTS = {
  // Existing endpoints
  PROPERTIES: '/api/Properties',
  PROPERTIES_SUMMARY: '/api/Properties/summary',
  PROPERTIES_SEARCH: '/api/Properties/search',
  TENANTS: '/api/Tenants',
  TENANTS_SUMMARY: '/api/Tenants/summary',
  TENANTS_SEARCH: '/api/Tenants/search',
  PAYMENTS: '/api/Payments',
  PAYMENTS_SUMMARY: '/api/Payments/summary',
  PAYMENTS_SEARCH: '/api/Payments/search',
  MAINTENANCE: '/api/Maintenance',
  MAINTENANCE_SUMMARY: '/api/Maintenance/summary',
  MAINTENANCE_SEARCH: '/api/Maintenance/search',
  DOCUMENTS: '/api/Documents',
  DOCUMENTS_SUMMARY: '/api/Documents/summary',
  DOCUMENTS_SEARCH: '/api/Documents/search',
  LEASES: '/api/Leases',
  LEASES_SUMMARY: '/api/Leases/summary',
  LEASES_ACTIVE: '/api/Leases/active',
  LEASES_EXPIRING_SOON: '/api/Leases/expiring-soon',
  LEASES_SEARCH: '/api/Leases/search',
  UNITS: '/api/Units',
  UNITS_SUMMARY: '/api/Units/summary',
  UNITS_BY_PROPERTY: '/api/Units/by-property',
  UNITS_SEARCH: '/api/Units/search',
  HEALTH: '/api/health',
  
  // Reports endpoints
  REPORTS: '/api/Reports',
  REPORTS_FINANCIAL_SUMMARY: '/api/SimpleReports/financial-summary',
  REPORTS_MONTHLY_REVENUE: '/api/SimpleReports/monthly-revenue',
  REPORTS_PROPERTY_PERFORMANCE: '/api/SimpleReports/property-performance',
  REPORTS_TENANT_ANALYTICS: '/api/SimpleReports/tenant-analytics',
  REPORTS_MAINTENANCE_ANALYTICS: '/api/SimpleReports/maintenance-analytics',
  REPORTS_OCCUPANCY_TRENDS: '/api/SimpleReports/occupancy-trends',
  REPORTS_EXPENSE_BREAKDOWN: '/api/SimpleReports/expense-breakdown',
  REPORTS_EXPORT: '/api/Reports/export',
  
  // Calendar endpoints
  CALENDAR: '/api/Calendar',
  CALENDAR_EVENTS: '/api/Calendar/events',
  CALENDAR_UPCOMING: '/api/Calendar/upcoming',
  CALENDAR_STATISTICS: '/api/Calendar/statistics',
  
  // Messages endpoints
  MESSAGES: '/api/Messages',
  MESSAGES_CONVERSATIONS: '/api/Messages/conversations',
  MESSAGES_BULK: '/api/Messages/bulk',
  MESSAGES_MARK_ALL_READ: '/api/Messages/mark-all-read',
  MESSAGES_STATISTICS: '/api/Messages/statistics',
  MESSAGES_CONVERSATION_THREAD: '/api/Messages/conversation-thread',
  
  // Notifications endpoints
  NOTIFICATIONS: '/api/Notifications',
  NOTIFICATIONS_SYSTEM_ALERTS: '/api/Notifications/system-alerts',
  NOTIFICATIONS_GENERATE: '/api/Notifications/generate-system-notifications',
  NOTIFICATIONS_MARK_READ: '/api/Notifications/mark-read',
  NOTIFICATIONS_MARK_ALL_READ: '/api/Notifications/mark-all-read',
  NOTIFICATIONS_STATISTICS: '/api/Notifications/statistics',
  
  // Authentication endpoints
  AUTH: '/api/Auth',
  AUTH_LOGIN: '/api/Auth/login',
  AUTH_REGISTER: '/api/Auth/register',
  AUTH_REFRESH: '/api/Auth/refresh-token',
  AUTH_CHANGE_PASSWORD: '/api/Auth/change-password',
  AUTH_FORGOT_PASSWORD: '/api/Auth/forgot-password',
  AUTH_RESET_PASSWORD: '/api/Auth/reset-password',
  AUTH_VERIFY_EMAIL: '/api/Auth/verify-email',
  AUTH_CHECK_EMAIL: '/api/Auth/check-email',
  AUTH_VALIDATE_TOKEN: '/api/Auth/validate-token',
  AUTH_LOGOUT: '/api/Auth/logout',
  AUTH_HEALTH: '/api/Auth/health',
  
  // M-Pesa endpoints
  MPESA: '/api/Mpesa',
  MPESA_STKPUSH: '/api/Mpesa/stkpush',
  MPESA_CALLBACK: '/api/Mpesa/callback',
  MPESA_STATUS: '/api/Mpesa/status',
};

// Authentication API functions
export const authAPI = {
  login: (credentials: { email: string; password: string; rememberMe?: boolean }) =>
    api.post(API_ENDPOINTS.AUTH_LOGIN, credentials).then(res => res.data),
    
  register: (userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: string;
    phoneNumber?: string;
  }) => api.post(API_ENDPOINTS.AUTH_REGISTER, userData).then(res => res.data),
    
  refreshToken: (refreshToken: string) =>
    api.post(API_ENDPOINTS.AUTH_REFRESH, { refreshToken }).then(res => res.data),
    
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) => api.post(API_ENDPOINTS.AUTH_CHANGE_PASSWORD, data).then(res => res.data),
    
  forgotPassword: (email: string) =>
    api.post(API_ENDPOINTS.AUTH_FORGOT_PASSWORD, { email }).then(res => res.data),
    
  resetPassword: (data: {
    email: string;
    token: string;
    newPassword: string;
    confirmNewPassword: string;
  }) => api.post(API_ENDPOINTS.AUTH_RESET_PASSWORD, data).then(res => res.data),
    
  verifyEmail: (email: string, token: string) =>
    api.post(API_ENDPOINTS.AUTH_VERIFY_EMAIL, null, {
      params: { email, token }
    }).then(res => res.data),
    
  checkEmailAvailability: (email: string) =>
    api.get(API_ENDPOINTS.AUTH_CHECK_EMAIL, {
      params: { email }
    }).then(res => res.data),
    
  validateToken: () => api.get(API_ENDPOINTS.AUTH_VALIDATE_TOKEN).then(res => res.data),
    
  logout: () => api.post(API_ENDPOINTS.AUTH_LOGOUT).then(res => res.data),
    
  health: () => api.get(API_ENDPOINTS.AUTH_HEALTH).then(res => res.data),
};

// Existing API functions
export const propertiesAPI = {
  getAll: () => api.get(API_ENDPOINTS.PROPERTIES).then(res => res.data),
  getById: (id: number) => api.get(`${API_ENDPOINTS.PROPERTIES}/${id}`).then(res => res.data),
  create: (property: any) => api.post(API_ENDPOINTS.PROPERTIES, property).then(res => res.data),
  update: (id: number, property: any) => api.put(`${API_ENDPOINTS.PROPERTIES}/${id}`, property).then(res => res.data),
  delete: (id: number) => api.delete(`${API_ENDPOINTS.PROPERTIES}/${id}`).then(res => res.data),
  getSummary: () => api.get(API_ENDPOINTS.PROPERTIES_SUMMARY).then(res => res.data),
  search: (query: string) => api.get(API_ENDPOINTS.PROPERTIES_SEARCH, { params: { q: query } }).then(res => res.data),
};

export const tenantsAPI = {
  getAll: () => api.get(API_ENDPOINTS.TENANTS).then(res => res.data),
  getById: (id: number) => api.get(`${API_ENDPOINTS.TENANTS}/${id}`).then(res => res.data),
  create: (tenant: any) => api.post(API_ENDPOINTS.TENANTS, tenant).then(res => res.data),
  update: (id: number, tenant: any) => api.put(`${API_ENDPOINTS.TENANTS}/${id}`, tenant).then(res => res.data),
  delete: (id: number) => api.delete(`${API_ENDPOINTS.TENANTS}/${id}`).then(res => res.data),
  getSummary: () => api.get(API_ENDPOINTS.TENANTS_SUMMARY).then(res => res.data),
  search: (query: string) => api.get(API_ENDPOINTS.TENANTS_SEARCH, { params: { q: query } }).then(res => res.data),
};

export const usersAPI = {
  getAll: () => api.get('/api/Settings/users').then(res => res.data || []),
  getById: (id: number) => api.get(`/api/Settings/users/${id}`).then(res => res.data),
  create: (userData: any) => api.post('/api/Auth/register', userData).then(res => res.data),
  update: (id: number, userData: any) => api.put(`/api/Settings/users/${id}`, userData).then(res => res.data),
  delete: (id: number) => api.delete(`/api/Settings/users/${id}`).then(res => res.data),
};

export const paymentsAPI = {
  getAll: () => api.get(API_ENDPOINTS.PAYMENTS).then(res => res.data),
  getById: (id: number) => api.get(`${API_ENDPOINTS.PAYMENTS}/${id}`).then(res => res.data),
  create: (payment: any) => api.post(API_ENDPOINTS.PAYMENTS, payment).then(res => res.data),
  update: (id: number, payment: any) => api.put(`${API_ENDPOINTS.PAYMENTS}/${id}`, payment).then(res => res.data),
  delete: (id: number) => api.delete(`${API_ENDPOINTS.PAYMENTS}/${id}`).then(res => res.data),
  getSummary: () => api.get(API_ENDPOINTS.PAYMENTS_SUMMARY).then(res => res.data),
  search: (query: string) => api.get(API_ENDPOINTS.PAYMENTS_SEARCH, { params: { q: query } }).then(res => res.data),
};

export const maintenanceAPI = {
  getAll: () => api.get(API_ENDPOINTS.MAINTENANCE).then(res => res.data),
  getById: (id: number) => api.get(`${API_ENDPOINTS.MAINTENANCE}/${id}`).then(res => res.data),
  create: (maintenance: any) => api.post(API_ENDPOINTS.MAINTENANCE, maintenance).then(res => res.data),
  update: (id: number, maintenance: any) => api.put(`${API_ENDPOINTS.MAINTENANCE}/${id}`, maintenance).then(res => res.data),
  delete: (id: number) => api.delete(`${API_ENDPOINTS.MAINTENANCE}/${id}`).then(res => res.data),
  getSummary: () => api.get(API_ENDPOINTS.MAINTENANCE_SUMMARY).then(res => res.data),
  search: (query: string) => api.get(API_ENDPOINTS.MAINTENANCE_SEARCH, { params: { q: query } }).then(res => res.data),
};

export const documentsAPI = {
  getAll: () => api.get(API_ENDPOINTS.DOCUMENTS).then(res => res.data),
  getById: (id: number) => api.get(`${API_ENDPOINTS.DOCUMENTS}/${id}`).then(res => res.data),
  create: (document: any) => api.post(API_ENDPOINTS.DOCUMENTS, document).then(res => res.data),
  update: (id: number, document: any) => api.put(`${API_ENDPOINTS.DOCUMENTS}/${id}`, document).then(res => res.data),
  delete: (id: number) => api.delete(`${API_ENDPOINTS.DOCUMENTS}/${id}`).then(res => res.data),
  getSummary: () => api.get(API_ENDPOINTS.DOCUMENTS_SUMMARY).then(res => res.data),
  search: (query: string) => api.get(API_ENDPOINTS.DOCUMENTS_SEARCH, { params: { q: query } }).then(res => res.data),
  download: (id: number) => api.get(`${API_ENDPOINTS.DOCUMENTS}/${id}/download`, { responseType: 'blob' }).then(res => res.data),
};


// Enhanced Document Management API
export const enhancedDocumentsAPI = {
  // Categories
  getCategories: () => api.get('/api/EnhancedDocuments/categories').then(res => res.data),
  createCategory: (category: any) => api.post('/api/EnhancedDocuments/categories', category).then(res => res.data),
  updateCategory: (id: number, category: any) => api.put(`/api/EnhancedDocuments/categories/${id}`, category).then(res => res.data),
  deleteCategory: (id: number) => api.delete(`/api/EnhancedDocuments/categories/${id}`).then(res => res.data),
  
  // Templates
  getTemplates: () => api.get('/api/EnhancedDocuments/templates').then(res => res.data),
  getTemplate: (id: number) => api.get(`/api/EnhancedDocuments/templates/${id}`).then(res => res.data),
  createTemplate: (template: any) => api.post('/api/EnhancedDocuments/templates', template).then(res => res.data),
  updateTemplate: (id: number, template: any) => api.put(`/api/EnhancedDocuments/templates/${id}`, template).then(res => res.data),
  deleteTemplate: (id: number) => api.delete(`/api/EnhancedDocuments/templates/${id}`).then(res => res.data),
  
  // Tenant Documents
  getTenantDocuments: (tenantId: number) => api.get(`/api/EnhancedDocuments/tenant/${tenantId}`).then(res => res.data),
  
  // Document Generation
  generateDocument: (templateId: number, data: any) => api.post(`/api/EnhancedDocuments/generate/${templateId}`, data).then(res => res.data),
  generateFromTrigger: (trigger: string, data: any) => api.post('/api/EnhancedDocuments/generate-from-trigger', { trigger, data }).then(res => res.data),
  
  // Document Sharing
  shareDocument: (documentId: number, shareData: any) => api.post(`/api/EnhancedDocuments/${documentId}/share`, shareData).then(res => res.data),
  generateShareUrl: (documentId: number, expiryHours?: number) => api.post(`/api/EnhancedDocuments/${documentId}/share`, { expiryHours }).then(res => res.data),
  revokeShareUrl: (documentId: number) => api.delete(`/api/EnhancedDocuments/${documentId}/share`).then(res => res.data),
  
  // Digital Signatures
  signDocument: (documentId: number, signatureData: any) => api.post(`/api/EnhancedDocuments/${documentId}/sign`, signatureData).then(res => res.data),
  verifySignature: (documentId: number) => api.get(`/api/EnhancedDocuments/${documentId}/verify-signature`).then(res => res.data),
  
  // Workflow
  getWorkflowHistory: (documentId: number) => api.get(`/api/EnhancedDocuments/${documentId}/workflow`).then(res => res.data),
  updateWorkflowStatus: (documentId: number, status: string, comments?: string) => api.put(`/api/EnhancedDocuments/${documentId}/workflow`, { status, comments }).then(res => res.data),
};

export const unitsAPI = {
  getAll: () => api.get(API_ENDPOINTS.UNITS).then(res => res.data),
  getById: (id: number) => api.get(`${API_ENDPOINTS.UNITS}/${id}`).then(res => res.data),
  create: (unit: any) => api.post(API_ENDPOINTS.UNITS, unit).then(res => res.data),
  update: (id: number, unit: any) => api.put(`${API_ENDPOINTS.UNITS}/${id}`, unit).then(res => res.data),
  delete: (id: number) => api.delete(`${API_ENDPOINTS.UNITS}/${id}`).then(res => res.data),
  getSummary: () => api.get(API_ENDPOINTS.UNITS_SUMMARY).then(res => res.data),
  getByProperty: (propertyId: number) => api.get(`${API_ENDPOINTS.UNITS_BY_PROPERTY}/${propertyId}`).then(res => res.data),
  search: (query: string, propertyId?: number, minRent?: number, maxRent?: number) => 
    api.get(API_ENDPOINTS.UNITS_SEARCH, { 
      params: { q: query, propertyId, minRent, maxRent } 
    }).then(res => res.data),
};

export const leasesAPI = {
  getAll: () => api.get(API_ENDPOINTS.LEASES).then(res => res.data),
  getById: (id: number) => api.get(`${API_ENDPOINTS.LEASES}/${id}`).then(res => res.data),
  create: (lease: any) => api.post(API_ENDPOINTS.LEASES, lease).then(res => res.data),
  update: (id: number, lease: any) => api.put(`${API_ENDPOINTS.LEASES}/${id}`, lease).then(res => res.data),
  delete: (id: number) => api.delete(`${API_ENDPOINTS.LEASES}/${id}`).then(res => res.data),
  getSummary: () => api.get(API_ENDPOINTS.LEASES_SUMMARY).then(res => res.data),
  getActive: () => api.get(API_ENDPOINTS.LEASES_ACTIVE).then(res => res.data),
  getExpiringSoon: () => api.get(API_ENDPOINTS.LEASES_EXPIRING_SOON).then(res => res.data),
  search: (query: string, propertyId?: number, tenantId?: number, status?: string) => 
    api.get(API_ENDPOINTS.LEASES_SEARCH, { 
      params: { q: query, propertyId, tenantId, status } 
    }).then(res => res.data),
};

// Dashboard API functions
export const dashboardAPI = {
  getOverview: () => api.get('/api/Dashboard/overview').then(res => res.data),
  getRecentActivity: () => api.get('/api/Dashboard/recent-activity').then(res => res.data),
  getAlerts: () => api.get('/api/Dashboard/alerts').then(res => res.data),
  getMonthlyRevenue: () => api.get('/api/Dashboard/monthly-revenue').then(res => res.data),
  getPropertyPerformance: () => api.get('/api/Dashboard/property-performance').then(res => res.data),
  getMaintenanceSummary: () => api.get('/api/Dashboard/maintenance-summary').then(res => res.data),
  getTenantSummary: () => api.get('/api/Dashboard/tenant-summary').then(res => res.data),
};

// Reports API functions
export const reportsAPI = {
  getFinancialSummary: () => api.get(API_ENDPOINTS.REPORTS_FINANCIAL_SUMMARY).then(res => res.data),
  getMonthlyRevenue: (year?: number) => api.get(API_ENDPOINTS.REPORTS_MONTHLY_REVENUE, { params: { year } }).then(res => res.data),
  getPropertyPerformance: () => api.get(API_ENDPOINTS.REPORTS_PROPERTY_PERFORMANCE).then(res => res.data),
  getTenantAnalytics: () => api.get(API_ENDPOINTS.REPORTS_TENANT_ANALYTICS).then(res => res.data),
  getMaintenanceAnalytics: () => api.get(API_ENDPOINTS.REPORTS_MAINTENANCE_ANALYTICS).then(res => res.data),
  getOccupancyTrends: (months?: number) => api.get(API_ENDPOINTS.REPORTS_OCCUPANCY_TRENDS, { params: { months } }).then(res => res.data),
  getExpenseBreakdown: (year?: number) => api.get(API_ENDPOINTS.REPORTS_EXPENSE_BREAKDOWN, { params: { year } }).then(res => res.data),
  exportReport: (reportType: string, format?: string) => api.get(`${API_ENDPOINTS.REPORTS_EXPORT}/${reportType}`, { params: { format } }).then(res => res.data),
};

// Calendar API functions
export const calendarAPI = {
  getEvents: (startDate?: string, endDate?: string) => api.get(API_ENDPOINTS.CALENDAR_EVENTS, { params: { startDate, endDate } }).then(res => res.data),
  getAllEvents: () => api.get(`${API_ENDPOINTS.CALENDAR}/all-events`).then(res => res.data),
  getEvent: (id: string) => api.get(`${API_ENDPOINTS.CALENDAR_EVENTS}/${id}`).then(res => res.data),
  createEvent: (eventData: any) => api.post(API_ENDPOINTS.CALENDAR_EVENTS, eventData).then(res => res.data),
  updateEvent: (id: string, eventData: any) => api.put(`${API_ENDPOINTS.CALENDAR_EVENTS}/${id}`, eventData).then(res => res.data),
  deleteEvent: (id: string) => api.delete(`${API_ENDPOINTS.CALENDAR_EVENTS}/${id}`).then(res => res.data),
  getUpcoming: (days?: number) => api.get(API_ENDPOINTS.CALENDAR_UPCOMING, { params: { days } }).then(res => res.data),
  getStatistics: () => api.get(API_ENDPOINTS.CALENDAR_STATISTICS).then(res => res.data),
};

// Messages API functions
export const messagesAPI = {
  getAll: (tenantId?: number, status?: string, page: number = 1, pageSize: number = 20) => 
    api.get(API_ENDPOINTS.MESSAGES, { params: { tenantId, status, page, pageSize } }).then(res => res.data),
  getById: (id: number) => api.get(`${API_ENDPOINTS.MESSAGES}/${id}`).then(res => res.data),
  create: (messageData: any) => api.post(API_ENDPOINTS.MESSAGES, messageData).then(res => res.data),
  update: (id: number, messageData: any) => api.put(`${API_ENDPOINTS.MESSAGES}/${id}`, messageData).then(res => res.data),
  delete: (id: number) => api.delete(`${API_ENDPOINTS.MESSAGES}/${id}`).then(res => res.data),
  getConversations: (userId?: number, page: number = 1, pageSize: number = 20) => 
    api.get(API_ENDPOINTS.MESSAGES_CONVERSATIONS, { params: { userId, page, pageSize } }).then(res => res.data),
  getConversationWithTenant: (tenantId: number) => api.get(`${API_ENDPOINTS.MESSAGES_CONVERSATIONS}/${tenantId}`).then(res => res.data),
  getConversationThread: (otherUserId: number) => api.get(`${API_ENDPOINTS.MESSAGES_CONVERSATION_THREAD}/${otherUserId}`).then(res => res.data),
  sendBulk: (bulkData: any) => api.post(API_ENDPOINTS.MESSAGES_BULK, bulkData).then(res => res.data),
  markAllRead: (userId: number) => api.post(API_ENDPOINTS.MESSAGES_MARK_ALL_READ, { userId }).then(res => res.data),
  markAsRead: (id: number) => api.put(`${API_ENDPOINTS.MESSAGES}/${id}/mark-read`).then(res => res.data),
  markAsUnread: (id: number) => api.put(`${API_ENDPOINTS.MESSAGES}/${id}/mark-unread`).then(res => res.data),
  getStatistics: () => api.get(API_ENDPOINTS.MESSAGES_STATISTICS).then(res => res.data),
};

// Notifications API functions
export const notificationsAPI = {
  getAll: (userId?: number, isRead?: boolean) => api.get(API_ENDPOINTS.NOTIFICATIONS, { params: { userId, isRead } }).then(res => res.data),
  getById: (id: number) => api.get(`${API_ENDPOINTS.NOTIFICATIONS}/${id}`).then(res => res.data),
  create: (notificationData: any) => api.post(API_ENDPOINTS.NOTIFICATIONS, notificationData).then(res => res.data),
  update: (id: number, notificationData: any) => api.put(`${API_ENDPOINTS.NOTIFICATIONS}/${id}`, notificationData).then(res => res.data),
  delete: (id: number) => api.delete(`${API_ENDPOINTS.NOTIFICATIONS}/${id}`).then(res => res.data),
  markAsRead: (id: number) => api.post(`${API_ENDPOINTS.NOTIFICATIONS_MARK_READ}/${id}`).then(res => res.data),
  markAllAsRead: (userId: number) => api.post(API_ENDPOINTS.NOTIFICATIONS_MARK_ALL_READ, { userId }).then(res => res.data),
  getSystemAlerts: () => api.get(API_ENDPOINTS.NOTIFICATIONS_SYSTEM_ALERTS).then(res => res.data),
  generateSystemNotifications: () => api.post(API_ENDPOINTS.NOTIFICATIONS_GENERATE).then(res => res.data),
  getStatistics: () => api.get(API_ENDPOINTS.NOTIFICATIONS_STATISTICS).then(res => res.data),
};

// File Upload/Download API functions
export const fileUploadAPI = {
  // Document upload/download
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    // Get token from localStorage or use a default for testing
    const token = localStorage.getItem('accessToken') || 'test-token';
    
    return api.post('/api/FileUpload/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${token}`
      },
    }).then(res => res.data);
  },
  
  // Integrated upload and document creation
  uploadAndCreateDocument: (file: File, documentData: any) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('Name', documentData.title || file.name);
    formData.append('Title', documentData.title || file.name);
    formData.append('Category', documentData.documentType || 'General');
    formData.append('PropertyId', documentData.propertyId || '');
    formData.append('UnitId', documentData.unitId || '');
    formData.append('TenantId', documentData.tenantId || '');
    formData.append('LeaseId', documentData.leaseId || '');
    formData.append('MaintenanceRequestId', documentData.maintenanceRequestId || '');
    formData.append('Notes', documentData.description || '');
    formData.append('Description', documentData.description || '');
    formData.append('Status', documentData.status || 'active');
    formData.append('AccessLevel', documentData.accessLevel || 'public');
    formData.append('IsPublic', documentData.isPublic ? 'true' : 'false');
    formData.append('RequiresSignature', documentData.requiresSignature ? 'true' : 'false');
    formData.append('DocumentCategoryId', documentData.documentCategoryId || '');
    formData.append('DocumentTemplateId', documentData.documentTemplateId || '');
    
    // Get token from localStorage or use a default for testing
    const token = localStorage.getItem('accessToken') || 'test-token';
    
    return api.post('/api/FileUpload/upload-and-create-document', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${token}`
      },
    }).then(res => res.data);
  },
  download: (fileName: string) => api.get(`/api/FileUpload/download/${fileName}`, { responseType: 'blob' }).then(res => res.data),
  delete: (fileName: string) => api.delete(`/api/FileUpload/delete/${fileName}`).then(res => res.data),

  // Property image upload/download
  uploadPropertyImage: (propertyId: number, image: File) => {
    const formData = new FormData();
    formData.append('image', image);
    return api.post(`/api/Properties/${propertyId}/upload-image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data);
  },
  
  getPropertyImage: (propertyId: number) => 
    api.get(`/api/Properties/${propertyId}/image`, { responseType: 'blob' }),
  
  deletePropertyImage: (propertyId: number) => 
    api.delete(`/api/Properties/${propertyId}/image`).then(res => res.data),

  // Tenant avatar upload/download
  uploadTenantAvatar: (tenantId: number, avatar: File) => {
    const formData = new FormData();
    formData.append('avatar', avatar);
    return api.post(`/api/Tenants/${tenantId}/upload-avatar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data);
  },
  
  getTenantAvatar: (tenantId: number) => 
    api.get(`/api/Tenants/${tenantId}/avatar`, { responseType: 'blob' }),
  
  deleteTenantAvatar: (tenantId: number) => 
    api.delete(`/api/Tenants/${tenantId}/avatar`).then(res => res.data),

  // Maintenance attachments and photos
  uploadMaintenanceAttachment: (maintenanceId: number, attachment: File) => {
    const formData = new FormData();
    formData.append('attachment', attachment);
    return api.post(`/api/Maintenance/${maintenanceId}/upload-attachment`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data);
  },
  
  getMaintenanceAttachments: (maintenanceId: number) => 
    api.get(`/api/Maintenance/${maintenanceId}/attachments`).then(res => res.data),
  
  uploadBeforePhoto: (maintenanceId: number, photo: File) => {
    const formData = new FormData();
    formData.append('photo', photo);
    return api.post(`/api/Maintenance/${maintenanceId}/upload-before-photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data);
  },
  
  uploadAfterPhoto: (maintenanceId: number, photo: File) => {
    const formData = new FormData();
    formData.append('photo', photo);
    return api.post(`/api/Maintenance/${maintenanceId}/upload-after-photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data);
  },

  // Document upload/download
  uploadDocument: (documentData: FormData) => 
    api.post('/api/Documents', documentData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data),
  
  downloadDocument: (documentId: number) => 
    api.get(`/api/Documents/${documentId}/download`, { responseType: 'blob' }),
  
  printDocument: (documentId: number) => 
    api.get(`/api/Documents/${documentId}/print`, { responseType: 'blob' }),

  // Report export
  exportFinancialSummary: (format: string = 'json') => 
    api.post(`/api/Reports/export/financial-summary?format=${format}`, {}, { responseType: 'blob' }),
  
  exportMonthlyRevenue: (format: string = 'json') => 
    api.post(`/api/Reports/export/monthly-revenue?format=${format}`, {}, { responseType: 'blob' }),
  
  exportPropertyPerformance: (format: string = 'json') => 
    api.post(`/api/Reports/export/property-performance?format=${format}`, {}, { responseType: 'blob' }),
  
  exportTenantAnalytics: (format: string = 'json') => 
    api.post(`/api/Reports/export/tenant-analytics?format=${format}`, {}, { responseType: 'blob' }),
  
  exportMaintenanceAnalytics: (format: string = 'json') => 
    api.post(`/api/Reports/export/maintenance-analytics?format=${format}`, {}, { responseType: 'blob' }),
  
  exportCustomReport: (request: { reportType: string; format?: string; parameters?: any }) => 
    api.post('/api/Reports/export/custom', request, { responseType: 'blob' }),
};

// Advanced Search API functions
export const advancedSearchAPI = {
  // Properties advanced search
  searchProperties: (params: any) => 
    api.get('/api/Properties/advanced-search', { params }).then(res => res.data),
  
  getPropertySearchSuggestions: (q: string) => 
    api.get('/api/Properties/search-suggestions', { params: { q } }).then(res => res.data),

  // Tenants advanced search
  searchTenants: (params: any) => 
    api.get('/api/Tenants/advanced-search', { params }).then(res => res.data),
  
  getTenantSearchSuggestions: (q: string) => 
    api.get('/api/Tenants/search-suggestions', { params: { q } }).then(res => res.data),

  // Maintenance advanced search
  searchMaintenanceRequests: (params: any) => 
    api.get('/api/Maintenance/advanced-search', { params }).then(res => res.data),
  
  getMaintenanceSearchSuggestions: (q: string) => 
    api.get('/api/Maintenance/search-suggestions', { params: { q } }).then(res => res.data),

  // Global search across all entities
  globalSearch: (searchTerm: string) => 
    api.get('/api/search/global', { params: { q: searchTerm } }).then(res => res.data),
};

// Settings API - Updated to fix endpoint issues
export const settingsAPI = {
  // System Configuration
  getSystemConfiguration: () => api.get('/api/Settings/configuration').then(res => res.data),
  updateSystemConfiguration: (config: any) => api.put('/api/Settings/configuration', config).then(res => res.data),
  
  // System Settings
  getAllSettings: () => api.get('/api/Settings/system-settings').then(res => res.data),
  getSettingByKey: (key: string) => api.get(`/api/Settings/system-settings/${key}`).then(res => res.data),
  createSetting: (setting: any) => api.post('/api/Settings/system-settings', setting).then(res => res.data),
  updateSetting: (id: number, setting: any) => api.put(`/api/Settings/system-settings/${id}`, setting).then(res => res.data),
  deleteSetting: (id: number) => api.delete(`/api/Settings/system-settings/${id}`).then(res => res.data),
  
  // User Roles
  getAllRoles: () => api.get('/api/Settings/roles').then(res => res.data),
  getRoleById: (id: number) => api.get(`/api/Settings/roles/${id}`).then(res => res.data),
  createRole: (role: any) => api.post('/api/Settings/roles', role).then(res => res.data),
  updateRole: (id: number, role: any) => api.put(`/api/Settings/roles/${id}`, role).then(res => res.data),
  deleteRole: (id: number) => api.delete(`/api/Settings/roles/${id}`).then(res => res.data),
  
  // Permissions
  getAllPermissions: () => api.get('/api/Settings/permissions').then(res => res.data),
  getPermissionsByModule: (module: string) => api.get(`/api/Settings/permissions/module/${module}`).then(res => res.data),
  createPermission: (permission: any) => api.post('/api/Settings/permissions', permission).then(res => res.data),
  updatePermission: (id: number, permission: any) => api.put(`/api/Settings/permissions/${id}`, permission).then(res => res.data),
  deletePermission: (id: number) => api.delete(`/api/Settings/permissions/${id}`).then(res => res.data),
  checkPermission: (module: string, action: string, resource?: string) => 
    api.get('/api/Settings/permissions/check', { params: { module, action, resource } }).then(res => res.data),
  getUserPermissions: (userId: number) => api.get(`/api/Settings/permissions/user/${userId}`).then(res => res.data),
  getCurrentUserPermissions: () => api.get('/api/Settings/permissions/current-user').then(res => res.data),
  
  // User Management
  getAllUsers: () => api.get('/api/Settings/users').then(res => res.data),
  getUserById: (id: number) => api.get(`/api/Settings/users/${id}`).then(res => res.data),
  updateUserStatus: (data: any) => api.put('/api/Settings/users/status', data).then(res => res.data),
  updateUserRole: (data: any) => api.put('/api/Settings/users/role', data).then(res => res.data),
  resetUserPassword: (id: number, newPassword: string) => 
    api.post(`/api/Settings/users/${id}/reset-password`, { newPassword }).then(res => res.data),
  lockUser: (id: number, lockoutEnd?: string) => 
    api.post(`/api/Settings/users/${id}/lock`, { lockoutEnd }).then(res => res.data),
  unlockUser: (id: number) => api.post(`/api/Settings/users/${id}/unlock`).then(res => res.data),
  
  // Audit Logs
  getAuditLogs: (filter: any) => api.get('/api/Settings/audit-logs', { params: filter }).then(res => res.data),
  getAuditLogById: (id: number) => api.get(`/api/Settings/audit-logs/${id}`).then(res => res.data),
  
  // Notification Templates
  getAllTemplates: () => api.get('/api/Settings/notification-templates').then(res => res.data),
  getTemplateById: (id: number) => api.get(`/api/Settings/notification-templates/${id}`).then(res => res.data),
  getTemplatesByCategory: (category: string) => 
    api.get(`/api/Settings/notification-templates/category/${category}`).then(res => res.data),
  createTemplate: (template: any) => api.post('/api/Settings/notification-templates', template).then(res => res.data),
  updateTemplate: (id: number, template: any) => 
    api.put(`/api/Settings/notification-templates/${id}`, template).then(res => res.data),
  deleteTemplate: (id: number) => api.delete(`/api/Settings/notification-templates/${id}`).then(res => res.data),
};

// M-Pesa API functions
export const mpesaAPI = {
  initiateStkPush: (data: {
    phoneNumber: string;
    amount: number;
    accountReference: string;
    transactionDesc: string;
    paymentId: number;
    tenantId: number;
  }) => api.post(API_ENDPOINTS.MPESA_STKPUSH, data).then(res => res.data),
  
  getTransactionStatus: (checkoutRequestId: string) => 
    api.get(`${API_ENDPOINTS.MPESA_STATUS}/${checkoutRequestId}`).then(res => res.data),
};

export default api;
