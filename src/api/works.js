import request from './request'

/**
 * 上传作品（需 token，multipart/form-data）
 * POST /api/works/upload/
 * @param {File|Blob} file 上传的图片文件
 * @param {object} extra 可选，附带字段（如 title、description）
 * @returns Promise<{ id: number|string, image: string, title?: string, ... }>
 */
export function uploadWork(file, extra = {}) {
  const formData = new FormData()
  formData.append('file', file)
  Object.entries(extra).forEach(([k, v]) => {
    if (v !== undefined && v !== null) formData.append(k, v)
  })
  return request.post('/works/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

/**
 * 调用 AI 解读作品并生成作品卡（需 token）
 * POST /api/works/<id>/interpret/
 * @param {string|number} id 作品 id
 * @returns Promise<{ work_card: { id, title, description, features, color, style, suggestions, ... } }>
 */
export function interpretWork(id) {
  return request.post(`/works/${id}/interpret/`)
}

/**
 * 我的作品列表（需 token）
 * GET /api/works/mine/
 * @returns Promise<Array<Work>>
 */
export function getMyWorks() {
  return request.get('/works/mine/')
}

/**
 * 获取作品卡 JSON（需 token）
 * GET /api/works/<id>/card/
 * @param {string|number} id
 * @returns Promise<WorkCard>
 */
export function getWorkCard(id) {
  return request.get(`/works/${id}/card/`)
}
