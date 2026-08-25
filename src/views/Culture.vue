<template>
  <div class="culture-page">
    <!-- 领盒子动画 -->
    <div v-if="!boxOpened" class="receive-box">
      <!-- 盲盒 - 礼物盒形式 -->
      <transition name="box-fade">
        <div v-if="!boxGone" class="gift-stage">
          <!-- 金光特效层 -->
          <div v-if="boxShining" class="light-burst">
            <div class="beam" v-for="i in 12" :key="i" :style="{ '--i': i }"></div>
            <div class="sparkle" v-for="i in 20" :key="'s'+i" :style="{ '--i': i }"></div>
          </div>

          <div class="gift-box" :class="{ shaking: boxShaking, popping: boxShining }" @click="openBox">
            <!-- 盒盖（顶部） -->
            <div class="gift-lid">
              <!-- 蝴蝶结 -->
              <div class="bow" :class="{ popping: boxShining }">
                <div class="bow-loop bow-loop-left"></div>
                <div class="bow-loop bow-loop-right"></div>
                <div class="bow-knot"></div>
                <div class="bow-tail bow-tail-left"></div>
                <div class="bow-tail bow-tail-right"></div>
              </div>
            </div>
            
            <!-- 盒身 -->
            <div class="gift-body">
              <div class="gift-text">
                <span class="gift-title">布入世界体验盒</span>
              </div>
            </div>
          </div>

          <p v-if="!boxShaking && !boxShining" class="box-hint">点击打开盲盒</p>
          <p v-if="boxShaking" class="box-hint shaking-text">即将开启...</p>
          <p v-if="boxShining" class="box-hint shining-text">✨ 惊喜开启 ✨</p>
          <p class="box-sub-hint">（布入世界 · 滕氏布糊画体验套装）</p>
        </div>
      </transition>

      <!-- 电影胶片放映（盒子消失后出现，全宽自动滚动） -->
      <transition name="fade">
        <div v-if="boxGone" class="film-show">
          <div class="film-frame">
            <div class="reel reel-left"><div class="reel-ring"><span>◎</span></div></div>
            <div class="reel reel-right"><div class="reel-ring"><span>◎</span></div></div>
            <div class="film-screen">
              <div class="film-scroller">
                <img v-for="(img, idx) in showImages" :key="idx" :src="img" :alt="`展示图${idx + 1}`" class="film-shot" />
                <img v-for="(img, idx) in showImages" :key="'copy-' + idx" :src="img" :alt="`展示图${idx + 1}`" class="film-shot" />
              </div>
              <div class="film-vignette"></div>
            </div>
            <div class="perfs perfs-top"></div>
            <div class="perfs perfs-bot"></div>
          </div>
          <div class="box-info">
            <h3>布入世界 · 文化体验盒</h3>
            <p>国家非遗 · 滕氏布糊画 · 首款作品《月下玉兔》</p>
            <button class="enter-btn" @click="goCulture">
              <span>查看文化介绍</span>
              <span class="btn-arrow">→</span>
            </button>
          </div>
        </div>
      </transition>
    </div>

    <template v-if="boxOpened">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1>布入世界</h1>
        <p>滕氏布糊画非遗科普专区</p>
      </div>

      <!-- 卡片导航 -->
      <div class="card-nav">
        <div
          v-for="card in cultureCards"
          :key="card.id"
          class="nav-item"
          :class="{ active: currentCard === card.id }"
          @click="selectCard(card.id)"
        >
          <span class="nav-icon">{{ card.icon }}</span>
          <span class="nav-title">{{ card.title }}</span>
        </div>
      </div>

      <!-- 卡片内容区 -->
      <transition name="card-slide" mode="out-in">
        <div :key="currentCard" class="card-display">
          <div class="content-card">
            <!-- 卡片头部 -->
            <div class="card-head">
              <div class="card-icon">{{ currentData.icon }}</div>
              <div class="card-title-area">
                <h2>{{ currentData.title }}</h2>
                <p class="card-subtitle">{{ currentData.subtitle }}</p>
              </div>
            </div>

            <!-- 卡片正文 -->
            <p class="card-content">{{ currentData.content }}</p>

            <!-- 装饰线 -->
            <div class="card-divider">
              <span class="line"></span>
              <span class="diamond">◆</span>
              <span class="line"></span>
            </div>

            <!-- 卡片页码 -->
            <div class="card-pagination">
              <span>{{ currentCard + 1 }} / {{ cultureCards.length }}</span>
            </div>
          </div>
        </div>
      </transition>

      <!-- 体验盒物品（最后一页显示） -->
      <transition name="fade">
        <div v-if="currentCard === cultureCards.length - 1" class="tools-section">
          <h3 class="section-title">🧰 体验盒内物品</h3>
          <div class="tools-list">
            <div v-for="(tool, idx) in buhuaInfo.tools" :key="idx" class="tool-item">
              <span class="tool-check">✓</span>
              <span>{{ tool }}</span>
            </div>
          </div>
        </div>
      </transition>

      <!-- 翻页按钮 -->
      <div class="nav-buttons">
        <button
          v-if="currentCard > 0"
          class="nav-btn prev"
          @click="currentCard--"
        >
          <span>←</span>
          <span>上一页</span>
        </button>
        <button
          v-if="currentCard < cultureCards.length - 1"
          class="nav-btn next"
          @click="currentCard++"
        >
          <span>下一页</span>
          <span>→</span>
        </button>
      </div>

      <!-- 开始制作按钮（最后一页显示） -->
      <transition name="fade">
        <div v-if="currentCard === cultureCards.length - 1" class="action-section">
          <p class="action-hint">文化已了解，准备好动手制作了吗？</p>
          <button class="action-btn" @click="goTutorial">
            <span class="btn-text">开始制作</span>
            <span class="btn-arrow">→</span>
          </button>
        </div>
      </transition>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { buhuaInfo, cultureCards as mockCards } from '@/data/mock'
import { getWorkshopContent } from '@/api/culture'
import { markViewed } from '@/api/progress'

const router = useRouter()
const boxOpened = ref(false)
const boxShaking = ref(false)
const boxShining = ref(false)
const boxGone = ref(false)
const currentCard = ref(0)
const loadingContent = ref(false)

// 文化介绍卡片：优先用后端，失败则退回 mock
const cultureCards = ref(mockCards)

// 胶片放映图
const showImages = ref([
  '/culture/show-1.png',
  '/culture/show-2.png',
  '/culture/show-3.png',
  '/culture/show-4.png'
])

// 把后端返回的卡片数组归一化，统一格式（兼容不同字段）
function normalizeCards(list) {
  if (!Array.isArray(list)) return mockCards
  return list.map((item, idx) => {
    const id = typeof item?.id === 'number' ? item.id : idx
    return {
      id,
      icon: item?.icon || '📖',
      title: item?.title || `第${idx + 1}节`,
      subtitle: item?.subtitle || item?.sub_title || '',
      content: item?.content || item?.body || item?.description || '',
      highlights: item?.highlights || item?.cards || item?.data_points || []
    }
  })
}

const currentData = computed(() => cultureCards.value[currentCard.value] || mockCards[0])

// 拉取工坊文化内容
async function loadContent() {
  loadingContent.value = true
  try {
    const res = await getWorkshopContent('yuxia-yutu')
    // 可能直接是 { cards, images } 或 { data: { cards, images } }
    const data = res?.data || res
    if (data?.cards && Array.isArray(data.cards) && data.cards.length > 0) {
      cultureCards.value = normalizeCards(data.cards)
    }
    if (data?.images && Array.isArray(data.images) && data.images.length > 0) {
      showImages.value = data.images
    }
  } catch (e) {
    // 后端失败时保持 mock 数据，不报错打断用户
    console.warn('文化内容加载失败，使用本地 mock', e)
  } finally {
    loadingContent.value = false
  }
}

onMounted(loadContent)

// 点击卡片导航切页：切到最后一页时，若已经打开盒子，自动上报"已看完文化"
function onCardChange(id) {
  currentCard.value = id
  if (boxOpened.value && id === cultureCards.value.length - 1) {
    markViewed({ type: 'culture', workshop_slug: 'yuxia-yutu' }).catch(() => {})
  }
}

// 暴露给模板：卡片导航点击（原模板用 @click="currentCard = card.id"，改成函数形式）
function selectCard(cardId) {
  if (typeof cardId === 'number') {
    onCardChange(cardId)
  } else if (typeof cultureCards.value[cardId]?.id === 'number') {
    onCardChange(cultureCards.value[cardId].id)
  } else {
    onCardChange(cardId)
  }
}

const openBox = () => {
  if (boxShaking.value || boxShining.value) return
  boxShaking.value = true
  setTimeout(() => {
    boxShaking.value = false
    boxShining.value = true
  }, 600)
  setTimeout(() => {
    boxGone.value = true
  }, 1400)
}

const goCulture = () => {
  boxOpened.value = true
}

// 跳转到教程页，同时上报已看完文化
const goTutorial = () => {
  markViewed({ type: 'culture', workshop_slug: 'yuxia-yutu' }).catch(() => {})
  router.push('/tutorial')
}

onBeforeUnmount(() => {})
</script>

<style scoped>
.culture-page {
  padding-bottom: 40px;
}

/* 领盒子 - 盲盒礼物居中 */
.receive-box {
  text-align: center;
  padding: 40px 20px 20px;
}

/* 盒子淡出过渡 */
.box-fade-leave-active {
  transition: all 0.8s ease;
}
.box-fade-leave-to {
  opacity: 0;
  transform: scale(1.3) translateY(-40px);
}

.gift-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 500px;
  position: relative;
}

/* ===== 盲盒礼物盒 - 正面视角 ===== */
.gift-box {
  position: relative;
  width: 300px;
  height: 340px;
  cursor: pointer;
  animation: gift-float 3s ease-in-out infinite;
}

@keyframes gift-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.gift-box:hover {
  animation-play-state: paused;
  transform: translateY(-4px);
}

/* 抖动动画 */
.gift-box.shaking {
  animation: gift-shake 0.6s ease-in-out;
}

@keyframes gift-shake {
  0%, 100% { transform: translateX(0); }
  15% { transform: translateX(-6px) rotate(-1deg); }
  30% { transform: translateX(6px) rotate(1deg); }
  45% { transform: translateX(-6px) rotate(-1deg); }
  60% { transform: translateX(6px) rotate(1deg); }
  75% { transform: translateX(-3px); }
  90% { transform: translateX(3px); }
}

/* 爆开效果 */
.gift-box.popping {
  animation: gift-pop 0.7s ease-out forwards;
  z-index: 10;
}

@keyframes gift-pop {
  0% { transform: scale(1); }
  30% { transform: scale(1.1) rotate(2deg); }
  60% { transform: scale(1.2) rotate(-1deg); }
  100% { transform: scale(0.4) rotate(3deg); opacity: 0; }
}

/* 盒身 - 矩形正面 */
.gift-body {
  position: absolute;
  bottom: 0;
  width: 280px;
  height: 260px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(180deg, var(--blue-500) 0%, var(--blue-700) 100%);
  border-radius: 6px;
  box-shadow:
    inset 0 0 0 2px var(--gold-500),
    inset 0 -20px 40px rgba(0,0,0,0.2),
    0 20px 40px rgba(29, 78, 216, 0.35);
  overflow: hidden;
}

/* 盒身文字 - 横向居中 */
.gift-text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}

.gift-title {
  color: var(--gold-300);
  font-family: KaiTi, serif;
  font-size: 22px;
  font-weight: bold;
  letter-spacing: 6px;
  text-shadow: 
    0 2px 4px rgba(0,0,0,0.5),
    0 0 20px rgba(255, 214, 102, 0.3);
  padding-left: 6px;
  white-space: nowrap;
}

/* 盒盖 - 更美观的顶盖 */
.gift-lid {
  position: absolute;
  top: 40px;
  width: 320px;
  height: 60px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(180deg, var(--blue-400) 0%, var(--blue-500) 40%, var(--blue-600) 100%);
  border-radius: 8px 8px 4px 4px;
  box-shadow:
    inset 0 0 0 2px var(--gold-500),
    inset 0 4px 12px rgba(255,255,255,0.25),
    inset 0 -4px 8px rgba(0,0,0,0.15),
    0 10px 25px rgba(0,0,0,0.3),
    0 2px 6px rgba(0,0,0,0.2);
  z-index: 5;
  transition: all 0.5s ease;
}

/* 盒盖顶部装饰线 */
.gift-lid::before {
  content: '';
  position: absolute;
  top: 8px;
  left: 15px;
  right: 15px;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--gold-300), transparent);
  opacity: 0.7;
}

/* 盒盖底部装饰线 */
.gift-lid::after {
  content: '';
  position: absolute;
  bottom: 6px;
  left: 20px;
  right: 20px;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--gold-500), transparent);
  opacity: 0.5;
}

.gift-box.popping .gift-lid {
  transform: translateX(-50%) translateY(-40px) scale(1.1);
  opacity: 0;
}

/* ===== 蝴蝶结 ===== */
.bow {
  position: absolute;
  top: -5px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
}

.gift-box.popping .bow {
  animation: bow-pop 0.7s ease-out forwards;
}

@keyframes bow-pop {
  0% { transform: translateX(-50%) scale(1); }
  30% { transform: translateX(-50%) scale(1.3) rotate(10deg); }
  60% { transform: translateX(-50%) scale(1.1) rotate(-10deg); }
  100% { transform: translateX(-50%) scale(0.4) rotate(15deg) translateY(-40px); opacity: 0; }
}

/* 蝴蝶结主体 - 两个环形 */
.bow-loop {
  position: absolute;
  top: 0;
  width: 40px;
  height: 36px;
  background: linear-gradient(135deg, var(--gold-300) 0%, var(--gold-500) 60%, var(--gold-700) 100%);
  border-radius: 50% 50% 45% 45% / 65% 65% 35% 35%;
  box-shadow: 
    inset -4px -4px 8px rgba(0,0,0,0.15),
    inset 4px 4px 8px rgba(255,255,255,0.25);
}

.bow-loop-left {
  left: -30px;
  transform: rotate(-15deg);
}

.bow-loop-right {
  right: -30px;
  transform: rotate(15deg);
}

/* 蝴蝶结中心结 */
.bow-knot {
  position: absolute;
  width: 18px;
  height: 28px;
  left: 50%;
  transform: translateX(-50%);
  top: 4px;
  background: linear-gradient(180deg, var(--gold-400) 0%, var(--gold-600) 100%);
  border-radius: 3px;
  box-shadow: 
    inset -3px 0 6px rgba(0,0,0,0.15),
    inset 3px 0 6px rgba(255,255,255,0.25);
  z-index: 2;
}

/* 蝴蝶结飘带 - 两个小三角往下 */
.bow-tail {
  position: absolute;
  width: 0;
  height: 0;
  top: 34px;
  border-style: solid;
}

.bow-tail-left {
  left: -12px;
  border-width: 0 0 22px 14px;
  border-color: transparent transparent var(--gold-500) transparent;
  transform: rotate(-20deg);
}

.bow-tail-right {
  right: -12px;
  border-width: 0 14px 22px 0;
  border-color: transparent var(--gold-500) transparent transparent;
  transform: rotate(20deg);
}

/* ===== 金光特效 ===== */
.light-burst {
  position: absolute;
  width: 600px;
  height: 600px;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 20;
}

/* 光束 */
.beam {
  position: absolute;
  width: 8px;
  height: 300px;
  left: 50%;
  top: 50%;
  margin-left: -4px;
  margin-top: -300px;
  background: linear-gradient(to bottom, transparent 0%, var(--gold-300) 50%, transparent 100%);
  border-radius: 4px;
  transform-origin: 50% 100%;
  animation: beam-burst 0.9s ease-out forwards;
  animation-delay: calc(var(--i) * 0.04s);
  opacity: 0;
  filter: blur(2px);
}

/* 12道光束 - 每30度一道 */
.beam:nth-child(1)  { transform: rotate(0deg); }
.beam:nth-child(2)  { transform: rotate(30deg); }
.beam:nth-child(3)  { transform: rotate(60deg); }
.beam:nth-child(4)  { transform: rotate(90deg); }
.beam:nth-child(5)  { transform: rotate(120deg); }
.beam:nth-child(6)  { transform: rotate(150deg); }
.beam:nth-child(7)  { transform: rotate(180deg); }
.beam:nth-child(8)  { transform: rotate(210deg); }
.beam:nth-child(9)  { transform: rotate(240deg); }
.beam:nth-child(10) { transform: rotate(270deg); }
.beam:nth-child(11) { transform: rotate(300deg); }
.beam:nth-child(12) { transform: rotate(330deg); }

@keyframes beam-burst {
  0% { 
    opacity: 0; 
    transform-origin: 50% 100%;
  }
  20% { opacity: 1; }
  80% { opacity: 0.8; }
  100% { opacity: 0; }
}

/* 星光粒子 */
.sparkle {
  position: absolute;
  width: 8px;
  height: 8px;
  left: 50%;
  top: 50%;
  background: var(--gold-300);
  border-radius: 50%;
  box-shadow: 0 0 8px var(--gold-500), 0 0 16px var(--gold-300);
  animation: sparkle-fly 1s ease-out forwards;
  animation-delay: calc(var(--i) * 0.03s);
  opacity: 0;
}

.sparkle:nth-child(odd) {
  width: 6px;
  height: 6px;
  background: var(--gold-500);
}

@keyframes sparkle-fly {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0);
  }
  15% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: 
      translate(
        calc(-50% + sin(var(--i) * 45deg) * 100px),
        calc(-50% + cos(var(--i) * 45deg) * 100px)
      ) 
      scale(0);
  }
}

/* 提示文字 */
.box-hint {
  margin-top: 30px;
  color: var(--text-sub);
  font-size: 18px;
  font-family: KaiTi, serif;
  transition: all 0.3s ease;
}

.box-hint.shaking-text {
  color: var(--gold-500);
  animation: text-pulse 0.3s ease-in-out infinite;
}

.box-hint.shining-text {
  color: var(--gold-500);
  font-size: 22px;
  text-shadow: 0 0 10px var(--gold-300);
  animation: text-glow 0.5s ease-in-out infinite alternate;
}

@keyframes text-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes text-glow {
  0% { text-shadow: 0 0 10px var(--gold-300); }
  100% { text-shadow: 0 0 20px var(--gold-500), 0 0 30px var(--gold-300); }
}

.box-sub-hint {
  margin-top: 6px;
  color: var(--text-dim);
  font-size: 14px;
}

/* ===== 电影胶片 ===== */
.film-show {
  width: 100%;
  max-width: 100vw;
  margin: 0;
  padding: 10px 0;
}

.film-frame {
  position: relative;
  padding: 40px 0;
  background:
    radial-gradient(ellipse at center, rgba(219, 231, 255, 0.7) 0%, rgba(245, 247, 251, 0.9) 80%);
  border-radius: 18px;
}

/* 卷轴：纯蓝渐变身 + 金边独立圈（不混） */
.reel {
  position: absolute;
  top: 50%;
  width: 56px;
  height: 56px;
  z-index: 3;
}
.reel-left  { left: 0; transform: translateY(-50%); }
.reel-right { right: 0; transform: translateY(-50%); }

.reel-ring {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  /* 纯蓝渐变 */
  background: linear-gradient(145deg, var(--blue-500) 0%, var(--blue-800) 100%);
  box-shadow:
    inset 0 0 0 4px var(--blue-700),
    /* 金边独立一圈，作为独立层，不混入蓝的渐变 */
    inset 0 0 0 5px var(--gold-500),
    0 4px 12px rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: reel-spin 2s linear infinite;
}
.reel-right .reel-ring { animation-delay: -1s; }

.reel-ring span {
  color: var(--gold-300);
  font-size: 22px;
}

@keyframes reel-spin {
  to { transform: rotate(360deg); }
}

/* 放映屏幕 */
.film-screen {
  position: relative;
  margin: 0 50px;
  height: 85vh;
  min-height: 500px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--blue-800);
  border: 8px solid var(--border);
  box-shadow:
    inset 0 0 30px rgba(0,0,0,0.8),
    0 6px 24px rgba(29, 78, 216, 0.3),
    /* 外框加独立金色外线（一层纯金，不混在蓝里） */
    0 0 0 2px var(--gold-500);
}

.film-scroller {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: stretch;
  animation: film-marquee 28s linear infinite;
  will-change: transform;
}

@keyframes film-marquee {
  0%   { transform: translateX(0%); }
  100% { transform: translateX(-50%); }
}

.film-shot {
  flex: 0 0 calc(100% / 4);
  height: 100%;
  object-fit: cover;
  box-sizing: border-box;
  border: 3px solid #eef2f7;
  filter: saturate(1.05) contrast(1.02) brightness(1.02);
}

.film-vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse at center, transparent 55%, rgba(30, 58, 138, 0.4) 100%),
    linear-gradient(90deg, rgba(215,222,234,0.22), transparent 8%, transparent 92%, rgba(215,222,234,0.22));
  mix-blend-mode: multiply;
}

/* 胶片齿孔：纯蓝 */
.perfs {
  position: absolute;
  left: 48px;
  right: 48px;
  height: 14px;
  background-image: radial-gradient(circle, var(--blue-600) 3px, transparent 3.5px);
  background-size: 20px 20px;
  background-repeat: repeat-x;
  background-position: center;
  opacity: 0.7;
}
.perfs-top { top: 20px; }
.perfs-bot { bottom: 20px; }

/* 体验盒说明卡片：冷蓝背景 + 纯蓝描边 + 独立金色细线描边（两层独立） */
.box-info {
  margin-top: 20px;
  padding: 24px 32px;
  background: linear-gradient(135deg, #ffffff 0%, var(--blue-50) 100%);
  border-radius: 14px;
  border: 2px solid var(--blue-600);
  display: inline-block;
  text-align: center;
  /* 外面套一层独立纯金边（不参与内边渐变） */
  box-shadow: 0 0 0 1px var(--gold-500);
}

.box-info h3 {
  color: var(--blue-700);
  font-size: 20px;
  font-family: KaiTi, serif;
  margin-bottom: 8px;
}

.box-info p {
  color: var(--text-sub);
  margin: 4px 0;
}

/* enter-btn：纯蓝系渐变（亮蓝→深蓝，全蓝内部） */
.enter-btn {
  margin-top: 16px;
  padding: 14px 40px;
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 16px;
  font-family: KaiTi, serif;
  letter-spacing: 4px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
  box-shadow: 0 4px 16px rgba(37, 99, 235, 0.3);
}

.enter-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(37, 99, 235, 0.42);
  background: linear-gradient(135deg, var(--blue-300) 0%, var(--blue-600) 100%);
}

.enter-btn .btn-arrow {
  font-size: 18px;
}

/* 过渡动画 */
.fade-up-enter-active,
.fade-up-leave-active {
  transition: all 0.5s ease;
}

.fade-up-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.fade-up-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 页面标题：左右两条独立颜色的装饰条（不是同一个渐变内混） */
.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding: 30px 20px;
  /* 冷蓝调背景 */
  background: linear-gradient(135deg, var(--blue-50) 0%, #f5f7fb 100%);
  border-radius: 16px;
  /* 左右各一条独立色条 — 左金、右蓝，分开独立，不是混合渐变 */
  border-left: 4px solid var(--gold-500);
  border-right: 4px solid var(--blue-600);
}

.page-header h1 {
  font-size: 32px;
  color: var(--blue-700);
  margin-bottom: 8px;
  font-family: KaiTi, serif;
  letter-spacing: 8px;
  /* 纯蓝淡投影，无金 */
  text-shadow: 1px 1px 0 rgba(29, 78, 216, 0.1);
}

.page-header p {
  color: var(--text-sub);
}

/* 卡片导航 */
.card-nav {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
  flex-wrap: wrap;
  justify-content: center;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  background: white;
  border: 2px solid var(--border);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  color: var(--text-dim);
  font-size: 14px;
  font-family: KaiTi, serif;
}

.nav-item:hover {
  border-color: var(--blue-600);
  color: var(--blue-700);
  background: var(--blue-50);
}

/* 激活态：纯蓝渐变（全蓝深浅），白字 */
.nav-item.active {
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  border-color: transparent;
  color: white;
  box-shadow: 0 2px 12px rgba(37, 99, 235, 0.32);
}

.nav-icon {
  font-size: 18px;
}

/* 卡片内容区 */
.card-display {
  perspective: 1000px;
}

.content-card {
  background: white;
  border-radius: 16px;
  padding: 36px;
  box-shadow: 0 4px 24px rgba(29, 78, 216, 0.08);
  border: 1px solid var(--border);
  position: relative;
  overflow: hidden;
}

/* 顶部装饰条：纯蓝渐变（亮→深→亮，全蓝内部） */
.content-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--blue-300), var(--blue-600), var(--blue-300));
}

.card-head {
  display: flex;
  gap: 20px;
  align-items: center;
  margin-bottom: 24px;
}

.card-icon {
  font-size: 48px;
  flex-shrink: 0;
}

.card-title-area h2 {
  color: var(--blue-700);
  font-size: 24px;
  margin-bottom: 4px;
  font-family: KaiTi, serif;
}

/* 副标题：纯金色（独立一块，不混入蓝标题） */
.card-subtitle {
  color: var(--gold-600);
  font-size: 14px;
}

.card-content {
  color: var(--text-sub);
  line-height: 2;
  font-size: 16px;
  margin-bottom: 24px;
  text-indent: 2em;
}

/* 装饰线 */
.card-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 20px 0;
}

/* 分隔线：纯蓝 */
.card-divider .line {
  width: 80px;
  height: 1px;
  background: linear-gradient(to right, transparent, var(--blue-400), transparent);
}

/* 中点：纯金色（独立） */
.card-divider .diamond {
  color: var(--gold-500);
  font-size: 12px;
}

.card-pagination {
  text-align: center;
  color: var(--text-dim);
  font-size: 13px;
}

/* 体验盒物品 */
.tools-section {
  margin-top: 24px;
}

.section-title {
  color: var(--blue-700);
  font-size: 18px;
  margin-bottom: 16px;
  font-family: KaiTi, serif;
}

.tools-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tool-item {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  text-align: left;
  gap: 10px;
  padding: 12px 18px;
  background: linear-gradient(135deg, #ffffff 0%, var(--blue-50) 100%);
  border-radius: 10px;
  color: var(--text-sub);
  border: 1px solid var(--border);
  transition: all 0.3s;
}

.tool-item:hover {
  border-color: var(--blue-500);
  background: #fff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(29, 78, 216, 0.1);
}

/* 对号：纯金色（独立符号） */
.tool-check {
  color: var(--gold-600);
  font-weight: bold;
}

/* 翻页按钮 */
.nav-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}

.nav-btn {
  padding: 10px 28px;
  background: white;
  border: 2px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
  color: var(--blue-700);
  font-family: KaiTi, serif;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
}

.nav-btn:hover {
  border-color: var(--blue-500);
  background: var(--blue-50);
}

/* 下一页：纯蓝系渐变（全蓝内部） */
.nav-btn.next {
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  color: white;
  border-color: transparent;
}

.nav-btn.next:hover {
  opacity: 0.92;
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.35);
}

/* 开始制作按钮 */
.action-section {
  text-align: center;
  padding: 30px 20px 10px;
}

.action-hint {
  color: var(--text-sub);
  font-size: 16px;
  margin-bottom: 20px;
}

/* 纯蓝渐变按钮（亮蓝→深蓝，全蓝内部） */
.action-btn {
  padding: 16px 48px;
  background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-700) 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 18px;
  font-family: KaiTi, serif;
  letter-spacing: 4px;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s;
  box-shadow: 0 4px 16px rgba(37, 99, 235, 0.3);
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(37, 99, 235, 0.42);
}

.btn-arrow {
  font-size: 20px;
}

/* 过渡动画 */
.card-slide-enter-active,
.card-slide-leave-active {
  transition: all 0.4s ease;
}

.card-slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.card-slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .content-card {
    padding: 24px 20px;
  }

  .card-icon {
    font-size: 36px;
  }

  .card-title-area h2 {
    font-size: 20px;
  }

  .nav-item {
    padding: 8px 12px;
    font-size: 13px;
  }
}
</style>
