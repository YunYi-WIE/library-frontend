// src/utils/request.js
import axios from 'axios'
import { Message, MessageBox } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'

// 创建 axios 实例
const service = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 15000, // 增加超时时间
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 显示加载提示
    if (config.showLoading !== false) {
      store.commit('SET_LOADING', true)
    }

    // 添加 token
    if (store.getters.token) {
      config.headers['Authorization'] = `Bearer ${getToken()}`
    }

    // 添加时间戳防止缓存
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: new Date().getTime()
      }
    }

    console.log(`🚀🚀 发起请求: ${config.method?.toUpperCase()} ${config.url}`, config.params || config.data)

    return config
  },
  error => {
    // 关闭加载提示
    if (error.config?.showLoading !== false) {
      store.commit('SET_LOADING', false)
    }
    console.error('❌❌ 请求错误:', error)
    Message({
      message: '请求发送失败，请检查网络连接',
      type: 'error',
      duration: 3000
    })
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    // 关闭加载提示
    if (response.config?.showLoading !== false) {
      store.commit('SET_LOADING', false)
    }
    
    console.log(`✅ 请求成功: ${response.config.url}`, response.data)

    const res = response.data
    
    if (res !== null && typeof res === 'object') {
      const code = res.code || res.status
      const success = res.code === 200 || res.code === 0 || res.success === true || res.status === 'success'
      
      if (!success) {
        const message = res.message || res.msg || '请求失败'
        
        Message({
          message: message,
          type: 'error',
          duration: 5000,
          showClose: true
        })
        
        // 特殊状态码处理
        if (code === 401 || code === 403) {
          MessageBox.confirm('登录状态已过期，请重新登录', '确认登出', {
            confirmButtonText: '重新登录',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            store.dispatch('user/resetToken').then(() => {
              location.reload()
            })
          })
        }
        
        return Promise.reject(new Error(message))
      } else {
        return {
          code: code || 200,
          data: res.data || res.result || res,
          message: res.message || res.msg || 'success',
          success: true
        }
      }
    } else {
      return {
        code: 200,
        data: res,
        message: 'success',
        success: true
      }
    }
  },
  error => {
    // 关闭加载提示
    if (error.config?.showLoading !== false) {
      store.commit('SET_LOADING', false)
    }
    
    console.error('❌❌ 响应错误:', error)
    
    let message = '网络错误'
    
    if (error.response) {
      // 服务器返回错误状态码
      const status = error.response.status
      const data = error.response.data
      
      switch (status) {
        case 400:
          message = data.message || '请求参数错误'
          break
        case 401:
          message = '未授权，请重新登录'
          // 触发登出
          store.dispatch('user/resetToken').then(() => {
            location.reload()
          })
          break
        case 403:
          message = '拒绝访问'
          break
        case 404:
          message = `请求地址不存在: ${error.config.url}`
          // 对于404错误，不显示错误提示，直接返回模拟数据
          console.warn('⚠️  API端点不存在，前端将使用模拟数据')
          return Promise.reject(error) // 直接抛出错误，由具体业务处理
        case 405:
          message = '请求方法不被允许'
          break
        case 408:
          message = '请求超时'
          break
        case 500:
          message = '服务器内部错误'
          break
        case 501:
          message = '服务未实现'
          break
        case 502:
          message = '网关错误'
          break
        case 503:
          message = '服务不可用'
          break
        case 504:
          message = '网关超时'
          break
        default:
          message = `网络错误 (${status})`
      }
      
      // 从错误响应中提取消息
      if (data && data.message) {
        message = data.message
      }
    } else if (error.request) {
      // 请求已发出但没有收到响应
      if (error.code === 'ECONNABORTED') {
        message = '请求超时，请检查网络连接'
      } else {
        message = '网络异常，请检查网络连接'
      }
    } else {
      // 其他错误
      message = error.message
    }
    
    // 对于非404错误显示提示
    if (error.response?.status !== 404) {
      Message({
        message: message,
        type: 'error',
        duration: 5000,
        showClose: true
      })
    }
    
    return Promise.reject(error)
  }
)

// 扩展 axios 实例方法
service.install = (Vue) => {
  Vue.prototype.$http = service
}

// 通用请求方法
export const http = {
  get(url, params = {}, config = {}) {
    return service.get(url, { ...config, params })
  },
  
  post(url, data = {}, config = {}) {
    return service.post(url, data, config)
  },
  
  put(url, data = {}, config = {}) {
    return service.put(url, data, config)
  },
  
  delete(url, params = {}, config = {}) {
    return service.delete(url, { ...config, params })
  },
  
  upload(url, file, config = {}) {
    const formData = new FormData()
    formData.append('file', file)
    return service.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  download(url, params = {}, filename = 'download') {
    return service.get(url, {
      params,
      responseType: 'blob'
    }).then(response => {
      const blob = new Blob([response.data])
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = filename
      link.click()
      window.URL.revokeObjectURL(downloadUrl)
    })
  }
}

// 工具函数
export function showMessage(message, type = 'success', duration = 3000) {
  Message({
    message,
    type,
    duration,
    showClose: true
  })
}

export function showSuccess(message, duration = 3000) {
  showMessage(message, 'success', duration)
}

export function showError(message, duration = 5000) {
  showMessage(message, 'error', duration)
}

export function showWarning(message, duration = 4000) {
  showMessage(message, 'warning', duration)
}

export function showInfo(message, duration = 3000) {
  showMessage(message, 'info', duration)
}

// 模拟数据请求函数（用于API不可用时）
export const mockRequest = {
  get(url, params = {}) {
    console.log(`🔄 使用模拟数据: GET ${url}`, params)
    return new Promise((resolve) => {
      setTimeout(() => {
        // 根据URL返回不同的模拟数据
        const mockData = generateMockData(url, params)
        resolve({ 
          code: 200, 
          data: mockData, 
          message: '模拟数据请求成功',
          success: true 
        })
      }, 500) // 模拟网络延迟
    })
  },
  
  post(url, data = {}) {
    console.log(`🔄 使用模拟数据: POST ${url}`, data)
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ 
          code: 200, 
          data: { id: Date.now(), ...data },
          message: '模拟数据操作成功',
          success: true 
        })
      }, 500)
    })
  }
}

// 生成模拟数据
function generateMockData(url, params) {
  if (url.includes('/books')) {
    return generateMockBooksData(url, params)
  } else if (url.includes('/categories')) {
    return generateMockCategoriesData()
  } else if (url.includes('/borrow')) {
    return generateMockBorrowData(url, params)
  }
  
  return { message: '模拟数据' }
}

function generateMockBooksData(url, params) {
  const mockBooks = [
    {
      id: 1,
      title: 'Vue.js设计与实现',
      author: '霍春阳',
      category: '前端开发',
      publisher: '人民邮电出版社',
      price: 89.90,
      availableCopies: 7,
      status: 1,
      isbn: '9787115542612',
      publishDate: '2022-01-01',
      description: '深入讲解Vue.js框架设计与实现原理'
    },
    {
      id: 2,
      title: 'JavaScript高级程序设计',
      author: '马特·弗里斯比',
      category: '前端开发',
      publisher: '人民邮电出版社',
      price: 129.00,
      availableCopies: 5,
      status: 1,
      isbn: '9787115275790',
      publishDate: '2020-06-01',
      description: 'JavaScript经典教程'
    },
    {
      id: 3,
      title: '深入理解Java虚拟机',
      author: '周志明',
      category: '后端开发',
      publisher: '机械工业出版社',
      price: 119.00,
      availableCopies: 3,
      status: 1,
      isbn: '9787111421900',
      publishDate: '2019-12-01',
      description: '深入剖析JVM内部机制'
    }
  ]
  
  if (url.includes('/search')) {
    // 搜索功能模拟
    let result = [...mockBooks]
    if (params.title) {
      result = result.filter(book => book.title.includes(params.title))
    }
    if (params.category) {
      result = result.filter(book => book.category === params.category)
    }
    return {
      books: result,
      total: result.length,
      page: params.page || 1,
      limit: params.limit || 10
    }
  } else if (url.includes('/detail')) {
    // 详情模拟
    const bookId = parseInt(url.split('/').pop())
    return mockBooks.find(book => book.id === bookId) || mockBooks[0]
  }
  
  return mockBooks
}

function generateMockCategoriesData() {
  return [
    { id: 1, name: '前端开发' },
    { id: 2, name: '后端开发' },
    { id: 3, name: '移动开发' },
    { id: 4, name: '人工智能' },
    { id: 5, name: '数据库' }
  ]
}

function generateMockBorrowData(url, params) {
  if (url.includes('/records')) {
    return [
      {
        id: 1,
        bookId: params.bookId,
        readerName: '张三',
        borrowDate: '2024-01-15',
        dueDate: '2024-02-15',
        actualReturnDate: '2024-02-10',
        status: 1
      }
    ]
  }
  return { success: true, message: '操作成功' }
}

// 智能请求函数（自动降级到模拟数据）
export const smartRequest = {
  async get(url, params = {}, config = {}) {
    try {
      const response = await service.get(url, { ...config, params })
      return response
    } catch (error) {
      if (error.response?.status === 404) {
        console.warn(`📋 API不存在，使用模拟数据: ${url}`)
        return mockRequest.get(url, params)
      }
      throw error
    }
  },
  
  async post(url, data = {}, config = {}) {
    try {
      const response = await service.post(url, data, config)
      return response
    } catch (error) {
      if (error.response?.status === 404) {
        console.warn(`📋 API不存在，使用模拟数据: ${url}`)
        return mockRequest.post(url, data)
      }
      throw error
    }
  }
}

export default service