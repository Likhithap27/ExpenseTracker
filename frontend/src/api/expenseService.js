import client from './client'

export const expenseService = {
  getAll(filters = {}) {
    return client.get('/expenses', { params: filters }).then(r => r.data)
  },

  create(data) {
    return client.post('/expenses', data).then(r => r.data)
  },

  update(id, data) {
    return client.put(`/expenses/${id}`, data).then(r => r.data)
  },

  deleteById(id) {
    return client.delete(`/expenses/${id}`).then(r => r.data)
  },
}
