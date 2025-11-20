import { getBooks } from '@/api/books'

const state = {
  books: [],
  pagination: {
    current: 1,
    size: 10,
    total: 0
  }
}

const mutations = {
  SET_BOOKS: (state, books) => {
    state.books = books
  },
  SET_PAGINATION: (state, pagination) => {
    state.pagination = pagination
  }
}

const actions = {
  async fetchBooks({ commit }, params) {
    try {
      const response = await getBooks(params)
      commit('SET_BOOKS', response.data.records)
      commit('SET_PAGINATION', {
        current: response.data.current,
        size: response.data.size,
        total: response.data.total
      })
    } catch (error) {
      console.error('获取图书失败', error)
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}