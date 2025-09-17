import { reactive } from 'vue'
import api from '../api/axios'
import router from '../router'

const state = reactive({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token'),
})

async function login(email, password) {
  const response = await api.post('/auth/login', { email, password })
  state.token = response.data.token
  state.user = response.data.user

  localStorage.setItem('token', state.token)
  localStorage.setItem('user', JSON.stringify(state.user))
}

async function fetchUser() {
  if (state.token) {
    const response = await api.get('/auth/me')
    state.user = response.data
    localStorage.setItem('user', JSON.stringify(state.user))
  }
}

async function logout() {
  try {
    await api.post('/auth/logout')
  } catch (e) {
    console.error('Logout failed', e)
  } finally {
    state.user = null
    state.token = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }
}

// Helpers 👇
function isAdmin() {
  return state.user?.role === 'admin'
}

function isTeacher() {
  return state.user?.role === 'teacher'
}

function isStudent() {
  return state.user?.role === 'student'
}

export default {
  state,
  login,
  fetchUser,
  logout,
  isAdmin,
  isTeacher,
  isStudent,
}
