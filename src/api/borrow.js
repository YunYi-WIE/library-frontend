// src/api/borrow.js
import request from '@/utils/request'

// 获取图书借阅记录
export function getBookBorrowRecords(bookId) {
  return request({
    url: `/borrow/book/${bookId}/records`,
    method: 'get'
  })
}

// 获取用户借阅记录
export function getUserBorrowRecords(userId) {
  return request({
    url: `/borrow/user/${userId}/records`,
    method: 'get'
  })
}

// 归还图书
export function returnBook(recordId) {
  return request({
    url: `/borrow/return/${recordId}`,
    method: 'post'
  })
}

// 续借图书
export function renewBook(recordId, renewDays) {
  return request({
    url: `/borrow/renew/${recordId}`,
    method: 'post',
    data: { renewDays }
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
    url: `/borrow/check-overdue/${userId}`,
    method: 'get'
  })
}

// 获取借阅统计
export function getBorrowStats() {
  return request({
    url: '/borrow/stats',
    method: 'get'
  })
}