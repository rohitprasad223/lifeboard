import api from './axios'
export const authAPI = {
  register:      (d) => api.post('/auth/register', d),
  login:         (d) => api.post('/auth/login', d),
  getProfile:    ()  => api.get('/auth/profile'),
  updateProfile: (d) => api.put('/auth/profile', d, { headers: { 'Content-Type': 'multipart/form-data' } }),
}
export const expenseAPI = {
  getAll:      (p)     => api.get('/expenses', { params: p }),
  getMonthly:  ()      => api.get('/expenses/summary/monthly'),
  getCategory: ()      => api.get('/expenses/summary/category'),
  create:      (d)     => api.post('/expenses', d),
  update:      (id, d) => api.put(`/expenses/${id}`, d),
  remove:      (id)    => api.delete(`/expenses/${id}`),
}
export const habitAPI = {
  getAll:  ()      => api.get('/habits'),
  create:  (d)     => api.post('/habits', d),
  toggle:  (id, d) => api.post(`/habits/${id}/toggle`, d),
  getLogs: (id)    => api.get(`/habits/${id}/logs`),
  remove:  (id)    => api.delete(`/habits/${id}`),
}
export const taskAPI = {
  getAll: (p)     => api.get('/tasks', { params: p }),
  create: (d)     => api.post('/tasks', d),
  update: (id, d) => api.put(`/tasks/${id}`, d),
  remove: (id)    => api.delete(`/tasks/${id}`),
}
export const goalAPI = {
  getAll: ()      => api.get('/goals'),
  create: (d)     => api.post('/goals', d),
  update: (id, d) => api.put(`/goals/${id}`, d),
  remove: (id)    => api.delete(`/goals/${id}`),
}
export const moodAPI = {
  getAll: () => api.get('/moods'),
  log:    (d) => api.post('/moods', d),
  getAvg: () => api.get('/moods/average'),
}
export const learningAPI = {
  getAll:   ()      => api.get('/learning'),
  getStats: ()      => api.get('/learning/stats'),
  create:   (d)     => api.post('/learning', d),
  update:   (id, d) => api.put(`/learning/${id}`, d),
  remove:   (id)    => api.delete(`/learning/${id}`),
}
export const dashboardAPI = { getSummary: () => api.get('/dashboard/summary') }
