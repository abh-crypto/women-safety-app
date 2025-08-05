const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// API client configuration
const apiClient = {
  baseURL: API_BASE_URL,
  
  // Get auth token from localStorage
  getToken: () => {
    return localStorage.getItem('authToken');
  },

  // Set auth token in localStorage
  setToken: (token) => {
    localStorage.setItem('authToken', token);
  },

  // Remove auth token from localStorage
  removeToken: () => {
    localStorage.removeItem('authToken');
  },

  // Make authenticated API request
  request: async (endpoint, options = {}) => {
    const token = apiClient.getToken();
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  },

  // GET request
  get: (endpoint) => apiClient.request(endpoint),

  // POST request
  post: (endpoint, data) => apiClient.request(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // PUT request
  put: (endpoint, data) => apiClient.request(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // DELETE request
  delete: (endpoint) => apiClient.request(endpoint, {
    method: 'DELETE',
  }),
};

export default apiClient; 