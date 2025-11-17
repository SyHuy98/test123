import http from './http';

export const authApi = {
  login: async (email, password) => {
    const response = await http.post('/auth/login', { email, password });
    return response.data;
  },

  getMe: async () => {
    const response = await http.get('/auth/me');
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};
