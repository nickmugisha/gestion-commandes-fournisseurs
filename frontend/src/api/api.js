const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('agc_token');

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });

    let data = {};

    try {
      data = await response.json();
    } catch (error) {
      data = {};
    }

    if (!response.ok) {
      const status = response.status;

      if (status === 401) {
        throw new Error('Votre session a expiré. Veuillez vous reconnecter.');
      }

      if (status === 403) {
        throw new Error(
          data.message && !data.message.toLowerCase().includes('backend')
            ? data.message
            : 'Vous n’avez pas l’autorisation d’effectuer cette action.'
        );
      }

      if (status === 404) {
        throw new Error('La ressource demandée est introuvable.');
      }

      if (status >= 500) {
        throw new Error(
          'Le service est momentanément indisponible. Veuillez réessayer dans quelques instants.'
        );
      }

      throw new Error(
        data.message || 'Une erreur est survenue. Veuillez vérifier les informations saisies.'
      );
    }

    return data;
  } catch (error) {
    const technicalMessages = [
      'Failed to fetch',
      'NetworkError',
      'ECONNREFUSED',
      'backend',
      'MongoDB',
      'port 5000',
      'Cannot',
      'undefined',
      'TypeError',
      'SyntaxError',
    ];

    const isTechnical = technicalMessages.some((word) =>
      String(error.message || '').toLowerCase().includes(word.toLowerCase())
    );

    if (isTechnical) {
      throw new Error(
        'Le service est momentanément indisponible. Veuillez réessayer dans quelques instants.'
      );
    }

    throw error;
  }
};

const jsonBody = (data) => ({ body: JSON.stringify(data || {}) });

export const authAPI = {
  register: (data) => apiRequest('/auth/register', { method: 'POST', ...jsonBody(data) }),
  login: (data) => apiRequest('/auth/login', { method: 'POST', ...jsonBody(data) }),
  me: () => apiRequest('/auth/me'),
  updateProfile: (data) =>
  apiRequest('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

changePassword: (data) =>
  apiRequest('/auth/password', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

export const userAPI = {
  getAll: (search = '') => apiRequest(`/users?search=${encodeURIComponent(search)}`),
  create: (data) => apiRequest('/users', { method: 'POST', ...jsonBody(data) }),
  approve: (id, role) => apiRequest(`/users/${id}/approve`, { method: 'PATCH', ...jsonBody({ role }) }),
  updateRole: (id, role) => apiRequest(`/users/${id}/role`, { method: 'PATCH', ...jsonBody({ role }) }),
  updateStatus: (id, isActive) => apiRequest(`/users/${id}/status`, { method: 'PATCH', ...jsonBody({ isActive }) }),
  remove: (id) => apiRequest(`/users/${id}`, { method: 'DELETE' }),
};

export const fournisseurAPI = {
  getAll: (search = '') => apiRequest(`/fournisseurs?search=${encodeURIComponent(search)}`),
  getStats: () => apiRequest('/fournisseurs/stats'),
  create: (data) => apiRequest('/fournisseurs', { method: 'POST', ...jsonBody(data) }),
  update: (id, data) => apiRequest(`/fournisseurs/${id}`, { method: 'PUT', ...jsonBody(data) }),
  remove: (id) => apiRequest(`/fournisseurs/${id}`, { method: 'DELETE' }),
};

export const stockAPI = {
  getAll: (search = '') => apiRequest(`/stock?search=${encodeURIComponent(search)}`),
  getStats: () => apiRequest('/stock/stats'),
  create: (data) => apiRequest('/stock', { method: 'POST', ...jsonBody(data) }),
  update: (id, data) => apiRequest(`/stock/${id}`, { method: 'PUT', ...jsonBody(data) }),
  adjust: (id, data) => apiRequest(`/stock/${id}/adjust`, { method: 'PATCH', ...jsonBody(data) }),
  remove: (id) => apiRequest(`/stock/${id}`, { method: 'DELETE' }),
};

export const commandeAPI = {
  getAll: (search = '', statut = '') => apiRequest(`/commandes?search=${encodeURIComponent(search)}&statut=${encodeURIComponent(statut)}`),
  getStats: () => apiRequest('/commandes/stats'),
  create: (data) => apiRequest('/commandes', { method: 'POST', ...jsonBody(data) }),
  update: (id, data) => apiRequest(`/commandes/${id}`, { method: 'PUT', ...jsonBody(data) }),
  updateStatus: (id, statut) => apiRequest(`/commandes/${id}/status`, { method: 'PATCH', ...jsonBody({ statut }) }),
  remove: (id) => apiRequest(`/commandes/${id}`, { method: 'DELETE' }),
};

export const dashboardAPI = {
  getAdmin: () => apiRequest('/dashboard/admin'),
  getRL: () => apiRequest('/dashboard/rl'),
};

export const alerteAPI = {
  getAll: () => apiRequest('/alertes'),
  unreadCount: () => apiRequest('/alertes/unread-count'),
  markAllRead: () => apiRequest('/alertes/read-all', { method: 'PATCH' }),
  markRead: (id) => apiRequest(`/alertes/${id}/read`, { method: 'PATCH' }),
  remove: (id) => apiRequest(`/alertes/${id}`, { method: 'DELETE' }),
};

export const rapportAPI = {
  getSummary: () => apiRequest('/rapports'),
  getStockMovements: (search = '') => apiRequest(`/rapports/stock-movements?search=${encodeURIComponent(search)}`),
};

export const analyticsAPI = {
  getOverview: () => apiRequest('/analytics/overview'),
};

export const rlAPI = {
  getDashboard: () => dashboardAPI.getRL(),
  getCommandes: (search = '', statut = '') => commandeAPI.getAll(search, statut),
  updateStatus: (id, statut) => commandeAPI.updateStatus(id, statut),
};
