import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import auth from '../store/auth'
import ClassroomsView from '@/views/ClassroomsView.vue'
import StudentsView from '@/views/StudentsView.vue'
import UserView from '@/views/UserView.vue'

// Create router
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guest: true }, // only visible to guests
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true }, // only visible if logged in
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/login', // any unknown route → login
    },
    {
      path: '/classrooms',
      name: 'classrooms',
      component: ClassroomsView,
      meta: { requiresAuth: true },
    },
    {
      path: '/students',
      name: 'students',
      component: StudentsView,
      meta: { requiresAuth: true },
    },

    {
      path: '/users',
      name: 'users',
      component: UserView,
      meta: { requiresAuth: true, requiresAdmin: true }, // only visible if admin
    },
    {
      path: '/student/profile',
      name: 'StudentProfile',
      component: () => import('@/views/StudentProfileView.vue'),
      meta: { requiresAuth: true, role: 'student' },
    },
  ],
})

// Global navigation guard
router.beforeEach((to, from, next) => {
  const isAuthenticated = !!auth.state.token
  const user = auth.state.user // should hold {id, name, role, ...}

  if (to.meta.requiresAuth && !isAuthenticated) {
    // Not logged in → go to login
    next('/login')
  } else if (to.meta.requiresAdmin && user?.role !== 'admin') {
    // Route is admin-only but user is not admin
    next('/dashboard')
  } else if (to.meta.guest && isAuthenticated) {
    // Already logged in → go to dashboard
    next('/dashboard')
  } else {
    next()
  }
})

export default router
