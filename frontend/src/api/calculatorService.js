import client from './client'

export const calculatorService = {
  calculateInterest(data) {
    return client.post('/calculator/interest', data).then(r => r.data)
  },
}
