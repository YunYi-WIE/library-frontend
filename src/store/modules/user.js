// src/store/modules/user.js
import { login as loginApi } from '@/api/user'; // 导入API函数
import { removeToken } from '@/utils/auth'; // 只导入需要的 removeToken

const getSafeJSON = (key) => {
  try {
    const item = localStorage.getItem(key);
    return item && item !== 'undefined' && item !== 'null'
      ? JSON.parse(item)
      : null;
  } catch (error) {
    console.error(`解析 ${key} 失败:`, error);
    localStorage.removeItem(key);
    return null;
  }
};

const state = {
  token: localStorage.getItem('token') || '',
  userInfo: getSafeJSON('userInfo') || {},
};

const mutations = {
  SET_TOKEN: (state, token) => {
    state.token = token;
    localStorage.setItem('token', token);
  },
  SET_USER_INFO: (state, userInfo) => {
    state.userInfo = userInfo;
    localStorage.setItem('userInfo', JSON.stringify(userInfo));
  },
  CLEAR_USER_INFO: (state) => {
    state.token = '';
    state.userInfo = {};
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    removeToken();
  },
};

const actions = {
  // 登录action
  login({ commit }, loginForm) {
    return new Promise((resolve, reject) => {
      loginApi(loginForm)
        .then((response) => {
          const { data } = response;
          commit('SET_TOKEN', data.token);
          commit('SET_USER_INFO', data.user);
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  // 退出登录action
  logout({ commit }) {
    return new Promise((resolve) => {
      commit('CLEAR_USER_INFO');
      resolve();
    });
  },

  // 更新用户信息
  updateUserInfo({ commit }, userInfo) {
    commit('SET_USER_INFO', userInfo);
  },
};

const getters = {
  token: (state) => state.token,
  userInfo: (state) => state.userInfo,
  isLoggedIn: (state) => !!state.token,
  isAdmin: (state) => state.userInfo && state.userInfo.role === 1,
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
