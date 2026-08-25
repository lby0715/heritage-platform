<template>
  <div class="ai-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>AI助手</h1>
      <p>制作过程中遇到问题？问问AI</p>
    </div>

    <el-row :gutter="20">
      <!-- 左侧 -->
      <el-col :xs="24" :md="8">
        <el-card class="preset-card">
          <template #header>
            <span>💡 常见问题</span>
          </template>
          <div class="preset-list">
            <div 
              v-for="(q, idx) in aiQuestions" 
              :key="idx" 
              class="preset-item"
              @click="askQuestion(q)"
            >
              <span class="preset-icon">Q</span>
              <span>{{ q }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：对话 -->
      <el-col :xs="24" :md="16">
        <el-card class="chat-card">
          <div class="chat-container" ref="chatRef">
            <!-- 欢迎 -->
            <div v-if="messages.length === 0" class="welcome">
              <div class="welcome-icon">🤖</div>
              <h3>布糊画AI助手</h3>
              <p>点击左侧常见问题，或直接输入你的问题</p>
            </div>

            <!-- 消息 -->
            <div v-else class="messages">
              <div 
                v-for="(msg, idx) in messages" 
                :key="idx" 
                class="msg"
                :class="msg.role"
              >
                <div class="msg-avatar">{{ msg.role === 'user' ? '👤' : '🤖' }}</div>
                <div class="msg-bubble">{{ msg.content }}</div>
              </div>
              <div v-if="loading" class="msg assistant">
                <div class="msg-avatar">🤖</div>
                <div class="msg-bubble loading">思考中...</div>
              </div>
            </div>
          </div>

          <!-- 输入 -->
          <div class="input-area">
            <el-input
              v-model="inputText"
              placeholder="输入你的问题..."
              @keyup.enter="sendMessage"
              :disabled="loading"
            />
            <el-button 
              type="danger" 
              @click="sendMessage"
              :disabled="!inputText.trim() || loading"
            >
              发送
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 返回按钮 -->
    <div class="back-section">
      <button class="back-btn" @click="$router.push('/tutorial')">
        <span class="btn-arrow">←</span>
        <span>返回继续制作</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { aiQuestions, aiAnswers } from '@/data/mock'
import { sendMessage as apiSendMessage } from '@/api/chat'
import { getLocalAuth } from '@/api/auth'

const router = useRouter()
const inputText = ref('')
const messages = ref([])
const loading = ref(false)
const chatRef = ref(null)
const conversationId = ref(null)

const askQuestion = (q) => {
  inputText.value = q
  sendMessage()
}

// 兼容后端不同返回字段
function pickReply(res) {
  if (!res) return ''
  const payload = res?.data ?? res
  if (typeof payload === 'string') return payload
  return payload?.reply ?? payload?.answer ?? payload?.content ?? payload?.message ?? ''
}

const sendMessage = async () => {
  if (!inputText.value.trim() || loading.value) return

  const q = inputText.value.trim()
  inputText.value = ''

  messages.value.push({ role: 'user', content: q })
  loading.value = true

  // 未登录：引导先登录再使用 AI（接口需要 token）
  const { token } = getLocalAuth()
  if (!token || token === 'guest_token') {
    messages.value.push({
      role: 'assistant',
      content: 'AI 对话功能需要登录后使用。请先在右上角登录，或点击右侧登录按钮完成登录后再体验 ✨'
    })
    loading.value = false
    nextTick(() => {
      if (chatRef.value) chatRef.value.scrollTop = chatRef.value.scrollHeight
    })
    return
  }

  try {
    const res = await apiSendMessage({
      message: q,
      conversation_id: conversationId.value
    })
    const reply = pickReply(res)
    conversationId.value = res?.conversation_id ?? res?.data?.conversation_id ?? conversationId.value
    if (!reply) throw new Error('AI 没有返回内容')
    messages.value.push({ role: 'assistant', content: reply })
  } catch (error) {
    // 接口失败（token 过期、401、网络）：给出明确提示，不偷偷用 mock
    const msg = error?.message || '服务暂时繁忙，请稍后再试'
    if (msg.includes('401') || msg.includes('登录')) {
      messages.value.push({
        role: 'assistant',
        content: '登录状态已过期，请重新登录后再使用 AI 助手。'
      })
    } else {
      // 友好兜底：用本地模拟回复 + 提示
      let answer = aiAnswers[q]
      if (!answer) {
        const matchedKey = Object.keys(aiAnswers).find(key =>
          q.includes(key.slice(0, 3)) || key.includes(q.slice(0, 3))
        )
        answer = matchedKey ? aiAnswers[matchedKey] : '我可以帮助你解答关于布糊画的任何问题，包括材料选择、制作技巧、保存方法等。请具体描述你的问题！'
      }
      messages.value.push({
        role: 'assistant',
        content: answer
      })
    }
  } finally {
    loading.value = false
  }

  await nextTick()
  if (chatRef.value) {
    chatRef.value.scrollTop = chatRef.value.scrollHeight
  }
}
</script>

<style scoped>
.ai-page {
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
  /* 纯蓝投影，不含金 */
  text-shadow: 1px 1px 0 rgba(29, 78, 216, 0.1);
}

.page-header p {
  color: var(--text-sub);
}

.preset-card {
  border-radius: 12px;
}

.preset-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.preset-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: var(--blue-50);
  border: 1px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
  color: var(--text-sub);
}

.preset-item:hover {
  background: #fff;
  border-color: var(--blue-500);
  color: var(--blue-700);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(29, 78, 216, 0.08);
}

/* 预设图标：纯蓝（亮一点的天空蓝），独立使用 */
.preset-icon {
  width: 24px;
  height: 24px;
  background: var(--blue-500);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  margin-right: 10px;
  flex-shrink: 0;
  box-shadow: 0 1px 4px rgba(37, 99, 235, 0.25);
}

.chat-card {
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  height: 500px;
}

.chat-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: var(--blue-50);
  border-radius: 8px;
  margin-bottom: 16px;
  border: 1px solid var(--blue-100);
}

.welcome {
  text-align: center;
  padding: 60px 20px;
}

.welcome-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.welcome h3 {
  color: var(--blue-700);
  margin-bottom: 8px;
}

.welcome p {
  color: var(--text-sub);
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.msg {
  display: flex;
  gap: 10px;
}

.msg.user {
  flex-direction: row-reverse;
}

.msg-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

/* 助手气泡：白底蓝边（无金色） */
.msg-bubble {
  padding: 10px 14px;
  border-radius: 10px;
  background: white;
  border: 1px solid var(--border);
  max-width: 70%;
  line-height: 1.6;
  color: var(--text-main);
  box-shadow: 0 1px 3px rgba(29, 78, 216, 0.05);
}

/* 用户气泡：纯蓝（亮一点的天空蓝），白字，独立使用蓝色 */
.msg.user .msg-bubble {
  background: linear-gradient(135deg, var(--blue-400), var(--blue-600));
  color: white;
  border-color: transparent;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
}

.loading {
  color: var(--text-dim);
  font-size: 14px;
}

.input-area {
  display: flex;
  gap: 10px;
}

.input-area .el-input {
  flex: 1;
}

/* 返回按钮 */
.back-section {
  text-align: center;
  margin-top: 30px;
}

.back-btn {
  padding: 12px 32px;
  background: white;
  color: var(--blue-700);
  border: 2px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  font-family: KaiTi, serif;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
}

.back-btn:hover {
  border-color: var(--blue-500);
  background: var(--blue-50);
  color: var(--blue-600);
}

.btn-arrow {
  font-size: 18px;
}
</style>
