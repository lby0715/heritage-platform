<template>
  <div class="app-layout">
    <!-- 顶部导航 -->
    <header class="navbar">
      <div class="nav-container">
        <div class="logo" @click="$router.push('/')">
          <span class="logo-text">布入世界</span>
          <span class="logo-sub">非遗布糊画文化体验平台</span>
        </div>
        <nav class="nav-links">
          <router-link to="/" class="nav-link" active-class="active">首页</router-link>
          <router-link to="/culture" class="nav-link" active-class="active">认识文化</router-link>
          <router-link to="/tutorial" class="nav-link" active-class="active">制作体验</router-link>
          <router-link to="/ai" class="nav-link" active-class="active">AI助手</router-link>
          <router-link to="/card" class="nav-link" active-class="active">作品卡</router-link>
        </nav>
        <div class="user-area">
          <template v-if="isLoggedIn">
            <span class="user-name">{{ userInfo.nickname || userInfo.username }}</span>
            <span class="logout-btn" @click="handleLogout">退出</span>
          </template>
          <template v-else>
            <button class="login-btn" @click="$router.push('/login')">登录/注册</button>
          </template>
        </div>
      </div>
    </header>

    <!-- 主内容 -->
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

const isLoggedIn = computed(() => !!localStorage.getItem('buhua_token'))

const userInfo = computed(() => {
  try {
    return JSON.parse(localStorage.getItem('buhua_user') || '{}')
  } catch {
    return {}
  }
})

const handleLogout = () => {
  localStorage.removeItem('buhua_token')
  localStorage.removeItem('buhua_user')
  ElMessage.success('已退出登录')
  router.push('/')
}
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-page);
}

.navbar {
  background: #fff;
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 1px 3px rgba(29, 78, 216, 0.04);
}

.nav-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: baseline;
  gap: 8px;
  cursor: pointer;
}

.logo-text {
  font-size: 22px;
  font-weight: bold;
  color: var(--blue-700);
  font-family: KaiTi, STKaiti, 楷体, serif;
  letter-spacing: 2px;
}

.logo-sub {
  font-size: 12px;
  color: var(--text-dim);
  letter-spacing: 1px;
}

.nav-links {
  display: flex;
  gap: 4px;
}

.nav-link {
  padding: 8px 16px;
  color: var(--text-sub);
  text-decoration: none;
  border-radius: 6px;
  font-size: 15px;
  font-family: KaiTi, serif;
  transition: all 0.25s;
  position: relative;
}

.nav-link:hover {
  color: var(--blue-700);
  background: var(--blue-50);
}

/* 激活态：纯金色系（深金→正金文字+下划线），独立一块，不混蓝 */
.nav-link.active {
  color: var(--gold-600);
  font-weight: 600;
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: -18px;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 3px;
  background: linear-gradient(90deg, var(--gold-300), var(--gold-600));
  border-radius: 2px;
}

.user-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name {
  font-size: 14px;
  color: var(--blue-700);
  font-family: KaiTi, serif;
}

.logout-btn {
  font-size: 13px;
  color: var(--text-dim);
  cursor: pointer;
  padding: 4px 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  transition: all 0.25s;
}

.logout-btn:hover {
  color: var(--gold-600);
  border-color: var(--gold-500);
  background: var(--gold-50);
}

/* 登录按钮：纯蓝系渐变（亮蓝→深蓝），完全不含金 */
.login-btn {
  padding: 8px 24px;
  background: linear-gradient(135deg, var(--blue-400), var(--blue-600));
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  font-family: KaiTi, serif;
  transition: all 0.25s;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.18);
}

.login-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.32);
  background: linear-gradient(135deg, var(--blue-300), var(--blue-500));
}

.main-content {
  flex: 1;
  width: 100%;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .nav-container {
    padding: 0 16px;
  }

  .nav-links {
    gap: 0;
  }

  .nav-link {
    padding: 6px 10px;
    font-size: 13px;
  }

  .logo-sub {
    display: none;
  }

  .login-btn {
    padding: 6px 16px;
    font-size: 13px;
  }
}
</style>
