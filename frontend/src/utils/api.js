import axios from 'axios';

// Create an Axios instance
const api = axios.create({
  baseURL: '/api', // Adjust if backend is on a different domain/port (e.g., http://localhost:5000/api)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add the auth token header to requests
api.interceptors.request.use(
  (config) => {
    // Get user info from localStorage
    const userInfo = localStorage.getItem('userinfo');
    if (userInfo) {
      const parsedInfo = JSON.parse(userInfo);
      if (parsedInfo.token) {
        config.headers.Authorization = `Bearer ${parsedInfo.token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
