import http from './http';

export const servicesApi = {
  getAll: async () => {
    const response = await http.get('/services');
    return response.data;
  },

  create: async (data) => {
    const response = await http.post('/services', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await http.patch(`/services/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await http.delete(`/services/${id}`);
    return response.data;
  }
};
