import { createRouter, createWebHistory } from 'vue-router'
import Navbar from '@/components/Navbar.vue'

const routes = [
  // 登录页（独立，不使用 Navbar 布局）
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  // 主应用页面（带 Navbar）
  {
    path: '/',
    component: Navbar,
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/Home.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'culture',
        name: 'Culture',
        component: () => import('@/views/Culture.vue'),
        meta: { title: '非遗文化', requiresAuth: true }
      },
      {
        path: 'tutorial',
        name: 'Tutorial',
        component: () => import('@/views/Tutorial.vue'),
        meta: { title: '制作教程', requiresAuth: true }
      },
      {
        path: 'ai',
        name: 'AI',
        component: () => import('@/views/AI.vue'),
        meta: { title: 'AI助手', requiresAuth: true }
      },
      {
        path: 'upload',
        name: 'Upload',
        component: () => import('@/views/Upload.vue'),
        meta: { title: '作品上传', requiresAuth: true }
      },
      {
        path: 'card',
        name: 'Card',
        component: () => import('@/views/Card.vue'),
        meta: { title: '我的作品', requiresAuth: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 路由守卫：未登录时跳转到登录页
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('buhua_token')

  if (to.meta.requiresAuth && !token) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else if (to.path === '/login' && token) {
    // 已登录用户访问登录页，跳转首页
    next({ path: '/' })
  } else {
    next()
  }
})

router.afterEach((to) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} - 布糊画文化体验平台`
  }
})

export default router
