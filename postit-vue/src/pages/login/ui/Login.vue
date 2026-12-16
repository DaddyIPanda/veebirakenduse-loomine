<script setup>
// Sends credentials to the backend, saves the JWT and redirects to home.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ROUTES } from '../../../shared/config/routes'
import { request } from '../../../shared/api/api'

const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')

async function onSubmit() {
  error.value = ''
  try {
    const data = await request('/auth/login', 'POST', { email: email.value, password: password.value })
    localStorage.setItem('token', data.token)
    router.push(ROUTES.home)
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <main class="form-layout">
    <section class="form-card login-card">
      <h1>Login</h1>
      <form @submit.prevent="onSubmit">
        <input type="email" placeholder="Email" v-model="email" required>
        <input type="password" placeholder="Password" v-model="password" required>
        <button type="submit">Login</button>
        <span> Or </span>
        <RouterLink :to="ROUTES.signup"><button type="button">Signup</button></RouterLink>
      </form>
      <p v-if="error" role="alert">{{ error }}</p>
    </section>
  </main>
</template>
