import client from './client'

export const financeService = {
  getAll(filters = {}) {
    return client.get('/finance', { params: filters }).then(r => r.data)
  },

  create(data) {
    return client.post('/finance', data).then(r => r.data)
  },

  update(id, data) {
    return client.put(`/finance/${id}`, data).then(r => r.data)
  },

  settle(id) {
    return client.put(`/finance/${id}/settle`).then(r => r.data)
  },

  deleteById(id) {
    return client.delete(`/finance/${id}`).then(r => r.data)
  },
}
