import client from './client'

export const paymentService = {
  getByRecordId(financeRecordId) {
    return client.get(`/payments/record/${financeRecordId}`).then(r => r.data)
  },

  create(data) {
    return client.post('/payments', data).then(r => r.data)
  },

  deleteById(id) {
    return client.delete(`/payments/${id}`).then(r => r.data)
  },
}
