<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goHome = () => {
  router.push('/')
}

// 카드로 나열할 기능 목록 (템플릿에서 v-for로 렌더링)
const features = [
  { icon: '🔍', title: '도시 검색', desc: '한글 IME 조합 중에도 입력 즉시 목록이 필터링됩니다.' },
  {
    icon: '🌡️',
    title: '단위 전환',
    desc: '섭씨 ↔ 화씨를 전역 상태로 전환하고 전 화면에 반영합니다.',
  },
  { icon: '⭐', title: '즐겨찾기', desc: 'localStorage에 저장되어 새로고침해도 유지됩니다.' },
  {
    icon: '📊',
    title: '통계 페이지',
    desc: '평균·최고·최저 기온과 습도/풍속을 한눈에 비교합니다.',
  },
  {
    icon: '🌫️',
    title: '대기질·자외선',
    desc: 'OpenWeather 추가 API와 Open-Meteo를 병렬 호출합니다.',
  },
  {
    icon: '🚧',
    title: '404 안내',
    desc: '등록되지 않은 모든 경로를 Catch-all Route로 처리합니다.',
  },
]

const stacks = [
  { name: 'Vue 3 (script setup)', type: 'success' },
  { name: 'Vite', type: 'success' },
  { name: 'Vue Router', type: 'primary' },
  { name: 'Pinia', type: 'primary' },
  { name: 'Axios', type: 'warning' },
  { name: 'Element Plus', type: 'warning' },
]
</script>

<template>
  <div class="about-view">
    <!-- 상단 히어로 -->
    <el-card shadow="never" class="hero">
      <h2 class="hero-title">ℹ️ 서비스 소개</h2>
      <p class="hero-desc">
        Weather Dashboard는 Vue 3 Composition API로 만든 학습용 SPA입니다. 페이지를 이동해도 서버에
        새 HTML을 요청하지 않고, URL에 매칭되는 컴포넌트만 교체합니다. 날씨 값은 Mock이 아니라
        OpenWeatherMap과 Open-Meteo에서 실시간으로 가져옵니다.
      </p>
      <el-space wrap>
        <el-tag v-for="stack in stacks" :key="stack.name" :type="stack.type" effect="light" round>
          {{ stack.name }}
        </el-tag>
      </el-space>
    </el-card>

    <!-- 주요 기능 -->
    <el-row :gutter="12" class="section">
      <el-col v-for="feature in features" :key="feature.title" :xs="24" :sm="12" :md="8">
        <el-card shadow="hover" class="feature-card">
          <div class="feature-icon">{{ feature.icon }}</div>
          <h3 class="feature-title">{{ feature.title }}</h3>
          <el-text size="small" type="info">{{ feature.desc }}</el-text>
        </el-card>
      </el-col>
    </el-row>

    <!-- 데이터가 화면까지 오는 흐름 (Timeline, 교재 242p) -->
    <el-card shadow="never" class="section">
      <template #header><span class="section-title">🔁 데이터가 흐르는 순서</span></template>
      <el-timeline>
        <el-timeline-item timestamp="1. View" type="primary">
          화면이 마운트되면 Pinia store의 action을 호출합니다.
        </el-timeline-item>
        <el-timeline-item timestamp="2. Store" type="primary">
          weatherStore가 도시 5곳을 Promise.all로 병렬 요청합니다.
        </el-timeline-item>
        <el-timeline-item timestamp="3. Axios" type="warning">
          인터셉터가 요청 로그와 401 / 404 / 429 오류를 공통 처리합니다.
        </el-timeline-item>
        <el-timeline-item timestamp="4. Mapper" type="warning">
          응답 JSON을 화면이 쓰는 형태로 변환합니다 (mapToCityItem).
        </el-timeline-item>
        <el-timeline-item timestamp="5. Component" type="success">
          WeatherCard가 props로 받아 렌더링하고, 이벤트로 부모에 알립니다.
        </el-timeline-item>
      </el-timeline>
    </el-card>

    <el-button type="primary" @click="goHome">메인 대시보드로 돌아가기</el-button>
  </div>
</template>

<style scoped>
.about-view {
  font-size: 14px;
  line-height: 1.7;
}
.hero {
  margin-bottom: 16px;
  background: linear-gradient(135deg, rgba(58, 134, 255, 0.08), rgba(255, 255, 255, 0.9));
}
.hero-title {
  margin: 0 0 8px;
  font-size: 20px;
}
.hero-desc {
  margin: 0 0 14px;
  color: #5a6a7d;
  font-size: 14px;
}
.section {
  margin-bottom: 16px;
}
.section-title {
  font-weight: bold;
}
.feature-card {
  height: 100%;
  margin-bottom: 12px;
}
.feature-icon {
  font-size: 24px;
}
.feature-title {
  margin: 6px 0 4px;
  font-size: 15px;
}
</style>
