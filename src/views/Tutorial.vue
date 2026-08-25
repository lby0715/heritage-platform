<template>
  <div class="tutorial-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>动手制作</h1>
      <p>跟着步骤，完成你的第一幅布糊画</p>
    </div>

    <!-- 制作说明 -->
    <div class="guide-section">
      <div class="guide-header">
        <h2>完整体验流程</h2>
        <p>认识文化 → 动手制作《月下玉兔》 → AI 文化助手辅助创作 → 完成实体布艺作品 → 生成专属数字文化作品卡</p>
      </div>
      <div class="guide-steps">
        <div class="guide-item">
          <span class="guide-num">1</span>
          <div class="guide-text">
            <strong>学习文化</strong>
            <p>浏览"认识文化"页面，了解布糊画非遗知识与玉兔中秋民俗</p>
          </div>
        </div>
        <div class="guide-item">
          <span class="guide-num">2</span>
          <div class="guide-text">
            <strong>手工创作</strong>
            <p>取出体验盒全套材料，跟随教程完成《月下玉兔》立体布糊画</p>
          </div>
        </div>
        <div class="guide-item">
          <span class="guide-num">3</span>
          <div class="guide-text">
            <strong>AI 辅助答疑</strong>
            <p>制作过程中可咨询 AI，获取配色建议、纹样文化解读、手工步骤指导</p>
          </div>
        </div>
        <div class="guide-item">
          <span class="guide-num">4</span>
          <div class="guide-text">
            <strong>上传成品</strong>
            <p>拍摄完成的实体作品，上传至数字网页</p>
          </div>
        </div>
        <div class="guide-item">
          <span class="guide-num">5</span>
          <div class="guide-text">
            <strong>生成数字作品卡</strong>
            <p>AI自动解析画面文化内涵，生成可保存、分享的专属数字文化作品卡</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 教程信息 -->
    <el-card class="tutorial-info">
      <div class="tutorial-header">
        <h2>{{ tutorials[0].title }}</h2>
        <div class="tutorial-meta">
          <el-tag type="success">{{ tutorials[0].level }}</el-tag>
          <span>⏱ {{ tutorials[0].duration }}</span>
        </div>
      </div>
    </el-card>

    <!-- 步骤列表 -->
    <div class="steps-container">
      <div 
        v-for="(step, idx) in tutorials[0].steps" 
        :key="idx"
        class="step-item"
        :class="{ completed: completedSteps.includes(idx) }"
        @click="toggleStep(idx)"
      >
        <div class="step-left">
          <div class="step-circle" :class="{ active: completedSteps.includes(idx) }">
            <el-icon v-if="completedSteps.includes(idx)"><CircleCheckFilled /></el-icon>
            <span v-else>{{ idx + 1 }}</span>
          </div>
          <div v-if="idx < tutorials[0].steps.length - 1" class="step-line"></div>
        </div>
        <div class="step-content">
          <p class="step-text">{{ step.text }}</p>
          <div class="step-image-wrap">
            <img 
              :src="step.image" 
              :alt="step.text"
              class="step-image"
              loading="lazy"
              @click.stop="previewImage(step.image)"
            />
            <span class="image-zoom-hint">🔍 点击放大</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 图片预览 -->
    <el-image-viewer
      v-if="showViewer"
      :url-list="[viewerSrc]"
      @close="showViewer = false"
    />

    <!-- 提示 -->
    <el-card class="tips-card">
      <h3>💡 小贴士</h3>
      <p>{{ tutorials[0].tips }}</p>
    </el-card>

    <!-- 进度 -->
    <div class="progress-section">
      <span>完成进度：{{ completedSteps.length }} / {{ tutorials[0].steps.length }}</span>
      <el-progress 
        :percentage="progressPercent" 
        :stroke-width="12"
        :color="'#d4a017'"
        style="flex: 1; margin: 0 20px;"
      />
    </div>

    <!-- 操作按钮 -->
    <div class="actions">
      <button class="action-btn secondary" @click="$router.push('/ai')">
        <span class="btn-icon">🤖</span>
        <span>遇到问题？AI答疑</span>
      </button>
      <button 
        class="action-btn primary"
        :disabled="completedSteps.length < tutorials[0].steps.length"
        @click="goUpload"
      >
        <span>完成制作，上传作品</span>
        <span class="btn-arrow">→</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { tutorials } from '@/data/mock'
import { useRouter } from 'vue-router'
import { ElMessage, ElImageViewer } from 'element-plus'
import { markViewed } from '@/api/progress'

const STORAGE_KEY = 'buhua_tutorial_progress'

const router = useRouter()
const completedSteps = ref([])
const showViewer = ref(false)
const viewerSrc = ref('')

const previewImage = (src) => {
  viewerSrc.value = src
  showViewer.value = true
}

onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    try {
      completedSteps.value = JSON.parse(saved)
    } catch (e) {
      completedSteps.value = []
    }
  }
})

watch(completedSteps, (val) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
}, { deep: true })

const progressPercent = computed(() => {
  return Math.round((completedSteps.value.length / tutorials[0].steps.length) * 100)
})

const toggleStep = (idx) => {
  const pos = completedSteps.value.indexOf(idx)
  if (pos > -1) {
    completedSteps.value.splice(pos, 1)
  } else {
    completedSteps.value.push(idx)
  }
}

const goUpload = async () => {
  if (completedSteps.value.length < tutorials[0].steps.length) {
    ElMessage.warning('请先完成所有制作步骤')
    return
  }
  // 上报教程已完成（忽略失败，不阻塞跳转）
  markViewed({ type: 'tutorial', workshop_slug: 'yuxia-yutu' }).catch(() => {})
  ElMessage.success('恭喜完成制作！')
  setTimeout(() => router.push('/upload'), 400)
}
</script>

<style scoped>
.tutorial-page {
  padding-bottom: 40px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding: 30px 20px;
  background: linear-gradient(135deg, var(--blue-50) 0%, #f5f7fb 100%);
  border-radius: 16px;
  /* 独立装饰条：左金、右蓝（两块独立色条） */
  border-left: 4px solid var(--gold-500);
  border-right: 4px solid var(--blue-600);
}

.page-header h1 {
  font-size: 32px;
  color: var(--blue-700);
  margin-bottom: 8px;
  font-family: KaiTi, serif;
  letter-spacing: 6px;
  /* 纯蓝淡投影，不含金 */
  text-shadow: 1px 1px 0 rgba(29, 78, 216, 0.1);
}

.page-header p {
  color: var(--text-sub);
}

/* 制作说明 */
.guide-section {
  background: white;
  border-radius: 16px;
  padding: 28px;
  margin-bottom: 24px;
  box-shadow: 0 2px 12px rgba(29, 78, 216, 0.08);
  border: 1px solid var(--border);
  /* 左侧纯金装饰条（独立，不混入主体） */
  border-left: 4px solid var(--gold-500);
}

.guide-header h2 {
  color: var(--blue-700);
  font-size: 20px;
  margin-bottom: 8px;
  font-family: KaiTi, serif;
}

.guide-header p {
  color: var(--text-sub);
  font-size: 14px;
  line-height: 1.8;
  margin-bottom: 20px;
  padding: 12px 16px;
  background: var(--blue-50);
  border-radius: 8px;
}

.guide-steps {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 20px;
}

.guide-item {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

/* 编号圆：纯蓝渐变（亮蓝→深蓝，全蓝内部） */
.guide-num {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, var(--blue-400), var(--blue-700));
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
}

.guide-text strong {
  color: var(--blue-700);
  font-size: 15px;
  display: block;
  margin-bottom: 4px;
}

.guide-text p {
  color: var(--text-sub);
  font-size: 14px;
  line-height: 1.6;
}

.tutorial-info {
  border-radius: 12px;
  margin-bottom: 30px;
}

.tutorial-header h2 {
  color: var(--blue-700);
  margin-bottom: 12px;
  font-family: KaiTi, serif;
}

.tutorial-meta {
  display: flex;
  gap: 12px;
  align-items: center;
  color: var(--text-sub);
}

/* 步骤 */
.steps-container {
  margin-bottom: 30px;
}

.step-item {
  display: flex;
  gap: 16px;
  cursor: pointer;
  padding-bottom: 20px;
}

.step-left {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.step-circle {
  width: 40px;
  height: 40px;
  background: var(--blue-50);
  border: 2px solid var(--border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: var(--blue-700);
  flex-shrink: 0;
  transition: all 0.3s;
}

/* 激活/完成圆点：纯金色（独立块，不混蓝） */
.step-circle.active {
  background: linear-gradient(135deg, var(--gold-300), var(--gold-600));
  border-color: var(--gold-500);
  color: var(--text-main);
  box-shadow: 0 2px 8px rgba(245, 192, 50, 0.3);
}

.step-circle .el-icon {
  font-size: 24px;
}

.step-line {
  width: 2px;
  height: 40px;
  background: var(--border);
  margin-top: 4px;
}

.step-content {
  flex: 1;
  padding: 8px 0;
}

.step-text {
  color: var(--text-sub);
  line-height: 1.6;
  margin-bottom: 12px;
  font-size: 16px;
}

.step-item.completed .step-text {
  color: var(--blue-700);
}

.step-image-wrap {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  max-width: 400px;
  box-shadow: 0 2px 12px rgba(29, 78, 216, 0.15);
}

.step-image {
  width: 100%;
  display: block;
  cursor: zoom-in;
  transition: transform 0.3s;
}

.step-image:hover {
  transform: scale(1.02);
}

.image-zoom-hint {
  position: absolute;
  bottom: 8px;
  right: 8px;
  font-size: 12px;
  color: #fff;
  background: rgba(29, 78, 216, 0.65);
  padding: 2px 10px;
  border-radius: 10px;
  opacity: 0;
  transition: opacity 0.3s;
}

.step-image-wrap:hover .image-zoom-hint {
  opacity: 1;
}

/* 提示卡片：纯金系装饰（左金条+淡金底，独立使用金色） */
.tips-card {
  border-radius: 12px;
  margin-bottom: 20px;
  background: var(--gold-50);
  border-left: 4px solid var(--gold-500);
  border: 1px solid var(--gold-100);
  padding: 18px 22px;
}

.tips-card h3 {
  color: var(--blue-700);
  margin-bottom: 8px;
}

.tips-card p {
  color: var(--text-sub);
}

/* 进度条背景 + 进度：纯金色系（深浅黄），独立使用金色 */
.progress-section {
  display: flex;
  align-items: center;
  padding: 20px;
  background: var(--blue-50);
  border-radius: 12px;
  margin-bottom: 20px;
  border: 1px solid var(--blue-100);
}

.progress-section span {
  color: var(--blue-700);
  font-weight: bold;
}

/* 操作按钮 */
.actions {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.action-btn {
  padding: 14px 28px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  font-family: KaiTi, serif;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
}

/* 主按钮：纯蓝渐变（全蓝内部，亮→深） */
.action-btn.primary {
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  color: white;
  letter-spacing: 2px;
  box-shadow: 0 4px 16px rgba(37, 99, 235, 0.3);
}

.action-btn.primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(37, 99, 235, 0.4);
}

.action-btn.primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 次按钮：白底+蓝边，独立配色 */
.action-btn.secondary {
  background: white;
  color: var(--blue-700);
  border: 2px solid var(--border);
}

.action-btn.secondary:hover {
  border-color: var(--blue-500);
  background: var(--blue-50);
}

.btn-icon {
  font-size: 20px;
}

.btn-arrow {
  font-size: 18px;
}
</style>
