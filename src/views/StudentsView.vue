<template>
  <div class="min-h-screen bg-gray-100 p-6">
    <div class="max-w-7xl mx-auto flex flex-col">
      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-semibold text-gray-800">Students</h1>
        <button v-if="auth.isAdmin()" @click="openCreateForm" class="btn-primary">
          ➕ Add Student
        </button>
      </div>

      <!-- Loading / Error -->
      <div v-if="loading" class="text-center py-12">
        <div class="loading-spinner mx-auto"></div>
        <p class="mt-4 text-gray-600 font-medium">Loading students...</p>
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

      <!-- Students Table -->
      <div v-else class="bg-white shadow-md rounded-xl border border-gray-200 overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50 text-gray-700 uppercase text-xs font-semibold">
            <tr>
              <th class="px-6 py-3 text-left tracking-wider">Name</th>
              <th class="px-6 py-3 text-left tracking-wider">Email</th>
              <th class="px-6 py-3 text-left tracking-wider">Date of Birth</th>
              <th class="px-6 py-3 text-left tracking-wider">Classroom</th>
              <th v-if="auth.isAdmin()" class="px-6 py-3 text-left tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="student in students"
              :key="student.id"
              class="hover:bg-gray-50 transition-colors duration-200"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {{ student.name }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ student.email }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(student.date_of_birth) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ student.classroom?.name ?? 'N/A' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                <button
                  v-if="auth.isAdmin()"
                  @click="openEditForm(student)"
                  class="text-blue-600 hover:text-blue-900"
                >
                  Edit
                </button>
                <button
                  v-if="auth.isAdmin()"
                  @click="deleteStudent(student.id)"
                  class="text-red-600 hover:text-red-900"
                >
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
              @click="fetchPage(pagination.current_page - 1)"
              class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              :disabled="pagination.current_page === pagination.last_page"
              @click="fetchPage(pagination.current_page + 1)"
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
                  @click="fetchPage(pagination.current_page - 1)"
                  class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  :disabled="pagination.current_page === pagination.last_page"
                  @click="fetchPage(pagination.current_page + 1)"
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
              {{ editMode ? 'Edit Student' : 'Add New Student' }}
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
          <form @submit.prevent="saveStudent" class="space-y-4">
            <div class="grid grid-cols-1 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  v-model="form.name"
                  required
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
                  placeholder="Enter student's full name"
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
                <label class="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                <input
                  v-model="form.date_of_birth"
                  type="date"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Classroom</label>
                <select
                  v-model="form.classroom_id"
                  required
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option disabled value="">-- Select Classroom --</option>
                  <option v-for="c in classrooms" :key="c.id" :value="c.id">
                    {{ c.name }}
                  </option>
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
                <span>{{ editMode ? 'Update Student' : 'Create Student' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import api from '../api/axios'
import auth from '../store/auth'

const students = ref([])
const classrooms = ref([])
const loading = ref(false)
const error = ref(null)
const pagination = ref({ current_page: 1, last_page: 1 })

// Form state
const showForm = ref(false)
const editMode = ref(false)
const form = ref({ id: null, name: '', email: '', date_of_birth: '', classroom_id: '' })

// Fetch students
async function fetchStudents(page = 1) {
  loading.value = true
  error.value = null
  try {
    const res = await api.get('/students', { params: { page } })
    students.value = res.data.data
    pagination.value = {
      current_page: res.data.meta.current_page,
      last_page: res.data.meta.last_page,
    }
  } catch (e) {
    console.error('Failed to fetch students', e)
    error.value = 'Failed to fetch students.'
  } finally {
    loading.value = false
  }
}

// Fetch classrooms
async function fetchClassrooms() {
  try {
    const res = await api.get('/classrooms')
    classrooms.value = res.data.data
  } catch (e) {
    console.error('Failed to fetch classrooms', e)
  }
}

function fetchPage(page) {
  fetchStudents(page)
}

// Add Student
function openCreateForm() {
  form.value = { id: null, name: '', email: '', date_of_birth: '', classroom_id: '' }
  editMode.value = false
  showForm.value = true
}

// Edit Student
function openEditForm(student) {
  form.value = { ...student, classroom_id: student.classroom?.id }
  editMode.value = true
  showForm.value = true
}

function closeForm() {
  showForm.value = false
}

// Save Student (Create/Update)
async function saveStudent() {
  try {
    if (editMode.value) {
      await api.put(`/students/${form.value.id}`, form.value)
    } else {
      await api.post('/students', form.value)
    }
    fetchStudents(pagination.value.current_page)
    closeForm()
  } catch (e) {
    console.error('Failed to save student', e)
  }
}

// Delete Student
async function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) return
  try {
    await api.delete(`/students/${id}`)
    fetchStudents(pagination.value.current_page)
  } catch (e) {
    console.error('Failed to delete student', e)
  }
}

// Format date
function formatDate(dateStr) {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleDateString()
}

onMounted(() => {
  fetchStudents()
  fetchClassrooms()
})
</script>
