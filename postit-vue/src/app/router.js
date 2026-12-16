// Maps application URLs to the page components rendered by the app shell.
import { createRouter, createWebHashHistory } from 'vue-router'
import { ROUTES } from '../shared/config/routes'

const routes = [
  { path: ROUTES.home, component: () => import('../pages/home/ui/Home.vue'), meta: { requiresAuth: true } },
  { path: ROUTES.add, component: () => import('../pages/add-post/ui/AddPost.vue'), meta: { requiresAuth: true } },
  { path: ROUTES.post, component: () => import('../pages/post/ui/Post.vue'), meta: { requiresAuth: true } },
  { path: ROUTES.contacts, component: () => import('../pages/contacts/ui/Contacts.vue') },
  { path: ROUTES.login, component: () => import('../pages/login/ui/Login.vue') },
  { path: ROUTES.signup, component: () => import('../pages/singup/ui/Signup.vue') },
]

export function createAppRouter() {
  const router = createRouter({
    history: createWebHashHistory(),
    routes,
  })

  router.beforeEach((to) => {
    const loggedIn = !!localStorage.getItem('token')
    if (to.meta.requiresAuth && !loggedIn) return ROUTES.login
  })

  return router
}

export default createAppRouter()
