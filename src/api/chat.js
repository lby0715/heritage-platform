import request from './request'

/**
 * AI 文化助手对话（需登录 token）
 * POST /api/culture-assistant/chat/
 * @param {Object} data - { message: string }
 * @returns Promise<{ reply: string }>
 */
export function sendChatMessage(data) {
  return request.post('/culture-assistant/chat/', data)
}

/**
 * 兼容老接口命名
 */
export function sendMessage(data) {
  return sendChatMessage(data)
}
