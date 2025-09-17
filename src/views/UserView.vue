<template>
  <div class="min-h-screen bg-gray-100 p-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-semibold text-gray-800">User Management</h1>
        <button @click="openCreateForm" class="btn-primary">➕ Add User</button>
      </div>

      <!-- Loading / Error -->
      <div v-if="loading" class="text-center py-12">
        <div class="loading-spinner mx-auto"></div>
        <p class="mt-4 text-gray-600 font-medium">Loading users...</p>
      </div>
      <div
        v-if="error"
        class="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 flex items-center space-x-3"
      >
        <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          ></path>
        </svg>
        <span class="font-medium">{{ error }}</span>
      </div>

      <!-- Users Table -->
      <div v-else class="bg-white shadow-md rounded-xl border border-gray-200 overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50 text-gray-700 uppercase text-xs font-semibold">
            <tr>
              <th class="px-6 py-3 text-left tracking-wider">ID</th>
              <th class="px-6 py-3 text-left tracking-wider">Name</th>
              <th class="px-6 py-3 text-left tracking-wider">Email</th>
              <th class="px-6 py-3 text-left tracking-wider">Role</th>
              <th class="px-6 py-3 text-left tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="u in users"
              :key="u.id"
              class="hover:bg-gray-50 transition-colors duration-200"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {{ u.id }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ u.name }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ u.email }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="{
                    'bg-blue-100 text-blue-800': u.role === 'admin',
                    'bg-green-100 text-green-800': u.role === 'teacher',
                  }"
                >
                  {{ u.role }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                <button @click="openEditForm(u)" class="text-blue-600 hover:text-blue-900">
                  Edit
                </button>
                <button @click="deleteUser(u.id)" class="text-red-600 hover:text-red-900">
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div
          class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6"
        >
          <div class="flex-1 flex justify-between sm:hidden">
            <button
              :disabled="pagination.current_page === 1"
              @click="fetchUsers(pagination.current_page - 1)"
              class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              :disabled="pagination.current_page === pagination.last_page"
              @click="fetchUsers(pagination.current_page + 1)"
              class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p class="text-sm text-gray-700">
                Page <span class="font-medium">{{ pagination.current_page }}</span> of
                <span class="font-medium">{{ pagination.last_page }}</span>
              </p>
            </div>
            <div>
              <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button
                  :disabled="pagination.current_page === 1"
                  @click="fetchUsers(pagination.current_page - 1)"
                  class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  :disabled="pagination.current_page === pagination.last_page"
                  @click="fetchUsers(pagination.current_page + 1)"
                  class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <!-- Create/Edit Form Modal -->
      <div v-if="showForm" class="modal-overlay" @click="closeForm">
        <div
          class="bg-white shadow-lg rounded-xl p-8 border border-gray-200 max-w-2xl mx-auto w-full"
          @click.stop
        >
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-900">
              {{ editMode ? 'Edit User' : 'Add New User' }}
            </h2>
            <button
              @click="closeForm"
              class="text-gray-400 hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg p-1"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
          </div>
          <form @submit.prevent="saveUser" class="space-y-4">
            <div class="grid grid-cols-1 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  v-model="form.name"
                  required
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
                  placeholder="Enter user's full name"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <input
                  v-model="form.email"
                  type="email"
                  required
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <select
                  v-model="form.role"
                  required
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option disabled value="">-- Select Role --</option>
                  <option value="admin">Admin</option>
                  <option value="teacher">Teacher</option>
                </select>
              </div>
            </div>
            <div class="flex justify-end space-x-2 pt-6 border-t border-gray-200 mt-4">
              <button
                type="button"
                @click="closeForm"
                class="bg-gray-200 text-gray-700 hover:bg-gray-300 font-semibold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 transition-colors duration-200 flex items-center space-x-2"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
                <span>{{ editMode ? 'Update User' : 'Create User' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api/axios'

const users = ref([])
const loading = ref(false)
const error = ref(null)
const pagination = ref({ current_page: 1, last_page: 1 })
const editMode = ref(false)
const showForm = ref(false)

const form = ref({ id: null, name: '', email: '', role: '' })

// Fetch users
async function fetchUsers(page = 1) {
  loading.value = true
  error.value = null
  try {
    const res = await api.get('/users', { params: { page } })

    // FIX: Users are directly inside res.data.data
    users.value = res.data.data

    pagination.value = {
      current_page: res.data.current_page,
      last_page: res.data.last_page,
    }
  } catch (e) {
    console.error('Failed to fetch users', e)
    error.value = 'Failed to fetch users.'
  } finally {
    loading.value = false
  }
}

// Save user
async function saveUser() {
  try {
    if (editMode.value) {
      await api.put(`/users/${form.value.id}`, form.value)
    } else {
      await api.post('/users', form.value)
    }
    fetchUsers(pagination.value.current_page)
    closeForm()
  } catch (e) {
    console.error('Failed to save user', e)
  }
}

// Create User
function openCreateForm() {
  form.value = { id: null, name: '', email: '', role: '' }
  editMode.value = false
  showForm.value = true
}

// Edit form
function openEditForm(u) {
  form.value = { id: u.id, name: u.name, email: u.email, role: u.role }
  editMode.value = true
  showForm.value = true
}

// Close form
function closeForm() {
  showForm.value = false
}

// Delete user
async function deleteUser(id) {
  if (!confirm('Are you sure you want to delete this user?')) return
  try {
    await api.delete(`/users/${id}`)
    fetchUsers(pagination.value.current_page)
  } catch (e) {
    console.error('Failed to delete user', e)
  }
}

onMounted(fetchUsers)
</script>
