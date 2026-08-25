<template>
  <div class="home-page">
    <!-- 装饰符号（纯金点缀，独立使用） -->
    <div class="decoration-top">
      <span class="decor-mark">❉</span>
      <span class="decor-mark">❉</span>
      <span class="decor-mark">❉</span>
    </div>

    <!-- 主标题（纯蓝文字+纯蓝淡投影） -->
    <h1 class="main-title">布入世界</h1>

    <!-- 副标题 -->
    <p class="sub-title">文化体验平台</p>

    <!-- 分隔装饰（纯蓝分隔线 + 纯金中点◆，分开两块，不互混） -->
    <div class="divider">
      <span class="divider-line"></span>
      <span class="divider-dot">◆</span>
      <span class="divider-line"></span>
    </div>

    <!-- 打字机文字（纯金色，独立） -->
    <p class="typed-line">{{ typedText }}</p>

    <!-- 底部小文字 -->
    <p class="bottom-desc">一段跨越时光的非遗体验之旅</p>

    <!-- 开始体验按钮：纯蓝流光边框+纯蓝背景+纯蓝文字（全蓝系内部深浅混） -->
    <button class="btn-experience" @click="$router.push('/culture')">
      <span class="btn-border"></span>
      <span class="btn-text">开始体验</span>
    </button>

    <!-- 底部装饰（纯金点缀） -->
    <div class="decoration-bottom">
      <span class="decor-mark">❉</span>
      <span class="decor-mark">❉</span>
      <span class="decor-mark">❉</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const fullText = '传承匠心 · 弘扬文化'
const typedText = ref('')
let typeTimer = null

onMounted(() => {
  let index = 0
  typeTimer = setInterval(() => {
    if (index < fullText.length) {
      typedText.value += fullText[index]
      index++
    } else {
      clearInterval(typeTimer)
    }
  }, 200)
})

onUnmounted(() => {
  if (typeTimer) clearInterval(typeTimer)
})
</script>

<style scoped>
.home-page {
  min-height: calc(100vh - 60px);
  /* 纯蓝系背景渐变：极淡蓝→冷白，完全不含黄 */
  background: linear-gradient(180deg, #eff4ff 0%, #f5f7fb 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 16px;
  position: relative;
}

/* ============ 装饰符号（纯金，独立区域） ============ */
.decoration-top,
.decoration-bottom {
  display: flex;
  align-items: center;
  gap: 12px;
}

.decoration-top {
  margin-bottom: 24px;
}

.decoration-bottom {
  margin-top: 40px;
}

.decor-mark {
  color: var(--gold-500);
  font-size: 18px;
  opacity: 0.85;
}

/* ============ 主标题（纯蓝文字+纯蓝投影） ============ */
.main-title {
  font-size: 72px;
  font-weight: bold;
  color: var(--blue-700);
  margin: 0;
  font-family: KaiTi, STKaiti, 楷体, serif;
  letter-spacing: 16px;
  text-indent: 16px;
  /* 投影也是纯蓝系淡影，绝不混金 */
  text-shadow: 2px 2px 0 rgba(29, 78, 216, 0.12);
}

/* ============ 副标题 ============ */
.sub-title {
  font-size: 22px;
  color: var(--text-sub);
  margin: 0;
  font-family: KaiTi, serif;
  letter-spacing: 8px;
  text-indent: 8px;
}

/* ============ 分隔装饰 ============ */
.divider {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 20px 0 12px;
}

/* 分隔线：纯蓝系内部渐变（淡蓝→深蓝→淡蓝），无金 */
.divider-line {
  width: 60px;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--blue-500), transparent);
}

/* 中点◆：纯金色，独立单点，不混在线里 */
.divider-dot {
  color: var(--gold-500);
  font-size: 14px;
}

/* ============ 打字机文字（纯金色，独立一块） ============ */
.typed-line {
  font-size: 18px;
  color: var(--gold-600);
  margin: 0;
  font-family: KaiTi, serif;
  letter-spacing: 4px;
  min-height: 28px;
}

/* ============ 底部小文字 ============ */
.bottom-desc {
  font-size: 13px;
  color: var(--text-dim);
  margin: 0;
  letter-spacing: 2px;
}

/* ============ 开始体验按钮：纯蓝系渐变（全蓝深浅） ============ */
.btn-experience {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 48px;
  margin-top: 20px;
  background: rgba(37, 99, 235, 0.06);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
}

/* 流光边框：纯蓝系（浅亮蓝→亮蓝→深蓝→亮蓝→浅亮蓝），完全不混金 */
.btn-border {
  position: absolute;
  inset: 0;
  border-radius: 6px;
  padding: 2px;
  background: linear-gradient(90deg, transparent, var(--blue-300), var(--blue-600), var(--blue-300), transparent);
  background-size: 200% 100%;
  animation: flowLight 3s linear infinite;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
          mask-composite: exclude;
}

@keyframes flowLight {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.btn-text {
  position: relative;
  font-size: 18px;
  color: var(--blue-700);
  font-family: KaiTi, serif;
  letter-spacing: 6px;
  font-weight: 500;
  transition: color 0.3s ease;
}

.btn-experience:hover {
  transform: scale(1.05);
  background: rgba(37, 99, 235, 0.12);
}

.btn-experience:hover .btn-text {
  color: var(--blue-600);
}

/* ============ 响应式 ============ */
@media (max-width: 768px) {
  .main-title {
    font-size: 48px;
    letter-spacing: 12px;
    text-indent: 12px;
  }

  .sub-title {
    font-size: 18px;
    letter-spacing: 6px;
    text-indent: 6px;
  }

  .divider-line {
    width: 40px;
  }

  .typed-line {
    font-size: 16px;
  }
}
</style>
