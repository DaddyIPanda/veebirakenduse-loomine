<script setup>
// Collects the post body and sends it to the backend.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { request } from '../../../shared/api/api'
import { ROUTES } from '../../../shared/config/routes'

const router = useRouter()
const body = ref('')
const error = ref('')

async function onSubmit() {
  try {
    await request('/posts', 'POST', { body: body.value })
    router.push(ROUTES.home)
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <main class="form-layout">
    <section class="form-card">
      <h1>Add Post</h1>
      <form @submit.prevent="onSubmit">
        <div class="field">
          <label for="post-body">Body</label>
          <textarea id="post-body" rows="2" v-model="body" placeholder="body" required></textarea>
        </div>
        <button type="submit">Add</button>
      </form>
      <p v-if="error" role="alert">{{ error }}</p>
    </section>
  </main>
</template>
