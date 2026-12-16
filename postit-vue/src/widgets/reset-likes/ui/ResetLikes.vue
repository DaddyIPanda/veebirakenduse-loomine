<script setup>
// Resets every post's like count and reports storage failures to the user.
import { ref } from 'vue'
import { useStore } from 'vuex'

const store = useStore()
const errorMessage = ref('')

async function resetLikes() {
  errorMessage.value = ''
  try {
    await store.dispatch('resetAllLikes')
  } catch (error) {
    console.error('Failed to reset likes:', error)
    errorMessage.value = 'Could not reset likes. Please try again.'
  }
}
</script>

<template>
  <section class="reset-likes">
    <button class="reset-likes-button" type="button" @click="resetLikes">
      Reset all likes
    </button>
    <p v-if="errorMessage" class="reset-likes-error" role="alert">{{ errorMessage }}</p>
  </section>
</template>
