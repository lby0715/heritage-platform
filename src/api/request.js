import axios from 'axios' 
import { ElMessage } from 'element-plus' 
import router from '@/router' 
 
// 创建 axios 实例 
// 开发环境：走 vite 代理 (/api → https://b8b0512.r33.cpolar.top)，避免浏览器跨域 CORS 预检失败
// 生产环境：优先用 VITE_API_BASE_URL；未设置则沿用当前域 /api
const DEV_BASE_URL = '/api'
const PROD_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const baseURL = import.meta.env.DEV ? DEV_BASE_URL : PROD_BASE_URL

const request = axios.create({ 
  baseURL,
  timeout: 60000, 
  headers: { 
    'Content-Type': 'application/json' 
  } 
}) 
 
// 请求拦截器：自动携带 token（后端要求格式：Authorization: Token <token>）
request.interceptors.request.use( 
  (config) => { 
    const token = localStorage.getItem('buhua_token') 
    if (token) { 
      config.headers.Authorization = `Token ${token}` 
    }
    // 保证路径末尾有斜杠，避免 301 重定向
    if (config.url && !config.url.endsWith('/') && !config.url.includes('?')) {
      config.url = config.url + '/'
    }
    return config 
  }, 
  (error) => { 
    return Promise.reject(error) 
  } 
) 
 
// 响应拦截器：统一处理错误 
request.interceptors.response.use( 
  (response) => { 
    const res = response.data 
    // 后端返回格式约定：{ code: 0, data: ..., message: ... }，code===0 表示成功
    if (res.code !== undefined && res.code !== 0) {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    } 
    return res.data !== undefined ? res.data : res 
  }, 
  (error) => { 
    const url = error?.config?.url || ''
    const method = error?.config?.method?.toUpperCase() || 'REQ'
    const devTip = import.meta.env.DEV ? `[${method} ${url}] ` : ''

    if (error.response) { 
      const status = error.response.status
      // 后端返回体：兼容 { message } / { detail } / 纯字符串 / HTML 文本
      let msg = ''
      try {
        const d = error.response.data
        if (typeof d === 'string') {
          msg = d.length > 100 ? d.slice(0, 100) + '…' : d
          msg = msg.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
        } else if (d) {
          msg = d?.message || d?.detail || d?.msg || d?.error || JSON.stringify(d).slice(0, 80)
        }
      } catch {}

      switch (status) { 
        case 401: 
          ElMessage.error(devTip + '登录已过期，请重新登录') 
          localStorage.removeItem('buhua_token') 
          localStorage.removeItem('buhua_user') 
          router.push('/login') 
          break 
        case 403: 
          ElMessage.error(devTip + '没有权限访问：' + (msg || '请先登录'))
          break 
        case 500: 
          ElMessage.error(devTip + '服务器错误：' + (msg || '请稍后再试')) 
          break
        case 404: {
          const realUrl = error.response?.config?.url
          ElMessage.error({
            message: `404 接口不存在 → ${devTip}${msg ? '｜' + msg : ''}`,
            duration: 6000
          })
          console.error('[404 调试信息]', {
            请求方法: method,
            前端请求URL: realUrl,
            axios_baseURL: baseURL,
            响应状态: status,
            后端返回内容: error.response.data,
            排查建议: [
              '① 请后端同学在本机用浏览器直接打开 https://b8b0512.r33.cpolar.top/api/ （不带任何后缀），确认能打开接口文档页',
              '② 若 ① 打不开 = cpolar 隧道没跑/后端没启动/Django-ALLOWED_HOSTS/CSRF 问题',
              '③ 若 ① 能打开但前端还是 404 = 路径拼写不一致（少 / 或前缀重复）'
            ]
          })
          break
        }
        default: 
          ElMessage.error(devTip + (msg || `请求失败（HTTP ${status}）`))
      } 
    } else if (error.code === 'ECONNABORTED') { 
      ElMessage.error(devTip + '请求超时（>60s），请检查网络') 
    } else if (error.code === 'ERR_NETWORK' || /Network Error/i.test(error.message)) {
      // CORS 被浏览器拦截 / 后端无响应 / cpolar 隧道挂了
      ElMessage.error({
        message: '连接失败：可能是后端未启动或跨域被拦截',
        duration: 5000
      })
      console.error('AI/后端连接失败，请检查：', {
        url,
        method,
        code: error.code,
        msg: error.message,
        hint: '开发环境：确认 vite 代理已启用（/api → cpolar 地址）；生产环境：确认后端 CORS 已放行。'
      }, error)
    } else { 
      ElMessage.error(devTip + '连接异常：' + (error?.message || '请稍后再试')) 
      console.error('Request error', error)
    } 
    return Promise.reject(error) 
  } 
) 
 
export default request;
