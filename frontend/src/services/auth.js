import http from './http'

export function sendCode(phone) {
  return http.post('/auth/send-code', { phone })
}

export function login(phone, code, rememberMe = false) {
  return http.post('/auth/login', { phone, code, remember_me: rememberMe })
}

export function logout() {
  return http.post('/auth/logout')
}
