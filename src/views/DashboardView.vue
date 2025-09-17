<template>
  <div>
    <AdminDashboard v-if="auth.isAdmin()" />
    <TeacherDashboard v-else-if="auth.isTeacher()" />
    <StudentDashboard v-else-if="auth.isStudent()" />
  </div>
</template>

<script setup>
import auth from '../store/auth'

import AdminDashboard from './AdminDashboard.vue'
import TeacherDashboard from './TeacherDashboard.vue'
import StudentDashboard from './StudentDashboard.vue'
</script>
