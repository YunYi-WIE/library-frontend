import axios from 'axios'
import { Message } from 'element-ui'
import { getToken } from '@/utils/auth'

// 创建axios实例
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API,
  timeout: 10000
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    if (getToken()) {
      config.headers['Authorization'] = 'Bearer ' + getToken()
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const { data } = response
    if (data.code !== 200) {
      Message.error(data.message || 'Error')
      return Promise.reject(new Error(data.message || 'Error'))
    }
    return data
  },
  error => {
    Message.error(error.message || '请求失败')
    return Promise.reject(error)
  }
)

// 路由守卫 - 检查登录状态和权限
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const userInfoStr = localStorage.getItem('userInfo')
  let userInfo = {}
  
  try {
    userInfo = userInfoStr ? JSON.parse(userInfoStr) : {}
  } catch (error) {
    console.warn('解析用户信息失败:', error)
  }
  
  console.log('路由守卫检查:', {
    to: to.path,
    from: from.path,
    token: !!token,
    userInfo: userInfo,
    requiresAuth: to.meta.requiresAuth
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
    
    // 添加详细的用户信息检查
    if (!userInfo.id) {
      console.log('token存在但用户信息缺失，尝试获取用户信息')
      // 可以在这里添加重新获取用户信息的逻辑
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

export default service