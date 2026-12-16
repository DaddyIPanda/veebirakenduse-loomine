<script setup>
// Loads posts from the backend into Vuex; offers logout, add post, delete all and reset likes.
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { request, logout } from '../../../shared/api/api'
import { ROUTES } from '../../../shared/config/routes'
import PostCard from '../../../shared/ui/components/PostCard.vue'
import ResetLikes from '../../../widgets/reset-likes/ui/ResetLikes.vue'

const store = useStore()
const router = useRouter()
const posts = computed(() => store.getters.sortedPosts)
const error = ref('')

async function loadPosts() {
  try {
    const data = await request('/posts')
    store.commit('SET_POSTS', data)
  } catch (e) {
    error.value = e.message
  }
}

onMounted(loadPosts)

function onLogout() {
  logout()
  router.push(ROUTES.login)
}

async function onDeleteAll() {
  try {
    await request('/posts', 'DELETE')
    await loadPosts()
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <main class="feed-layout">
    <aside class="side-panel"></aside>
    <section class="feed">
      <div class="posts-list">
        <PostCard v-for="post in posts" :key="post.id" :post="post" />
        <p v-if="!posts.length && !error">No posts yet.</p>
        <p v-if="error" role="alert">{{ error }}</p>
      </div>
      <div class="field">
        <button type="button" @click="onDeleteAll">Delete all</button>
      </div>
    </section>
    <aside class="side-panel"></aside>
  </main>
  <ResetLikes />
</template>