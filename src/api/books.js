// src/api/books.js
import request from '@/utils/request'

// 获取图书列表
export function getBookList(params) {
  return request({
    url: '/api/books/page',
    method: 'get',
    params
  })
}

// 获取图书详情 - 修正为正确的API路径
export function getBookDetail(id) {
  return request({
    url: `/api/books/${id}`,  // 使用正确的路径
    method: 'get'
  })
}

// 新增图书
export function addBook(data) {
  return request({
    url: '/api/books',
    method: 'post',
    data
  })
}

// 更新图书
export function updateBook(data) {
  return request({
    url: '/api/books',
    method: 'put',
    data
  })
}

// 删除图书
export function deleteBook(id) {
  return request({
    url: `/api/books/${id}`,
    method: 'delete'
  })
}

// 借阅图书 - 修正参数格式
export function borrowBook(data) {
  return request({
    url: '/api/borrow/borrowBook',
    method: 'post',
    params: data 
  })
}

// 搜索图书
export function searchBooks(keyword) {
  return request({
    url: '/api/books/search',
    method: 'get',
    params: { keyword }
  })
}

// 获取图书分类
export function getBookCategories() {
  return request({
    url: '/category/list',
    method: 'get'
  })
}

// 获取借阅统计 - 修正路径
export function getBorrowStats(bookId) {
  return request({
    url: `/bookDetail/borrowStats/${bookId}`,
    method: 'get'
  })
}

// 归还图书
export function returnBook(id) {
  return request({
    url: `/api/books/return/${id}`,
    method: 'post'
  })
}

// 高级搜索
export function advancedSearch(params) {
  return request({
    url: '/api/books/search/advanced',
    method: 'get',
    params
  })
}

// 根据分类查询
export function getBooksByCategory(categoryId) {
  return request({
    url: `/api/books/category/${categoryId}`,
    method: 'get'
  })
}

// 获取可借阅图书
export function getAvailableBooks(params) {
  return request({
    url: '/api/books/available',
    method: 'get',
    params
  })
}

export function saveBookDetail(data) {
  return request({
    url: '/bookDetail/save',
    method: 'post',
    data
  })
}

// 检查ISBN是否已存在 - 修正API路径
export function checkIsbnExists(isbn) {
  return request({
    url: '/api/books/checkIsbn', // 确保路径正确
    method: 'get',
    params: { isbn }
  })
}

// 根据ISBN查询图书信息
export function getBookByIsbn(isbn) {
  return request({
    url: '/api/books/byIsbn',
    method: 'get',
    params: { isbn }
  })
}