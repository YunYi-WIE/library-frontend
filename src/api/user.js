import request from '@/utils/request'

// 用户登录 - 使用新的认证接口
export function login(data) {
  return request({
    url: '/api/auth/login',  // 修改为新的认证接口路径
    method: 'post',
    data
  })
}

// 用户注册 - 使用新的认证接口
export function register(data) {
  return request({
    url: '/api/auth/register',  // 修改为新的认证接口路径
    method: 'post',
    data
  })
}

// 获取用户信息
export function getUserInfo() {
  return request({
    url: '/api/auth/userinfo',  // 修改为新的认证接口路径
    method: 'get'
  })
}

// 获取当前用户信息（兼容旧代码）
export function getCurrentUserInfo(userId) {
  return request({
    url: '/api/user/info',
    method: 'get',
    params: { userId }
  })
}

// 获取所有用户列表
export function getUserList() {
  return request({
    url: '/api/user/list',
    method: 'get'
  })
}

// 根据ID获取用户详情
export function getUserById(id) {
  return request({
    url: `/api/user/${id}`,
    method: 'get'
  })
}

// 添加用户
export function addUser(data) {
  return request({
    url: '/api/user/add',
    method: 'post',
    data
  })
}

// 更新用户信息
export function updateUser(data) {
  return request({
    url: '/api/user/update',
    method: 'put',
    data
  })
}

// 删除用户
export function deleteUser(id) {
  return request({
    url: `/api/user/delete/${id}`,
    method: 'delete'
  })
}

// 分页查询用户列表
export function getUserPage(page = 1, size = 10) {
  return request({
    url: '/api/user/page',
    method: 'get',
    params: { page, size }
  })
}

// 条件分页查询用户
export function getUserPageByCondition(query, page = 1, size = 10) {
  return request({
    url: '/api/user/pageByCondition',
    method: 'post',
    data: query,
    params: { page, size }
  })
}

// 根据用户名查询用户
export function getUserByUsername(username) {
  return request({
    url: `/api/user/byUsername/${username}`,
    method: 'get'
  })
}

// 锁定用户
export function lockUser(id) {
  return request({
    url: `/api/user/lock/${id}`,
    method: 'post'
  })
}

// 解锁用户
export function unlockUser(id) {
  return request({
    url: `/api/user/unlock/${id}`,
    method: 'post'
  })
}

// 重置密码
export function resetPassword(userId, newPassword) {
  return request({
    url: '/api/user/resetPassword',
    method: 'post',
    data: { userId, newPassword }
  })
}

// 修改密码
export function changePassword(data) {
  return request({
    url: '/api/user/changePassword',
    method: 'post',
    data
  })
}

// 登出接口
export function logout() {
  return request({
    url: '/api/auth/logout',
    method: 'post'
  })
}

// 检查用户名唯一性
export function checkUsernameUnique(username, excludeId = null) {
  return request({
    url: '/api/user/checkUsername',
    method: 'get',
    params: {
      username,
      excludeId
    }
  });
}

// 获取用户统计信息
export function getUserStats() {
  return request({
    url: '/api/user/stats',
    method: 'get'
  })
}

// 批量删除用户
export function batchDeleteUsers(ids) {
  return request({
    url: '/api/user/batchDelete',
    method: 'post',
    data: { ids }
  })
}

// 导出用户列表
export function exportUsers(params) {
  return request({
    url: '/api/user/export',
    method: 'get',
    params,
    responseType: 'blob' // 重要：处理文件下载
  })
}

// 导入用户
export function importUsers(data) {
  return request({
    url: '/api/user/import',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 获取用户借阅统计
export function getUserBorrowStats(userId) {
  return request({
    url: `/api/user/${userId}/borrowStats`,
    method: 'get'
  })
}

// 更新用户个人资料
export function updateProfile(data) {
  return request({
    url: '/api/user/profile',
    method: 'put',
    data
  })
}

// 以下为兼容旧代码的别名函数
export const getUsers = getUserList
export const add = addUser
export const update = updateUser
export const remove = deleteUser
export const getPage = getUserPage

export default {
  login,
  register,
  getUserInfo,
  getCurrentUserInfo,
  getUserList,
  getUserById,
  addUser,
  updateUser,
  deleteUser,
  getUserPage,
  getUserPageByCondition,
  getUserByUsername,
  lockUser,
  unlockUser,
  resetPassword,
  changePassword,
  logout,
  checkUsernameUnique,
  getUserStats,
  batchDeleteUsers,
  exportUsers,
  importUsers,
  getUserBorrowStats,
  updateProfile,
  
  // 别名导出
  getUsers,
  add,
  update,
  remove,
  getPage
}