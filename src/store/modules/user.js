// store/modules/user.js
import { login } from '@/api/user' // 添加导入

const state = {
  userInfo: null,
  token: localStorage.getItem('token') || null
}

const mutations = {
  SET_USER_INFO(state, userInfo) {
    state.userInfo = userInfo
  },
  SET_TOKEN(state, token) {
    state.token = token
    localStorage.setItem('token', token)
  },
  CLEAR_USER(state) {
    state.userInfo = null
    state.token = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }
}

const actions = {
  async login({ commit }, loginData) {
    try {
      const response = await login(loginData)
      if (response.code === 200) {
        commit('SET_TOKEN', response.data.token)
        commit('SET_USER_INFO', response.data.userInfo)
        localStorage.setItem('userInfo', JSON.stringify(response.data.userInfo))
        return Promise.resolve(response)
      }
    } catch (error) {
      return Promise.reject(error)
    }
  }
}

// 添加导出
export default {
  namespaced: true,
  state,
  mutations,
  actions
}