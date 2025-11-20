const getSafeJSON = (key) => {
  try {
    const item = localStorage.getItem(key)
    return item && item !== 'undefined' ? JSON.parse(item) : null
  } catch (error) {
    console.error(`解析 ${key} 失败:`, error)
    localStorage.removeItem(key) // 清除无效数据
    return null
  }
}

const state = {
  token: getSafeJSON('token'),
  user: getSafeJSON('user')
}

const mutations = {
  SET_TOKEN: (state, token) => {
    state.token = token
    localStorage.setItem('token', token)
  },
  SET_USER_INFO: (state, userInfo) => {
    state.userInfo = userInfo
    localStorage.setItem('userInfo', JSON.stringify(userInfo))
  },
  CLEAR_AUTH: (state) => {
    state.token = ''
    state.userInfo = {}
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }
}

const actions = {
  // 登录
  login({ commit }, { token, userInfo }) {
    commit('SET_TOKEN', token)
    commit('SET_USER_INFO', userInfo)
  },
  
  // 登出
  logout({ commit }) {
    commit('CLEAR_AUTH')
  },
  
  // 更新用户信息
  updateUserInfo({ commit }, userInfo) {
    commit('SET_USER_INFO', userInfo)
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}