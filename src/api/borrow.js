// src/api/borrow.js
import request from '@/utils/request'

// 获取图书借阅记录
export function getBookBorrowRecords(bookId) {
  return request({
    url: `/api/borrow/bookRecords/${bookId}`,
    method: 'get'
  })
}

// 获取用户借阅记录
export function getUserBorrowRecords(userId) {
  return request({
    url: `/api/borrow/userRecords/${userId}`,
    method: 'get'
  })
}

// 获取用户逾期记录数量 - 修复参数传递
export function getUserOverdueCount(userId) {
  return request({
    url: `/api/borrow/userOverdueCount/${userId}`,
    method: 'get'
  })
}

// 归还图书
export function returnBook(recordId) {
  return request({
    url: `/api/borrow/returnBook/${recordId}`,
    method: 'post'
  })
}

// 续借图书
export function renewBook(recordId, renewDays = 15) {
  return request({
    url: `/api/borrow/renew/${recordId}`,
    method: 'post',
    params: { renewDays }
  })
}

// 分页查询借阅记录
export function getBorrowRecordsPage(params) {
  return request({
    url: '/api/borrow/page',
    method: 'get',
    params
  })
}

// 获取逾期记录
export function getOverdueRecords() {
  return request({
    url: '/api/borrow/overdueRecords',
    method: 'get'
  })
}

// 检查用户是否有逾期记录
export function checkUserOverdue(userId) {
  return request({
    url: `/api/borrow/checkOverdue/${userId}`,
    method: 'get'
  })
}

// 获取借阅统计
export function getBorrowStats() {
  return request({
    url: '/api/borrow/stats',
    method: 'get'
  })
}



// 删除借阅记录
export function deleteBorrowRecord(id) {
  return request({
    url: `/api/borrow/delete/${id}`,
    method: 'delete'
  })
}

export default {
  getBookBorrowRecords,
  getUserBorrowRecords,
  getUserOverdueCount,
  returnBook,
  renewBook,
  getBorrowRecordsPage,
  getOverdueRecords,
  checkUserOverdue,
  getBorrowStats,
  deleteBorrowRecord
}