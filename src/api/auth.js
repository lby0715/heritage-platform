import request from './request'

/**
 * 健康检查（无需登录）
 * GET /api/health/
 * @returns Promise<any>
 */
export function healthCheck() {
  return request.get('/health/')
}

/**
 * 用户登录
 * POST /api/login/
 * @param {Object} data - { username: string, password: string }
 * @returns Promise<{ token: string, user: { id, username, nickname } }>
 */
export function login(data) {
  return request.post('/login/', data)
}

/**
 * 用户注册（预留，后端暂未开放）
 * @param {Object} data - { username, password, nickname }
 */
export function register(data) {
  return request.post('/register/', data)
}

/**
 * 退出登录：清除本地 token 和用户信息
 */
export function localLogout() {
  localStorage.removeItem('buhua_token')
  localStorage.removeItem('buhua_user')
}

/**
 * 获取本地保存的用户信息
 * @returns { { token: string|null, user: object|null } }
 */
export function getLocalAuth() {
  const token = localStorage.getItem('buhua_token') || null
  let user = null
  try {
    const s = localStorage.getItem('buhua_user')
    if (s) user = JSON.parse(s)
  } catch {}
  return { token, user }
}

/**
 * 保存登录结果到本地
 * @param {string} token
 * @param {object} user
 */
export function saveAuth(token, user) {
  if (token) localStorage.setItem('buhua_token', token)
  if (user) localStorage.setItem('buhua_user', JSON.stringify(user))
}
