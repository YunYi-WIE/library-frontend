import Vue from 'vue'
import Vuex from 'vuex'
import user from './modules/user'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    loading: false
  },
  mutations: {
    SET_LOADING: (state, loading) => {
      state.loading = loading
    }
  },
  getters: {
    loading: state => state.loading
  },
  modules: {
    user
  }
})