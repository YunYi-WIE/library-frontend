import Vue from 'vue'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import App from './App.vue'
import router from './router'
import store from './store'

Vue.use(ElementUI)

Vue.config.productionTip = false

// 应用启动时强制检查
const token = localStorage.getItem('token')
const currentPath = window.location.pathname

console.log('应用启动检查:', {
  token: !!token,
  currentPath: currentPath
})

// 如果未登录且不在登录页，强制跳转到登录页
if (!token && currentPath !== '/login') {
  window.location.href = '/login'
  console.log('强制跳转到登录页')
}

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')