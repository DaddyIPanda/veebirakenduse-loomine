<script setup lang="ts">
// Controls the profile menu, handles logout, and closes when clicking outside.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { logout } from '../../../shared/api/api'
import { ROUTES } from '../../../shared/config/routes'

const router = useRouter()
const isOpen = ref(false)
const containerRef = ref<HTMLElement | null>(null)

function toggle() {
  isOpen.value = !isOpen.value
}

function handleDocClick(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    isOpen.value = false
  }
}

function handleLogout() {
  logout()
  isOpen.value = false
  router.push(ROUTES.login)
}

onMounted(() => document.addEventListener('click', handleDocClick))
onBeforeUnmount(() => document.removeEventListener('click', handleDocClick))
</script>

<template>
  <div class="profile-menu-container" ref="containerRef">
    <a class="profile" href="#" id="profileBtn" aria-label="User menu" @click.prevent="toggle">
      <span class="material-symbols-outlined">account_circle</span>
    </a>

    <div class="dropdown-menu" :class="{ show: isOpen }" id="profileDropdown">
      <div class="dropdown-header">
        <strong>Jaan Tamm</strong>
        <span>jaan.tamm@example.com</span>
      </div>
      <hr>
      <button type="button" class="logout-btn" @click="handleLogout">Logout</button>
    </div>
  </div>
</template>
