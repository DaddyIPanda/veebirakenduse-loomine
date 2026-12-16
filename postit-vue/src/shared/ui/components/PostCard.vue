<script setup>
// Renders one backend post: clicking the text opens the post, the button likes it (Vuex).
import { computed, ref } from 'vue'
import { useStore } from 'vuex'

const props = defineProps({
  post: {
    type: Object,
    required: true
  }
})
const store = useStore()

const likeCount = computed(() => store.getters.likeCount(props.post.id))
const likeError = ref('')

async function onLike() {
  likeError.value = ''
  try {
    await store.dispatch('likePost', props.post.id)
  } catch (error) {
    console.error('Failed to save like:', error)
    likeError.value = 'Could not save this like. Please try again.'
  }
}

function formatDate(isoString) {
  const date = new Date(isoString)
  if (isNaN(date.getTime())) return isoString
  return date.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })
}

const dateText = computed(() => props.post.created_at ? formatDate(props.post.created_at) : 'Unknown date')
</script>

<template>
  <article class="post">
    <RouterLink :to="`/post/${post.id}`">
      <p>{{ post.body }}</p>
      <time :datetime="post.created_at">{{ dateText }}</time>
    </RouterLink>

    <button type="button" class="like-icon" aria-label="Like this post" @click="onLike">
      👍 <span>{{ likeCount }}</span>
    </button>
    <p v-if="likeError" role="alert">{{ likeError }}</p>
  </article>
</template>
