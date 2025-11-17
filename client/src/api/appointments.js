import http from './http';

export const appointmentsApi = {
  getAll: async (params = {}) => {
    const response = await http.get('/appointments', { params });
    return response.data;
  },

  create: async (data) => {
    const response = await http.post('/appointments', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await http.patch(`/appointments/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await http.delete(`/appointments/${id}`);
    return response.data;
  },

  exportCSV: async (params = {}) => {
    const response = await http.get('/appointments/export.csv', {
      params,
      responseType: 'blob'
    });
    return response.data;
  }
};
