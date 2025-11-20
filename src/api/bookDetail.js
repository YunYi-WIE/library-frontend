// src/api/bookDetail.js
import request from '@/utils/request'

// 保存图书详情
export function saveBookDetail(data) {
  return request({
    url: '/bookDetail/save',
    method: 'post',
    data
  })
}

// 删除图书详情
export function deleteBookDetailByBookId(bookId) {
  return request({
    url: `/bookDetail/deleteByBookId/${bookId}`,
    method: 'delete'
  })
}

// 分页查询图书详情
export function getBookDetailPage(params) {
  return request({
    url: '/bookDetail/page',
    method: 'get',
    params
  })
}

// 获取图书详情（完整信息）
export function getBookDetailInfo(bookId) {
  return request({
    url: `/bookDetail/detail/${bookId}`,
    method: 'get'
  })
}

// 获取借阅统计
export function getBookBorrowStats(bookId) {
  return request({
    url: `/bookDetail/borrowStats/${bookId}`,
    method: 'get'
  })
}