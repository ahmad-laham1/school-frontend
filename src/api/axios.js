import axios from 'axios'

// Update this to match your Herd domain
// Example: http://school-api.test/api
const api = axios.create({
  baseURL: 'http://school-api.test/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Automatically attach token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
