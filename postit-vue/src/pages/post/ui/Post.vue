<script setup>
// "A post" page: shows one post; only its owner can update or delete it.
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { request, getUserId } from '../../../shared/api/api'
import { ROUTES } from '../../../shared/config/routes'

const route = useRoute()   // gives access to the URL, e.g. route.params.id
const router = useRouter() // used to navigate to another page in code
const body = ref('')       // text in the textarea (two-way bound with v-model)
const error = ref('')      // message shown to the user when a request fails
const isOwner = ref(false) // controls whether Update/Delete are visible

// Runs once when the page opens: loads the post from the backend.
onMounted(async () => {
  try {
    const post = await request(`/posts/${route.params.id}`)
    body.value = post.body
    // Compare the post's author with the logged-in user to decide which buttons to show.
    // This is only for the user interface; the server enforces the real rule (ownsPost).
    isOwner.value = post.user_id === getUserId()
  } catch (e) {
    error.value = e.message
  }
})

// Update button: saves the edited text, then returns to the home page.
async function onUpdate() {
  try {
    await request(`/posts/${route.params.id}`, 'PUT', { body: body.value })
    router.push(ROUTES.home)
  } catch (e) {
    error.value = e.message // e.g. "Not your post" if the server refuses
  }
}

// Delete button: removes this post, then returns to the home page.
async function onDelete() {
  try {
    await request(`/posts/${route.params.id}`, 'DELETE')
    router.push(ROUTES.home)
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <main class="form-layout">
    <section class="form-card">
      <h1>A Post</h1>
      <div class="field">
        <label for="post-body">Body</label>
      <!-- readonly for non-owners: they can read the post but not edit it -->
        <textarea id="post-body" rows="4" v-model="body" :readonly="!isOwner"></textarea>
      </div>
      <div v-if="isOwner" class="field">
        <button type="button" @click="onUpdate">Update</button>
        <button type="button" @click="onDelete">Delete</button>
      </div>
      <!-- Shown only when something went wrong -->
      <p v-if="error" role="alert">{{ error }}</p>
    </section>
  </main>
</template>