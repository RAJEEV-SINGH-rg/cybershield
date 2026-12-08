const API_BASE = '/api/v1';

export function getAuthToken(): string | null {
  return localStorage.getItem('cipherguard_token');
}

export function setAuthToken(token: string) {
  localStorage.setItem('cipherguard_token', token);
}

export function removeAuthToken() {
  localStorage.removeItem('cipherguard_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = 'An error occurred during API request';
    try {
      const errorJson = await response.json();
      errorDetail = errorJson.detail || errorDetail;
    } catch {
      // ignore JSON parse failure
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export const api = {
  // Auth
  auth: {
    register: (data: any) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: any) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me'),
  },

  // Dashboard
  dashboard: {
    getSummary: () => request<any>('/dashboard/summary'),
    getTrends: () => request<any>('/dashboard/trends'),
  },

  // Scans
  scans: {
    scanUrl: (url: string) => request<any>('/scans/url', { method: 'POST', body: JSON.stringify({ url }) }),
    scanEmail: (data: { content: string; sender?: string; subject?: string }) =>
      request<any>('/scans/email', { method: 'POST', body: JSON.stringify(data) }),
    scanFile: (formData: FormData) =>
      request<any>('/scans/file', { method: 'POST', body: formData }),
    scanPrivacy: (text: string) =>
      request<any>('/scans/privacy', { method: 'POST', body: JSON.stringify({ text }) }),
    scanQuantum: (data: any) =>
      request<any>('/scans/quantum', { method: 'POST', body: JSON.stringify(data) }),
    listScans: (params?: { scan_type?: string; query?: string }) => {
      const q = new URLSearchParams();
      if (params?.scan_type) q.append('scan_type', params.scan_type);
      if (params?.query) q.append('query', params.query);
      return request<any[]>(`/scans?${q.toString()}`);
    },
    getScan: (id: string) => request<any>(`/scans/${id}`),
  },

  // Security Events & Threat Intel
  security: {
    getFindings: (params?: { severity?: string; category?: string }) => {
      const q = new URLSearchParams();
      if (params?.severity) q.append('severity', params.severity);
      if (params?.category) q.append('category', params.category);
      return request<any[]>(`/findings?${q.toString()}`);
    },
    getIndicators: (params?: { indicator_type?: string; query?: string }) => {
      const q = new URLSearchParams();
      if (params?.indicator_type) q.append('indicator_type', params.indicator_type);
      if (params?.query) q.append('query', params.query);
      return request<any[]>(`/indicators?${q.toString()}`);
    },
    createIndicator: (data: any) => request<any>('/indicators', { method: 'POST', body: JSON.stringify(data) }),
    toggleBlockIndicator: (id: string) => request<any>(`/indicators/${id}/toggle-block`, { method: 'PATCH' }),
    getLoginEvents: () => request<any[]>('/login-events'),
    simulateLogin: (data?: any) => request<any>('/login-events/simulate', { method: 'POST', body: JSON.stringify(data || {}) }),
  },

  // Agent
  agent: {
    createInvestigation: (data: { task_description: string; incident_id?: string; scan_id?: string }) =>
      request<any>('/agent/investigations', { method: 'POST', body: JSON.stringify(data) }),
    listInvestigations: () => request<any[]>('/agent/investigations'),
    getInvestigation: (id: string) => request<any>(`/agent/investigations/${id}`),
    approveAction: (actionId: string) => request<any>(`/agent/actions/${actionId}/approve`, { method: 'POST' }),
    rejectAction: (actionId: string) => request<any>(`/agent/actions/${actionId}/reject`, { method: 'POST' }),
  },

  // Incidents
  incidents: {
    listIncidents: (params?: { status?: string; severity?: string }) => {
      const q = new URLSearchParams();
      if (params?.status) q.append('status', params.status);
      if (params?.severity) q.append('severity', params.severity);
      return request<any[]>(`/incidents?${q.toString()}`);
    },
    createIncident: (data: any) => request<any>('/incidents', { method: 'POST', body: JSON.stringify(data) }),
    getIncident: (id: string) => request<any>(`/incidents/${id}`),
    updateIncident: (id: string, data: any) => request<any>(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    getNotes: (id: string) => request<any[]>(`/incidents/${id}/notes`),
    addNote: (id: string, note: string) => request<any>(`/incidents/${id}/notes`, { method: 'POST', body: JSON.stringify({ note }) }),
  },

  // Reports
  reports: {
    listReports: () => request<any[]>('/reports'),
    getDownloadUrl: (reportId: string) => `${API_BASE}/reports/download/${reportId}`,
    getAuditLogs: () => request<any[]>('/audit-logs'),
  },

  // Settings
  settings: {
    getIntegrations: () => request<any[]>('/settings/integrations'),
    updateIntegration: (data: any) => request<any>('/settings/integrations', { method: 'PATCH', body: JSON.stringify(data) }),
    getNotifications: () => request<any[]>('/notifications'),
    markNotificationRead: (id: string) => request<any>(`/notifications/${id}/read`, { method: 'PATCH' }),
    markAllNotificationsRead: () => request<any>('/notifications/mark-all-read', { method: 'POST' }),
  },
};
