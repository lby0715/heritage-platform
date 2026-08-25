<template>
  <div class="upload-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>上传作品</h1>
      <p>提交你的布糊画作品，记录文化体验</p>
    </div>

    <el-card class="upload-card">
      <el-form :model="form" label-width="100px">
        <el-form-item label="作品标题">
          <el-input v-model="form.title" placeholder="给你的作品起个名字" />
        </el-form-item>

        <el-form-item label="作品类型">
          <el-select v-model="form.type" style="width: 200px;">
            <el-option label="中秋·人物" value="中秋·人物" />
            <el-option label="花鸟·自然" value="花鸟·自然" />
            <el-option label="生肖·民俗" value="生肖·民俗" />
            <el-option label="风景·山水" value="风景·山水" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>

        <el-form-item label="作品图片">
          <el-upload
            drag
            action="#"
            :auto-upload="false"
            :on-change="handleFile"
            accept="image/*"
            multiple
          >
            <div class="upload-area">
              <span class="upload-icon">📷</span>
              <p>点击或拖拽图片到此处</p>
              <p class="hint">支持 jpg/png 格式，最多3张</p>
            </div>
          </el-upload>
        </el-form-item>

        <el-form-item label="作品描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="描述你的创作过程、心得体会..."
          />
        </el-form-item>

        <el-form-item label="完成日期">
          <el-date-picker v-model="form.date" type="date" style="width: 200px;" />
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 生成作品卡按钮 -->
    <div class="action-section">
      <p class="action-hint">作品已准备好，生成你的专属文化作品卡吧！</p>
      <div class="action-buttons">
        <button class="action-btn secondary" @click="reset">
          <span>重新填写</span>
        </button>
        <button class="action-btn primary" @click="submit">
          <span>生成作品卡</span>
          <span class="btn-arrow">→</span>
        </button>
      </div>
    </div>

    <div class="tips">
      <h3>📌 小贴士</h3>
      <ul>
        <li>作品需为本人原创</li>
        <li>建议拍摄清晰的照片</li>
        <li>填写详细的描述让作品更有意义</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { uploadWork, interpretWork } from '@/api/works'
import { getLocalAuth } from '@/api/auth'

const router = useRouter()
const submitting = ref(false)
const form = reactive({
  title: '',
  type: '中秋·人物',
  images: [],
  description: '',
  date: new Date()
})

const handleFile = async (file, list) => {
  form.images = list.slice(-3)
}

const submit = async () => {
  if (!form.title.trim()) {
    ElMessage.warning('请输入作品标题')
    return
  }
  if (!form.images || form.images.length === 0) {
    ElMessage.warning('请至少上传一张作品图片')
    return
  }

  // 未登录（含游客 token）必须登录
  const { token } = getLocalAuth()
  if (!token || token === 'guest_token') {
    ElMessage.warning('上传作品需要先登录，请登录后再试')
    router.push('/login?redirect=/upload')
    return
  }

  submitting.value = true
  try {
    // 1) 取第一张主图上传，附带 title/description/type
    const mainFile = form.images[0].raw || form.images[0]
    const dateStr = form.date instanceof Date
      ? form.date.toISOString().slice(0, 10)
      : String(form.date).slice(0, 10)

    const uploadRes = await uploadWork(mainFile, {
      title: form.title,
      description: form.description || '',
      type: form.type || '',
      create_time: dateStr
    })
    const workId = uploadRes?.id ?? uploadRes?.data?.id ?? uploadRes?.work_id ?? uploadRes?.data?.work_id

    if (!workId) {
      // 没拿到作品 id，仍然提示成功并跳作品列表（后端可能直接返回了完整列表）
      ElMessage.success('作品上传成功')
      router.push('/card')
      return
    }

    // 2) 自动调 AI 解读生成作品卡（不阻塞用户，失败不影响上传结果）
    interpretWork(workId).catch((e) => {
      console.warn('AI 解读调用失败，已跳过：', e)
    })

    ElMessage.success('作品上传成功，正在为你生成作品卡')
    // 停留让用户看到提示再跳转
    setTimeout(() => router.push('/card'), 900)
  } catch (e) {
    const msg = e?.message || '上传失败，请检查网络后重试'
    ElMessage.error(msg)
  } finally {
    submitting.value = false
  }
}

const reset = () => {
  form.title = ''
  form.type = '中秋·人物'
  form.images = []
  form.description = ''
  form.date = new Date()
}
</script>

<style scoped>
.upload-page {
  padding-bottom: 40px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding: 30px 20px;
  background: linear-gradient(135deg, var(--blue-50) 0%, #f5f7fb 100%);
  border-radius: 16px;
  border-left: 4px solid var(--gold-500);
  border-right: 4px solid var(--blue-600);
}

.page-header h1 {
  font-size: 32px;
  color: var(--blue-700);
  margin-bottom: 8px;
  font-family: KaiTi, serif;
  letter-spacing: 6px;
  /* 纯蓝淡阴影，不含金 */
  text-shadow: 1px 1px 0 rgba(29, 78, 216, 0.1);
}

.page-header p {
  color: var(--text-sub);
}

.upload-card {
  border-radius: 12px;
  margin-bottom: 20px;
}

.upload-area {
  padding: 30px;
}

.upload-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 10px;
}

.upload-area p {
  color: var(--text-sub);
  margin: 5px 0;
}

.upload-area .hint {
  font-size: 12px;
  color: var(--text-dim);
}

/* 操作区域 */
.action-section {
  text-align: center;
  padding: 30px;
  margin-bottom: 20px;
}

.action-hint {
  color: var(--text-sub);
  font-size: 16px;
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.action-btn {
  padding: 14px 32px;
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

/* 主按钮：纯蓝渐变（亮蓝→深蓝，全蓝内部） */
.action-btn.primary {
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  color: white;
  letter-spacing: 2px;
  box-shadow: 0 4px 16px rgba(37, 99, 235, 0.3);
}

.action-btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(37, 99, 235, 0.42);
  background: linear-gradient(135deg, var(--blue-300) 0%, var(--blue-600) 100%);
}

/* 次按钮：白底+蓝边，独立色 */
.action-btn.secondary {
  background: white;
  color: var(--blue-700);
  border: 2px solid var(--border);
}

.action-btn.secondary:hover {
  border-color: var(--blue-500);
  background: var(--blue-50);
}

.btn-arrow {
  font-size: 18px;
}

/* 提示区：纯金色系（淡金底 + 左金条，独立使用金色） */
.tips {
  padding: 20px;
  background: var(--gold-50);
  border-radius: 12px;
  border: 1px solid var(--gold-100);
  border-left: 4px solid var(--gold-500);
}

.tips h3 {
  color: var(--blue-700);
  margin-bottom: 10px;
}

.tips ul {
  padding-left: 20px;
  color: var(--text-sub);
  line-height: 2;
}
</style>
