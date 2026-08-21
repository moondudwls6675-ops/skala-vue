<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import UnitToggler from '@/components/exercise/UnitToggler.vue'

const route = useRoute()
const router = useRouter()

// el-menu의 활성 항목을 현재 라우트 경로와 동기화
const activeMenu = computed(() => route.path)

// 메뉴를 고르면 Programmatic Navigation으로 이동
const handleSelect = (index) => {
  router.push(index)
}
</script>

<template>
  <!-- Container: 레이아웃 외곽을 잡는 부모 컨테이너 (교재 237p) -->
  <el-container class="app-container">
    <el-header class="app-header">
      <div class="header-inner">
        <div class="brand">
          <span class="brand-icon">🌤️</span>
          <div class="brand-text">
            <h1 class="logo">Weather Dashboard</h1>
            <span class="tagline">Vue 3 · Pinia · Element Plus</span>
          </div>
        </div>

        <!-- Menu: 내비게이션 (교재 243p) -->
        <el-menu
          :default-active="activeMenu"
          mode="horizontal"
          :ellipsis="false"
          class="app-menu"
          @select="handleSelect"
        >
          <el-menu-item index="/">날씨 대시보드</el-menu-item>
          <el-menu-item index="/stats">통계</el-menu-item>
          <el-menu-item index="/about">서비스 소개</el-menu-item>
        </el-menu>

        <!-- Navigation Bar 옆에 단위 설정 UI 배치 -->
        <UnitToggler />
      </div>
    </el-header>

    <el-main class="app-main">
      <!-- 라우트가 바뀔 때 부드럽게 교체 (SPA 체감 품질) -->
      <RouterView v-slot="{ Component }">
        <Transition name="fade-slide" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </el-main>

    <el-footer class="app-footer">
      <!-- Text: 표준 텍스트 컴포넌트 (교재 237p) -->
      <el-text size="small" type="info">
        Data by OpenWeatherMap · Open-Meteo | Vue 3 + Pinia + Axios + Element Plus
      </el-text>
    </el-footer>
  </el-container>

  <!-- Backtop: 맨 위로 이동 버튼 (교재 243p) -->
  <el-backtop :right="40" :bottom="40" />
</template>

<style scoped>
.app-container {
  max-width: 1000px;
  margin: 0 auto;
}

/* 스크롤해도 상단에 붙어 있는 반투명 헤더 */
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  height: auto;
  padding: 0 12px;
  border-radius: 0 0 14px 14px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(58, 134, 255, 0.15);
  box-shadow: 0 4px 16px rgba(58, 134, 255, 0.08);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 10px 0;
}
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
}
.brand-icon {
  font-size: 26px;
  /* 해가 천천히 떠오르는 듯한 미세한 움직임 */
  animation: float 3.5s ease-in-out infinite;
}
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}
.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}
.logo {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  background: linear-gradient(90deg, #3a86ff, #00b4d8);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.tagline {
  font-size: 11px;
  color: #8a97a8;
}
.app-menu {
  flex: 1;
  justify-content: center;
  border-bottom: none;
  background: transparent;
}
.app-main {
  padding: 24px 0;
}
.app-footer {
  text-align: center;
  height: auto;
  padding: 16px 0;
}

@media (prefers-reduced-motion: reduce) {
  .brand-icon {
    animation: none;
  }
}
</style>
