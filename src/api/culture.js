import request from './request'

/**
 * 获取工坊列表（无需登录）
 * GET /api/culture/workshops/
 * @returns Promise<Array<{ id, name, desc, image, slug }>>
 */
export function getWorkshops() {
  return request.get('/culture/workshops/')
}

/**
 * 获取某个工坊的"认识文化"页内容（无需登录）
 * GET /api/culture/workshop/<slug>/
 * @param {string} slug 工坊标识，默认 yuxia-yutu
 * @returns Promise<{ workshop, cards, info, images }>
 */
export function getWorkshopContent(slug = 'yuxia-yutu') {
  return request.get(`/culture/workshop/${slug}/`)
}
