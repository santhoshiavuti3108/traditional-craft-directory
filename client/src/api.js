const API_BASE = import.meta.env.VITE_API_URL || 'https://traditional-craft-directory-obfz.onrender.com/api';

export function getAdminToken() {
  return localStorage.getItem('tcd_admin_token') || '';
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem('tcd_admin_token', token);
  } else {
    localStorage.removeItem('tcd_admin_token');
  }
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (options.auth) {
    const token = getAdminToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  // Public stats & taxonomy
  getPublicStats: () => request('/stats/public'),
  getTaxonomy: () => request('/taxonomy'),

  // Artisans
  getArtisans: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'all') {
        searchParams.set(key, String(val));
      }
    });
    const qs = searchParams.toString();
    return request(`/artisans${qs ? `?${qs}` : ''}`);
  },
  getArtisanFilterMeta: () => request('/artisans/filters/meta'),
  getArtisanById: (id, trackView = true) =>
    request(`/artisans/${id}?trackView=${trackView ? 'true' : 'false'}`),
  registerArtisan: (payload) =>
    request('/artisans/register', { method: 'POST', body: JSON.stringify(payload) }),

  // Crafts
  getCrafts: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'all') {
        searchParams.set(key, String(val));
      }
    });
    const qs = searchParams.toString();
    return request(`/crafts${qs ? `?${qs}` : ''}`);
  },
  getCraftBySlug: (slug) => request(`/crafts/${slug}`),

  // Inquiries
  submitInquiry: (payload) =>
    request('/inquiries', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin auth & dashboard
  adminLogin: (credentials) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify(credentials) }),
  adminMe: () => request('/admin/me', { auth: true }),
  getAdminKpis: () => request('/admin/kpis', { auth: true }),

  // Admin artisan management
  createArtisanAdmin: (payload) =>
    request('/artisans', { method: 'POST', body: JSON.stringify(payload), auth: true }),
  updateArtisanAdmin: (id, payload) =>
    request(`/artisans/${id}`, { method: 'PUT', body: JSON.stringify(payload), auth: true }),
  verifyArtisanAdmin: (id, payload) =>
    request(`/artisans/${id}/verify`, { method: 'PATCH', body: JSON.stringify(payload), auth: true }),
  deleteArtisanAdmin: (id) =>
    request(`/artisans/${id}`, { method: 'DELETE', auth: true }),

  // Admin category & region management
  getAllCategoriesAdmin: () => request('/taxonomy/categories/all', { auth: true }),
  createCategoryAdmin: (payload) =>
    request('/taxonomy/categories', { method: 'POST', body: JSON.stringify(payload), auth: true }),
  updateCategoryAdmin: (id, payload) =>
    request(`/taxonomy/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload), auth: true }),
  deleteCategoryAdmin: (id) =>
    request(`/taxonomy/categories/${id}`, { method: 'DELETE', auth: true }),

  getAllRegionsAdmin: () => request('/taxonomy/regions/all', { auth: true }),
  createRegionAdmin: (payload) =>
    request('/taxonomy/regions', { method: 'POST', body: JSON.stringify(payload), auth: true }),
  updateRegionAdmin: (id, payload) =>
    request(`/taxonomy/regions/${id}`, { method: 'PUT', body: JSON.stringify(payload), auth: true }),
  deleteRegionAdmin: (id) =>
    request(`/taxonomy/regions/${id}`, { method: 'DELETE', auth: true }),

  // Admin crafts & inquiry monitoring
  createCraftAdmin: (payload) =>
    request('/crafts', { method: 'POST', body: JSON.stringify(payload), auth: true }),
  updateCraftAdmin: (id, payload) =>
    request(`/crafts/${id}`, { method: 'PUT', body: JSON.stringify(payload), auth: true }),
  deleteCraftAdmin: (id) =>
    request(`/crafts/${id}`, { method: 'DELETE', auth: true }),

  getInquiriesAdmin: (status = 'all') =>
    request(`/inquiries${status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''}`, {
      auth: true
    }),
  updateInquiryAdmin: (id, payload) =>
    request(`/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify(payload), auth: true })
};
