// src/api/home.js
import request from '@/utils/request'

// 获取首页统计数据
export function getHomeStats() {
  return request({
    url: '/api/home/stats',
    method: 'get'
  })
}

// 获取最近借阅记录 - 修改为支持权限区分
export function getRecentBorrowRecords(params) {
  return request({
    url: '/api/borrow/records/recent',
    method: 'get',
    params: params
  })
}

// 获取用户逾期记录数量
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

// 获取逾期记录详情
export function getOverdueRecordsDetail() {
  return request({
    url: '/api/borrow/overdueRecords',
    method: 'get'
  })
}

// 获取逾期统计
export function getOverdueStats() {
  return request({
    url: '/api/borrow/overdueStats',
    method: 'get'
  })
}