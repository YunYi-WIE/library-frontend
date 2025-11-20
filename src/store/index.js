import Vue from 'vue'
import Vuex from 'vuex'
import auth from './modules/auth'
import books from './modules/books'
import borrow from './modules/borrow'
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
    auth,
    books,
    borrow,
    user
  }
})