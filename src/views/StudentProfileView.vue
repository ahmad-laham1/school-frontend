<template>
  <div class="max-w-2xl mx-auto bg-white shadow rounded-xl p-6 mt-10">
    <h1 class="text-2xl font-bold mb-6 text-gray-800">My Profile</h1>

    <form @submit.prevent="updateProfile" class="space-y-4">
      <!-- Name -->
      <div>
        <label class="block text-sm font-medium text-gray-700">Name</label>
        <input
          v-model="form.name"
          type="text"
          class="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
          required
        />
      </div>

      <!-- Email -->
      <div>
        <label class="block text-sm font-medium text-gray-700">Email</label>
        <input
          v-model="form.email"
          type="email"
          class="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
          required
        />
      </div>

      <!-- Date of Birth -->
      <div>
        <label class="block text-sm font-medium text-gray-700">Date of Birth</label>
        <input
          v-model="form.date_of_birth"
          type="date"
          class="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <!-- Save Button -->
      <button
        type="submit"
        class="w-full bg-primary-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-primary-700 transition"
      >
        💾 Save Changes
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api/axios'
import auth from '../store/auth'

const form = ref({
  name: '',
  email: '',
  date_of_birth: '',
  classroom: null,
})

async function loadProfile() {
  try {
    const { data } = await api.get('/student/profile', {
      headers: { Authorization: `Bearer ${auth.state.token}` },
    })
    form.value = data.student || data.data // adjust depending on API response
  } catch (err) {
    console.error('Failed to load profile:', err)
  }
}

async function updateProfile() {
  try {
    await api.put('/student/profile', form.value, {
      headers: { Authorization: `Bearer ${auth.state.token}` },
    })
    alert('✅ Profile updated successfully!')
  } catch (err) {
    console.error(err)
    alert('❌ Failed to update profile')
  }
}

onMounted(loadProfile)
</script>
