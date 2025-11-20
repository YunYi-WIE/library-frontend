// src/utils/validate.js
/**
 * 验证工具函数
 */

/**
 * 显示消息
 */
export function showMessage(message, type = 'success') {
  // 这个函数应该在实际使用时由 Element UI 的 Message 组件替代
  console.log(`[${type}] ${message}`)
}

/**
 * 空值检查
 */
export function isBlank(str) {
  return !str || /^\s*$/.test(str)
}

export function isNotBlank(str) {
  return !isBlank(str)
}

export function isEmptyArray(arr) {
  return !arr || arr.length === 0
}

export function isEmptyObject(obj) {
  return !obj || Object.keys(obj).length === 0
}

/**
 * 验证函数
 */
export function validUsername(str) {
  const validMap = ['admin', 'editor']
  return validMap.indexOf(str.trim()) >= 0
}

export function validURL(url) {
  const urlRegex = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i
  return urlRegex.test(url)
}

export function validEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validPhone(phone) {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

export function validPassword(password) {
  return password && password.length >= 6
}

export function validIdCard(idCard) {
  const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  return idCardRegex.test(idCard)
}

export function validISBN(isbn) {
  // 简单的 ISBN 验证
  const isbnRegex = /^(97(8|9))?\d{9}(\d|X)$/
  return isbnRegex.test(isbn.replace(/[-]/g, ''))
}

export function validBookTitle(title) {
  return isNotBlank(title) && title.length <= 100
}

export function validAuthorName(author) {
  return isNotBlank(author) && author.length <= 50
}

export function validCategoryName(category) {
  return isNotBlank(category) && category.length <= 20
}

export function validNumber(num) {
  return !isNaN(parseFloat(num)) && isFinite(num)
}

export function validPositiveInteger(num) {
  return validNumber(num) && parseInt(num) > 0
}

export function validRange(value, min, max) {
  return validNumber(value) && value >= min && value <= max
}

export function validLength(str, min, max) {
  return str && str.length >= min && str.length <= max
}

export default {
  showMessage,
  isBlank,
  isNotBlank,
  isEmptyArray,
  isEmptyObject,
  validUsername,
  validURL,
  validEmail,
  validPhone,
  validPassword,
  validIdCard,
  validISBN,
  validBookTitle,
  validAuthorName,
  validCategoryName,
  validNumber,
  validPositiveInteger,
  validRange,
  validLength
}