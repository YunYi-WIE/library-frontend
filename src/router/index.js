import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { 
      title: '登录',
      guest: true // 标记为访客页面，已登录用户不应访问
    }
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { 
      title: '首页',
      requiresAuth: true // 需要登录
    }
  },
  {
    path: '/books/search',
    name: 'BookSearch',
    component: () => import('@/views/books/BookSearch.vue'),
    meta: { 
      title: '图书检索',
      requiresAuth: true
    }
  },
  // router/index.js
{
  path: '/books/:id',
  name: 'BookDetail',
  component: () => import('@/views/books/BookDetail.vue'),
  meta: { requiresAuth: true, title: '图书详情' }
},
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/user/Profile.vue'),
    meta: { 
      title: '个人中心',
      requiresAuth: true
    }
  },
  {
    path: '/my-borrowings',
    name: 'MyBorrowings',
    component: () => import('@/views/user/MyBorrowings.vue'),
    meta: { 
      title: '我的借阅',
      requiresAuth: true
    }
  },
  {
    path: '*',
    redirect: '/'
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 路由守卫 - 检查登录状态
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  
  console.log('路由守卫检查:', {
    from: from.path,
    to: to.path,
    token: !!token,
    requiresAuth: to.meta.requiresAuth,
    isGuestPage: to.meta.guest
  })
  
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 图书馆管理系统`
  }
  
  // 检查是否需要登录
  if (to.meta.requiresAuth) {
    if (!token) {
      console.log('需要认证，但未登录，重定向到登录页')
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
      return
    }
  }
  
  // 已登录用户访问guest页面时重定向到首页
  if (to.meta.guest && token) {
    console.log('已登录用户访问guest页面，重定向到首页')
    next('/')
    return
  }
  
  console.log('允许导航到:', to.path)
  next()
})

export default router