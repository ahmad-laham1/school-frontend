<template>
  <div class="min-h-screen bg-gray-100 p-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-semibold text-gray-800">Classrooms</h1>
        <button v-if="auth.isAdmin()" @click="openCreateForm" class="btn-primary">
          ➕ Add Classroom
        </button>
      </div>

      <!-- Loading / Error -->
      <div v-if="loading" class="text-center py-12">
        <div class="loading-spinner mx-auto"></div>
        <p class="mt-4 text-gray-600 font-medium">Loading classrooms...</p>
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

      <!-- Classrooms Table -->
      <div v-else class="bg-white shadow-md rounded-xl border border-gray-200 overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50 text-gray-700 uppercase text-xs font-semibold">
            <tr>
              <th class="px-6 py-3 text-left tracking-wider">ID</th>
              <th class="px-6 py-3 text-left tracking-wider">Name</th>
              <th class="px-6 py-3 text-left tracking-wider">Description</th>
              <th class="px-6 py-3 text-left tracking-wider">Teacher</th>
              <th
                v-if="auth.isAdmin() || auth.isTeacher()"
                class="px-6 py-3 text-left tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="c in classrooms"
              :key="c.id"
              @click="viewClassroom(c.id)"
              class="hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {{ c.id }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ c.name }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ c.description }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ c.teacher?.name }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                <button
                  v-if="auth.isAdmin() || auth.isTeacher()"
                  @click.stop="openEditForm(c)"
                  class="text-blue-600 hover:text-blue-900"
                >
                  Edit
                </button>
                <button
                  v-if="auth.isAdmin()"
                  @click.stop="deleteClassroom(c.id)"
                  class="text-red-600 hover:text-red-900"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Students of Selected Classroom -->
      <div
        v-if="selectedClassroom"
        class="bg-white shadow-md rounded-xl border border-gray-200 overflow-x-auto m-6"
      >
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-800">
            Students in {{ selectedClassroom.name }}
          </h2>
          <h3 class="text-sm text-gray-600 mt-1">Teacher: {{ selectedClassroom.teacher.name }}</h3>
        </div>
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50 text-gray-700 uppercase text-xs font-semibold">
            <tr>
              <th class="px-6 py-3 text-left tracking-wider">ID</th>
              <th class="px-6 py-3 text-left tracking-wider">Name</th>
              <th class="px-6 py-3 text-left tracking-wider">Email</th>
              <th
                v-if="
                  auth.isAdmin() ||
                  (auth.isTeacher() && selectedClassroom.teacher_id === auth.state.user.id)
                "
                class="px-6 py-3 text-left tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="s in selectedClassroom.students"
              :key="s.id"
              class="hover:bg-gray-50 transition-colors duration-200"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {{ s.id }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ s.name }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ s.email }}</td>
              <td
                v-if="
                  auth.isAdmin() ||
                  (auth.isTeacher() && selectedClassroom.teacher_id === auth.state.user.id)
                "
                class="px-6 py-4 whitespace-nowrap text-sm font-medium"
              >
                <button
                  @click.stop="removeStudentFromClass(selectedClassroom.id, s.id)"
                  class="text-red-600 hover:text-red-900"
                >
                  Remove
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Create/Edit Form Modal -->
      <div v-if="showForm" class="modal-overlay" @click="closeForm">
        <div
          class="bg-white shadow-lg rounded-xl p-8 border border-gray-200 max-w-2xl mx-auto w-full"
          @click.stop
        >
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-900">
              {{ editMode ? 'Edit Classroom' : 'Add New Classroom' }}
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
          <form @submit.prevent="saveClassroom" class="space-y-4">
            <div class="grid grid-cols-1 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Classroom Name</label>
                <input
                  v-model="form.name"
                  required
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
                  placeholder="Enter classroom name"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  v-model="form.description"
                  required
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none placeholder-gray-400"
                  placeholder="Enter classroom description"
                ></textarea>
              </div>
              <div v-if="auth.isAdmin()">
                <label class="block text-sm font-medium text-gray-700 mb-2">Assigned Teacher</label>
                <select
                  v-model="form.teacher_id"
                  required
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option disabled value="">-- Select Teacher --</option>
                  <option v-for="t in teachers" :key="t.id" :value="t.id">
                    {{ t.name }} ({{ t.email }})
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
                <span>{{ editMode ? 'Update Classroom' : 'Create Classroom' }}</span>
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
import auth from '../store/auth'

const classrooms = ref([])
const loading = ref(false)
const error = ref(null)
const teachers = ref([])
const selectedClassroom = ref(null)

// Form state
const showForm = ref(false)
const editMode = ref(false)
const form = ref({ id: null, name: '', description: '', teacher_id: '' })

async function fetchTeachers() {
  try {
    const res = await api.get('/teachers')
    teachers.value = res.data.data
  } catch (e) {
    console.error('Failed to fetch teachers', e)
  }
}

// Fetch classrooms
async function fetchClassrooms() {
  loading.value = true
  error.value = null
  try {
    const res = await api.get('/classrooms')
    classrooms.value = res.data.data
  } catch (e) {
    console.error('Failed to fetch classrooms', e)
    error.value = 'Failed to fetch classrooms.'
  } finally {
    loading.value = false
  }
}

// View a classroom and its students
async function viewClassroom(id) {
  try {
    const res = await api.get(`/classrooms/${id}`)
    selectedClassroom.value = res.data.data ?? res.data
  } catch (e) {
    console.error('Failed to load classroom details', e)
  }
}

// Create Classroom
function openCreateForm() {
  form.value = { id: null, name: '', description: '', teacher_id: '' }
  editMode.value = false
  showForm.value = true
}

// Edit Classroom
function openEditForm(c) {
  form.value = { ...c }
  editMode.value = true
  showForm.value = true
}

// Close modal
function closeForm() {
  showForm.value = false
}

// Save Classroom
async function saveClassroom() {
  try {
    if (editMode.value) {
      await api.put(`/classrooms/${form.value.id}`, form.value)
    } else {
      await api.post('/classrooms', form.value)
    }
    fetchClassrooms()
    closeForm()
  } catch (e) {
    console.error('Failed to save classroom', e)
  }
}

// Delete Classroom
async function deleteClassroom(id) {
  if (!confirm('Are you sure you want to delete this classroom?')) return
  try {
    await api.delete(`/classrooms/${id}`)
    fetchClassrooms()
    if (selectedClassroom.value?.id === id) selectedClassroom.value = null
  } catch (e) {
    console.error('Failed to delete classroom', e)
  }
}

// Remove student from class
async function removeStudentFromClass(classroomId, studentId) {
  if (!confirm('Are you sure you want to remove this student from the class?')) return
  try {
    await api.delete(`/classrooms/${classroomId}/students/${studentId}`)
    viewClassroom(classroomId) // refresh classroom data
  } catch (e) {
    console.error('Failed to remove student from class', e)
  }
}

onMounted(() => {
  fetchClassrooms()
  fetchTeachers()
})
</script>
