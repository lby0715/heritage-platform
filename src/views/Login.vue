<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-card">
        <!-- 装饰 -->
        <div class="decoration-top">
          <span>❈</span><span>❋</span><span>❈</span>
        </div>

        <div class="login-content">
          <h1 class="login-title">布糊画</h1>
          <p class="login-subtitle">文化体验平台</p>
          <div class="divider">
            <span class="line"></span>
            <span class="diamond">◆</span>
            <span class="line"></span>
          </div>

          <!-- 表单 -->
          <el-form ref="formRef" :model="form" :rules="rules" label-width="0" @submit.prevent>
            <el-form-item prop="username">
              <el-input
                v-model="form.username"
                placeholder="请输入用户名"
                size="large"
                prefix-icon="User"
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="请输入密码"
                size="large"
                prefix-icon="Lock"
                show-password
                @keyup.enter="handleSubmit"
              />
            </el-form-item>

            <el-button
              type="danger"
              size="large"
              class="submit-btn"
              :loading="submitting"
              @click="handleSubmit"
            >
              登 录
            </el-button>
          </el-form>

          <!-- 游客访问 -->
          <div class="guest-section">
            <span class="guest-link" @click="guestLogin">游客访问 →</span>
          </div>
        </div>

        <div class="decoration-bottom">
          <span>❈</span><span>❋</span><span>❈</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login, saveAuth } from '@/api/auth'

const router = useRouter()
const route = useRoute()
const formRef = ref(null)
const submitting = ref(false)

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 32, message: '用户名长度 2-32 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 4, max: 64, message: '密码长度 4-64 个字符', trigger: 'blur' }
  ]
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }

  submitting.value = true
  try {
    // 后端登录接口字段是 nickname（昵称），不是 username
    // 后端逻辑：账号不存在 → 自动注册并登录；账号存在 → 校验密码
    // 所以任意昵称 + 任意密码 第一次会自动注册并登录成功
    const res = await login({
      nickname: form.username,
      password: form.password
    })
    // 兼容 { data: {token, user} } 或直接 {token, user}
    const token = res?.token ?? res?.data?.token
    const user = res?.user ?? res?.data?.user ?? { username: form.username, nickname: form.username }
    if (!token) throw new Error('登录失败：未收到 token')

    saveAuth(token, user)
    ElMessage.success(`登录成功，欢迎 ${user.nickname || user.username}`)
    const redirect = route.query.redirect || '/'
    setTimeout(() => router.push(redirect), 300)
  } catch (error) {
    ElMessage.error(error?.message || '用户名或密码错误，请重试')
  } finally {
    submitting.value = false
  }
}

const guestLogin = () => {
  saveAuth('guest_token', {
    id: 0,
    username: 'guest',
    nickname: '游客'
  })
  ElMessage.success('欢迎游客访问')
  const redirect = route.query.redirect || '/'
  setTimeout(() => router.push(redirect), 200)
}
</script>

<style scoped>
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 20px;
  /* 纯蓝调冷白背景（没有黄色底色混入） */
  background:
    radial-gradient(ellipse at 20% 30%, rgba(37, 99, 235, 0.18) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 70%, rgba(255, 214, 102, 0.18) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, rgba(239, 244, 255, 0.3) 0%, transparent 60%),
    linear-gradient(135deg, #eff4ff 0%, #f5f7fb 50%, #f0f4fb 100%);
}

/* 背景光斑：分别是纯蓝渐变/纯金渐变，各自独立，不混 */
.login-page::before,
.login-page::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.65;
  pointer-events: none;
}

/* 左上光斑：纯蓝渐变（亮蓝→深蓝） */
.login-page::before {
  width: 380px;
  height: 380px;
  top: -80px;
  left: -60px;
  background: linear-gradient(135deg, var(--blue-400), var(--blue-700));
  animation: floatA 14s ease-in-out infinite;
}

/* 右下光斑：纯金渐变（浅金→深金） */
.login-page::after {
  width: 420px;
  height: 420px;
  bottom: -100px;
  right: -80px;
  background: linear-gradient(135deg, var(--gold-300), var(--gold-600));
  animation: floatB 16s ease-in-out infinite;
}

@keyframes floatA {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(40px, 30px) scale(1.1); }
}

@keyframes floatB {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(-30px, -40px) scale(1.08); }
}

.login-container {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 420px;
}

/* 玻璃拟态卡片 */
.login-card {
  position: relative;
  background: rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.55);
  box-shadow:
    0 10px 40px rgba(29, 78, 216, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.7);
  overflow: hidden;
}

/* 装饰符号：纯蓝色（独立，不混） */
.decoration-top, .decoration-bottom {
  display: flex;
  justify-content: center;
  gap: 20px;
  color: var(--blue-700);
  font-size: 20px;
  padding: 20px 0 0;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.6);
}

.decoration-bottom {
  padding: 0 0 20px;
}

.login-content {
  padding: 20px 40px 30px;
  text-align: center;
}

/* 标题：纯蓝色（更深）+ 纯蓝投影（不含金） */
.login-title {
  font-size: 48px;
  color: var(--blue-700);
  margin: 0;
  letter-spacing: 12px;
  font-family: KaiTi, STKaiti, 楷体, serif;
  text-shadow:
    0 2px 6px rgba(255, 255, 255, 0.85),
    1px 1px 0 rgba(29, 78, 216, 0.12);
}

.login-subtitle {
  font-size: 18px;
  color: var(--text-sub);
  margin: 8px 0 20px;
  letter-spacing: 4px;
  font-family: KaiTi, serif;
}

.divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 20px 0 30px;
}

/* 分隔线：纯蓝（淡蓝→蓝→淡蓝） */
.line {
  width: 60px;
  height: 1px;
  background: linear-gradient(to right, transparent, var(--blue-500), transparent);
}

/* 钻石◆：纯金色（独立符号，不是混在线里） */
.diamond {
  color: var(--gold-500);
  font-size: 14px;
  filter: drop-shadow(0 1px 1px rgba(255, 255, 255, 0.6));
}

/* 表单输入框 - 纯蓝主题（focus 外发光是独立的一层蓝晕） */
:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.55);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: 10px;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.8) inset,
    0 2px 8px rgba(29, 78, 216, 0.06);
}

:deep(.el-input__wrapper:hover) {
  background: rgba(255, 255, 255, 0.7);
  box-shadow:
    0 0 0 1px var(--blue-400) inset,
    0 4px 12px rgba(29, 78, 216, 0.1);
}

/* 聚焦：纯蓝色高亮 + 外层纯蓝色晕（独立层，不是金色混） */
:deep(.el-input__wrapper.is-focus) {
  background: rgba(255, 255, 255, 0.78);
  box-shadow:
    0 0 0 1px var(--blue-600) inset,
    0 0 0 3px rgba(37, 99, 235, 0.2);
}

:deep(.el-input__inner) {
  color: var(--blue-800);
}

:deep(.el-input__inner::placeholder) {
  color: rgba(30, 58, 138, 0.35);
}

:deep(.el-input__prefix-inner) {
  color: var(--blue-500);
}

/* 提交按钮：纯蓝渐变（亮蓝→深蓝，全蓝内部，完全不混金） */
.submit-btn {
  width: 100%;
  margin-top: 10px;
  border-radius: 10px;
  font-size: 16px;
  letter-spacing: 4px;
  font-family: KaiTi, serif;
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%) !important;
  border: none !important;
  color: #fff !important;
  box-shadow: 0 4px 16px rgba(37, 99, 235, 0.3);
  transition: all 0.3s;
}

.submit-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 22px rgba(37, 99, 235, 0.42);
  background: linear-gradient(135deg, var(--blue-300) 0%, var(--blue-600) 100%) !important;
}

/* 游客访问 */
.guest-section {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px dashed rgba(29, 78, 216, 0.3);
}

.guest-link {
  font-size: 14px;
  color: var(--text-sub);
  cursor: pointer;
  transition: color 0.3s;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.6);
}

.guest-link:hover {
  color: var(--blue-600);
  font-weight: 500;
}

@media (max-width: 768px) {
  .login-content {
    padding: 20px 24px 30px;
  }

  .login-title {
    font-size: 36px;
    letter-spacing: 8px;
  }
}
</style>
