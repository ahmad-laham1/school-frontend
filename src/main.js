import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import auth from './store/auth'
import './assets/main.css'

const app = createApp(App)

// Restore user if token exists
if (auth.state.token) {
  auth.fetchUser().catch(() => {
    auth.logout()
    router.push('/login')
  })
}

app.use(router)
app.mount('#app')
