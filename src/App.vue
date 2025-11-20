<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App',
  mounted() {
    // 应用启动时强制检查登录状态
    this.checkAuthentication()
  },
  methods: {
    checkAuthentication() {
      const token = localStorage.getItem('token')
      const currentPath = this.$route.path
      
      console.log('App检查登录状态:', {
        token: !!token,
        currentPath: currentPath,
        isLoginPage: currentPath === '/login'
      })
      
      // 如果未登录且当前不是登录页，强制跳转到登录页
      if (!token) {
        if (currentPath !== '/login') {
          console.log('未登录，强制跳转到登录页')
          this.$router.push('/login')
        }
        return
      }
      
      // 如果已登录且当前是登录页，跳转到首页
      if (token && currentPath === '/login') {
        console.log('已登录，从登录页重定向到首页')
        this.$router.push('/')
        return
      }
    }
  },
  watch: {
    '$route'() {
      this.checkAuthentication()
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', 'SimHei', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  background-color: #f5f7fa;
  margin: 0;
  padding: 0;
}
</style>