import client from './client'

export const summaryService = {
  getSummary() {
    return client.get('/summary').then(r => r.data)
  },
}
