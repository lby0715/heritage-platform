import request from './request'

/**
 * 标记文化页已看完（需 token）
 * POST /api/progress/mark-viewed/
 * @param {Object} data - { item_id?: string, workshop_slug?: string, type?: 'culture'|'tutorial' }
 * @returns Promise<any>
 */
export function markViewed(data = {}) {
  return request.post('/progress/mark-viewed/', data)
}

/**
 * 获取我的进度（需 token）
 * GET /api/progress/mine/
 * @returns Promise<{ culture_viewed: boolean, tutorial_viewed: boolean, work_uploaded: boolean, work_interpreted: boolean, ... }>
 */
export function getMyProgress() {
  return request.get('/progress/mine/')
}
