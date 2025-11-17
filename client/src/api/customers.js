import http from './http';

export const customersApi = {
  getAll: async (query = '', type = '') => {
    const response = await http.get('/customers', {
      params: { query, type }
    });
    return response.data;
  },

  getById: async (id) => {
    const response = await http.get(`/customers/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await http.post('/customers', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await http.patch(`/customers/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await http.delete(`/customers/${id}`);
    return response.data;
  }
};
