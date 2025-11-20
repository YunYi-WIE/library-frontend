import Cookies from 'js-cookie'

const TokenKey = 'Library-Token'
const UserKey = 'Library-User'

export function getToken() {
  return Cookies.get(TokenKey)
}

export function setToken(token) {
  return Cookies.set(TokenKey, token, { expires: 7 })
}

export function removeToken() {
  return Cookies.remove(TokenKey)
}

export function getUser() {
  const user = Cookies.get(UserKey)
  return user ? JSON.parse(user) : null
}

export function setUser(user) {
  return Cookies.set(UserKey, JSON.stringify(user), { expires: 7 })
}

export function removeUser() {
  return Cookies.remove(UserKey)
}