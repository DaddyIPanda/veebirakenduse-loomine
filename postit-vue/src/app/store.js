// Keeps posts loaded from the backend plus like counts, which are stored only in this browser.
import { createStore } from 'vuex'

const LIKE_COUNTS_STORAGE_KEY = 'snatchpost-like-counts'

function readSavedLikeCounts() {
  let savedCounts
  try {
    savedCounts = window.localStorage.getItem(LIKE_COUNTS_STORAGE_KEY)
  } catch (error) {
    console.error('Failed to read saved like counts:', error)
    return {}
  }

  if (!savedCounts) return {}

  let parsedCounts
  try {
    parsedCounts = JSON.parse(savedCounts)
  } catch (error) {
    console.error('Failed to parse saved like counts:', error)
    return {}
  }

  if (parsedCounts && typeof parsedCounts === 'object' && !Array.isArray(parsedCounts)) {
    return parsedCounts
  }

  console.error('Saved like counts must be an object.')
  return {}
}

// Backend posts have no "likes" field, so the count comes from localStorage (or 0).
function postsWithLikes(posts, savedCounts) {
  return posts.map((post) => {
    const savedCount = savedCounts[post.id]
    const likes = Number.isFinite(savedCount) && savedCount >= 0 ? savedCount : 0
    return { ...post, likes }
  })
}

function persistLikeCounts(posts, preserveExisting = false) {
  const counts = preserveExisting ? readSavedLikeCounts() : {}
  posts.forEach((post) => {
    counts[post.id] = post.likes
  })
  window.localStorage.setItem(LIKE_COUNTS_STORAGE_KEY, JSON.stringify(counts))
}

export default createStore({
  state: {
    posts: [],
  },
  getters: {
    sortedPosts(state) {
      return [...state.posts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    },
    likeCount: (state) => (postId) => state.posts.find((post) => post.id === postId)?.likes ?? 0,
  },
  mutations: {
    // Replaces the list with posts fresh from the backend, keeping saved likes.
    SET_POSTS(state, posts) {
      state.posts = postsWithLikes(posts, readSavedLikeCounts())
    },
    INCREMENT_LIKE(state, postId) {
      const post = state.posts.find((item) => item.id === postId)
      if (post) post.likes += 1
    },
    RESET_LIKES(state) {
      state.posts.forEach((post) => {
        post.likes = 0
      })
    },
  },
  actions: {
    likePost({ commit, state }, postId) {
      const post = state.posts.find((item) => item.id === postId)
      if (!post) throw new Error(`Post ${postId} was not found.`)

      // Persist the next count before changing Vuex state so failed writes are visible.
      const updatedPosts = state.posts.map((item) => (
        item.id === postId ? { ...item, likes: item.likes + 1 } : item
      ))
      persistLikeCounts(updatedPosts, true)
      commit('INCREMENT_LIKE', postId)
    },
    resetAllLikes({ commit, state }) {
      persistLikeCounts(state.posts.map((post) => ({ ...post, likes: 0 })))
      commit('RESET_LIKES')
    },
  },
})
