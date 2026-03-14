const API_BASE_URL = 'http://127.0.0.1:8001/api';
const AI_BASE_URL = 'http://127.0.0.1:5000';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': token ? `Bearer ${token}` : '',
    'Content-Type': 'application/json'
  };
};

export const api = {
  auth: {
    login: async (email, password) => {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        body: formData
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Login failed');
      }
      return response.json();
    },
    register: async (email, password, role = 'user') => {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });
      return response.json();
    },
    registerAdmin: async (adminData) => {
      const response = await fetch(`${API_BASE_URL}/auth/register/admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminData)
      });
      return response.json();
    }
  },
  complaints: {
    upload: async (formData) => {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/complaints/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      return response.json();
    },
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/complaints/`, {
        headers: getHeaders()
      });
      return response.json();
    },
    verify: async (complaintId, status) => {
      const response = await fetch(`${API_BASE_URL}/complaints/${complaintId}/verify`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status })
      });
      return response.json();
    }
  },
  admin: {
    getPending: async () => {
      const response = await fetch(`${API_BASE_URL}/admin/requests`, {
        headers: getHeaders()
      });
      return response.json();
    },
    approve: async (adminId) => {
      const response = await fetch(`${API_BASE_URL}/admin/approve/${adminId}`, {
        method: 'POST',
        headers: getHeaders()
      });
      return response.json();
    },
    deny: async (adminId) => {
      const response = await fetch(`${API_BASE_URL}/admin/deny/${adminId}`, {
        method: 'POST',
        headers: getHeaders()
      });
      return response.json();
    }
  },
  detection: {
    uploadImage: async (formData) => {
      const response = await fetch(`${AI_BASE_URL}/upload-image`, {
        method: 'POST',
        body: formData
      });
      return response.json();
    },
    uploadVideo: async (formData) => {
      const response = await fetch(`${AI_BASE_URL}/upload-video`, {
        method: 'POST',
        body: formData
      });
      return response.json();
    },
    getViolations: async () => {
      const response = await fetch(`${AI_BASE_URL}/violations`);
      return response.json();
    }
  }
};
