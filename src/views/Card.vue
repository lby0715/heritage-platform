<template>
  <div class="card-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>我的作品卡</h1>
      <p>布糊画文化体验 · 专属作品记录</p>
    </div>

    <!-- 空状态 -->
    <div v-if="myWorks.length === 0" class="empty-state">
      <p>还没有作品，去上传一幅吧！</p>
      <button class="action-btn primary" @click="$router.push('/upload')">前往上传</button>
    </div>

    <!-- 作品展示 -->
    <div v-else class="works-grid">
      <el-card
        v-for="work in myWorks"
        :key="work.id"
        class="work-card"
        shadow="hover"
        @click="openDetail(work)"
      >
        <div class="card-badge">
          <el-tag type="danger" effect="dark">{{ work.status }}</el-tag>
        </div>
        <div class="work-image">
          <img v-if="work.images && work.images.length > 0" :src="work.images[0]" alt="作品图" class="work-photo" />
          <span v-else class="image-emoji">🌙</span>
        </div>
        <div class="work-info">
          <h3>{{ work.title }}</h3>
          <el-tag size="small">{{ work.type }}</el-tag>
          <p class="desc">{{ work.description }}</p>
          <div class="meta">
            <span>📅 {{ work.createTime }}</span>
          </div>
        </div>
        <div class="zoom-hint">🔍 点击放大</div>
      </el-card>
    </div>

    <!-- 放大弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="null"
      width="500px"
      :show-close="true"
      center
      class="zoom-dialog"
      destroy-on-close
    >
      <div v-if="currentWork" class="zoomed-card">
        <div class="zoomed-badge">
          <el-tag type="danger" effect="dark" size="large">{{ currentWork.status }}</el-tag>
        </div>
        <div class="zoomed-image">
          <img v-if="currentWork.images && currentWork.images.length > 0" :src="currentWork.images[0]" alt="作品图" class="zoomed-photo" />
          <span v-else class="zoomed-emoji">🌙</span>
        </div>
        <div class="zoomed-info">
          <h2>{{ currentWork.title }}</h2>
          <el-tag size="default">{{ currentWork.type }}</el-tag>
          <p class="zoomed-desc">{{ currentWork.description }}</p>
          <div class="zoomed-meta">
            <span>📅 {{ currentWork.createTime }}</span>
          </div>
        </div>
        <div class="zoomed-actions">
          <button class="action-btn" @click="downloadCard(currentWork)">📥 下载作品卡</button>
          <button class="action-btn secondary" @click="dialogVisible = false">关闭</button>
        </div>
      </div>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getMyWorks, getWorkCard } from '@/api/works'
import { getLocalAuth } from '@/api/auth'

const router = useRouter()
const dialogVisible = ref(false)
const currentWork = ref(null)
const loadingWorks = ref(false)

const myWorks = ref([])

// 归一化作品字段：兼容后端的 work 对象与原格式
function normalizeWork(w, idx) {
  if (!w) return null
  const images = w.images || w.image_urls || (w.image ? [w.image] : [])
  return {
    id: w.id ?? w.work_id ?? idx,
    title: w.title ?? `我的作品 ${idx + 1}`,
    type: w.type ?? w.category ?? '未分类',
    status: w.status ?? (w.card || w.work_card ? '已解读' : '已完成'),
    description: w.description ?? w.desc ?? w.interpretation ?? '',
    createTime: w.create_time ?? w.createTime ?? w.uploaded_at ?? w.created_at ?? new Date().toISOString().slice(0, 10),
    images,
    // 作品卡额外信息（来自 /works/<id>/card/ 或 interpret 返回值）
    card: w.card ?? w.work_card ?? null
  }
}

// 拉取我的作品列表
async function loadWorks() {
  loadingWorks.value = true
  try {
    const { token } = getLocalAuth()
    if (!token || token === 'guest_token') {
      // 游客：从本地回退
      myWorks.value = (() => {
        try {
          return JSON.parse(localStorage.getItem('buhua_works') || '[]')
        } catch {
          return []
        }
      })()
      return
    }

    const res = await getMyWorks()
    const list = Array.isArray(res) ? res : (res?.works ?? res?.data?.works ?? res?.data ?? [])
    const norm = list.map(normalizeWork).filter(Boolean)
    // 对部分未拿到作品卡但有 id 的，尝试获取作品卡
    myWorks.value = norm
    // 后台拉卡不阻塞渲染
    norm.forEach((w, i) => {
      if (w.id !== null && w.id !== undefined && !w.card) {
        getWorkCard(w.id).then((cardRes) => {
          const card = cardRes?.card ?? cardRes?.work_card ?? cardRes?.data?.card ?? cardRes?.data?.work_card ?? cardRes
          if (card) {
            myWorks.value[i] = { ...myWorks.value[i], card }
          }
        }).catch(() => {})
      }
    })
  } catch (e) {
    // 接口失败：本地回退
    console.warn('作品列表加载失败，使用本地备份', e)
    myWorks.value = (() => {
      try {
        return JSON.parse(localStorage.getItem('buhua_works') || '[]')
      } catch {
        return []
      }
    })()
  } finally {
    loadingWorks.value = false
  }
}

onMounted(loadWorks)

const openDetail = (work) => {
  currentWork.value = work
  dialogVisible.value = true
}

// 获取当前登录用户昵称
const getUserName = () => {
  try {
    const user = JSON.parse(localStorage.getItem('buhua_user') || '{}')
    return user.nickname || user.username || '非遗体验者'
  } catch (e) {
    return '非遗体验者'
  }
}

// 生成作品卡图片并下载：优先用后端返回的卡片字段
const downloadCard = async (work) => {
  if (!work) return

  const userName = getUserName()
  const cardWidth = 600
  const cardHeight = 900
  const year = new Date().getFullYear()

  // 若后端给了作品卡解读：提取解读描述
  const cardData = work?.card || {}
  const descText = cardData?.description || cardData?.content || work.description || ''

  const imgTag = work.images && work.images.length > 0
    ? `<image href="${work.images[0]}" x="100" y="210" width="400" height="300" preserveAspectRatio="xMidYMid meet"/>`
    : `<text x="${cardWidth / 2}" y="400" text-anchor="middle" font-size="160">🌙</text>`

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${cardWidth}" height="${cardHeight}" viewBox="0 0 ${cardWidth} ${cardHeight}">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#eff4ff"/>
      <stop offset="50%" style="stop-color:#f5f7fb"/>
      <stop offset="100%" style="stop-color:#f0f4fb"/>
    </linearGradient>
    <linearGradient id="workGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3b82f6"/>
      <stop offset="100%" style="stop-color:#1e40af"/>
    </linearGradient>
    <linearGradient id="certGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#ffd666"/>
      <stop offset="100%" style="stop-color:#b8860b"/>
    </linearGradient>
  </defs>

  <rect width="${cardWidth}" height="${cardHeight}" fill="url(#bgGrad)"/>
  <rect x="20" y="20" width="${cardWidth - 40}" height="${cardHeight - 40}" fill="none" stroke="#1e40af" stroke-width="2.5" rx="12"/>
  <rect x="32" y="32" width="${cardWidth - 64}" height="${cardHeight - 64}" fill="none" stroke="#f5c032" stroke-width="1" rx="8"/>

  <g fill="#f5c032" font-family="serif" font-size="28">
    <text x="44" y="58">❈</text>
    <text x="${cardWidth - 60}" y="58">❈</text>
    <text x="44" y="${cardHeight - 38}">❈</text>
    <text x="${cardWidth - 60}" y="${cardHeight - 38}">❈</text>
  </g>

  <text x="${cardWidth / 2}" y="110" text-anchor="middle" font-family="KaiTi, serif" font-size="44" fill="#1e40af" font-weight="bold">布糊画</text>
  <text x="${cardWidth / 2}" y="150" text-anchor="middle" font-family="KaiTi, serif" font-size="24" fill="#e2a912" letter-spacing="6">文化体验作品卡</text>

  <line x1="120" y1="180" x2="260" y2="180" stroke="#3b82f6" stroke-width="1"/>
  <text x="${cardWidth / 2}" y="185" text-anchor="middle" fill="#f5c032" font-size="16">◆</text>
  <line x1="340" y1="180" x2="480" y2="180" stroke="#3b82f6" stroke-width="1"/>

  <rect x="100" y="210" width="400" height="300" rx="12" fill="url(#workGrad)" stroke="#1d4ed8" stroke-width="1"/>
  ${imgTag}

  <g font-family="KaiTi, serif">
    <rect x="80" y="540" width="${cardWidth - 160}" height="280" rx="10" fill="#ffffff" opacity="0.85"/>

    <text x="110" y="585" font-size="16" fill="#64748b">作品名称</text>
    <text x="110" y="618" font-size="28" fill="#1e40af" font-weight="bold">${(work.title || '未命名').slice(0, 18)}</text>

    <text x="110" y="660" font-size="16" fill="#64748b">作品类型</text>
    <text x="110" y="690" font-size="20" fill="#e2a912">${(work.type || '中秋·人物').slice(0, 18)}</text>

    <text x="110" y="730" font-size="16" fill="#64748b">体验者</text>
    <text x="110" y="760" font-size="20" fill="#1e40af">${userName}</text>

    <text x="350" y="730" font-size="16" fill="#64748b">创作日期</text>
    <text x="350" y="760" font-size="20" fill="#334155">${String(work.createTime || new Date().toISOString().slice(0, 10)).slice(0, 10)}</text>

    <text x="110" y="800" font-size="14" fill="#334155">作品描述：${(descText || '').slice(0, 60)}</text>
  </g>

  <rect x="60" y="835" width="${cardWidth - 120}" height="45" rx="8" fill="url(#certGrad)"/>
  <text x="${cardWidth / 2}" y="865" text-anchor="middle" font-family="KaiTi, serif" font-size="18" fill="#0f1a2b" letter-spacing="2">布入世界 · 非遗文化体验平台 · ${year}</text>
</svg>
  `

  try {
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)

    const img = new Image()
    img.onload = async () => {
      const canvas = document.createElement('canvas')
      canvas.width = cardWidth
      canvas.height = cardHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)

      canvas.toBlob((blob) => {
        if (!blob) {
          ElMessage.error('生成图片失败')
          return
        }
        const a = document.createElement('a')
        const dlUrl = URL.createObjectURL(blob)
        a.href = dlUrl
        a.download = `布糊画作品卡_${work.title || '未命名'}_${Date.now()}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(dlUrl)
        ElMessage.success('作品卡下载成功！')
      }, 'image/png')
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      const a = document.createElement('a')
      const dlUrl = URL.createObjectURL(svgBlob)
      a.href = dlUrl
      a.download = `布糊画作品卡_${work.title || '未命名'}_${Date.now()}.svg`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(dlUrl)
      ElMessage.success('作品卡下载成功（SVG 格式）！')
    }
    img.src = url
  } catch (err) {
    ElMessage.error('下载失败：' + (err.message || '未知错误'))
  }
}
</script>

<style scoped>
.card-page {
  padding-bottom: 40px;
}

/* 页面标题：冷蓝背景 */
.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding: 30px 20px;
  background: linear-gradient(135deg, var(--blue-50) 0%, #f5f7fb 100%);
  border-radius: 16px;
  /* 左金右蓝 两条独立装饰条（不是同一渐变里混） */
  border-left: 4px solid var(--gold-500);
  border-right: 4px solid var(--blue-600);
}

.page-header h1 {
  font-size: 32px;
  color: var(--blue-700);
  margin-bottom: 8px;
  font-family: KaiTi, serif;
  letter-spacing: 6px;
  /* 纯蓝淡阴影（不含金） */
  text-shadow: 1px 1px 0 rgba(29, 78, 216, 0.1);
}

.page-header p {
  color: var(--text-sub);
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.work-card {
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s;
  position: relative;
  cursor: pointer;
  border: 1px solid var(--border);
}

.work-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(29, 78, 216, 0.18);
  border-color: var(--blue-400);
}

.zoom-hint {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  color: var(--blue-700);
  opacity: 0;
  transition: opacity 0.3s;
  background: rgba(255, 255, 255, 0.95);
  padding: 4px 12px;
  border-radius: 12px;
  white-space: nowrap;
}

.work-card:hover .zoom-hint {
  opacity: 1;
}

/* 放大弹窗 */
.zoom-dialog :deep(.el-dialog) {
  border-radius: 16px;
  overflow: hidden;
}

.zoom-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.zoomed-card {
  position: relative;
}

.zoomed-badge {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 2;
}

/* 作品大图区背景：纯蓝渐变（亮蓝→深蓝，全蓝内部） */
.zoomed-image {
  height: 260px;
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.zoomed-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.zoomed-emoji {
  font-size: 140px;
}

.zoomed-info {
  padding: 24px;
}

.zoomed-info h2 {
  font-size: 26px;
  color: var(--blue-700);
  margin: 0 0 12px;
  font-family: KaiTi, serif;
}

.zoomed-desc {
  color: var(--text-sub);
  font-size: 15px;
  line-height: 1.6;
  margin: 16px 0;
}

.zoomed-meta {
  display: flex;
  gap: 24px;
  color: var(--text-dim);
  font-size: 14px;
  margin-bottom: 20px;
}

.zoomed-actions {
  display: flex;
  gap: 12px;
}

/* 下载按钮：纯蓝渐变 */
.action-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-family: KaiTi, serif;
  transition: all 0.3s;
}

.action-btn:hover {
  box-shadow: 0 4px 12px rgba(29, 78, 216, 0.3);
  transform: translateY(-2px);
}

/* 关闭按钮：白底蓝边，独立色 */
.action-btn.secondary {
  background: var(--blue-50);
  color: var(--blue-700);
  border: 1px solid var(--blue-500);
}

.action-btn.secondary:hover {
  background: #fff;
  border-color: var(--blue-600);
  color: var(--blue-800);
}

.card-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1;
}

/* 缩略图占位背景：纯蓝渐变 */
.work-image {
  height: 160px;
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.work-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-emoji {
  font-size: 80px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: var(--text-dim);
}

.empty-state p {
  font-size: 18px;
  margin-bottom: 20px;
}

.empty-state .action-btn {
  padding: 12px 32px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-size: 16px;
  font-family: KaiTi, serif;
}

/* 空状态主按钮：纯蓝渐变（全蓝内部） */
.empty-state .action-btn.primary {
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  color: white;
}

.empty-state .action-btn.primary:hover {
  box-shadow: 0 6px 18px rgba(29, 78, 216, 0.32);
}

.work-info {
  padding: 16px;
}

.work-info h3 {
  color: var(--blue-700);
  margin: 0 0 8px;
  font-family: KaiTi, serif;
}

.desc {
  color: var(--text-sub);
  font-size: 13px;
  line-height: 1.5;
  margin: 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.meta {
  display: flex;
  justify-content: flex-start;
  color: var(--text-dim);
  font-size: 12px;
}
</style>
