<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'

import { useWeatherStore } from '@/stores/weatherStore.js'
import { useConfigStore } from '@/stores/configStore.js'
import { useFavoriteStore } from '@/stores/favoriteStore.js'

// 요구사항 6: 본인이 추가한 view (/stats)
const router = useRouter()
const weatherStore = useWeatherStore()
const configStore = useConfigStore()
const favoriteStore = useFavoriteStore()

// Mock이 아니라 대시보드와 '같은' 스토어를 본다 → 두 화면의 숫자가 항상 일치
const { weatherList, isLoading, errorMessage, lastUpdated } = storeToRefs(weatherStore)

onMounted(async () => {
  // /stats 로 직접 진입하거나 새로고침한 경우에도 데이터가 있도록
  if (!weatherStore.hasData) await weatherStore.fetchAllWeather()
})

const list = computed(() => weatherList.value)

const averageTemp = computed(() => {
  if (list.value.length === 0) return 0
  const sum = list.value.reduce((acc, c) => acc + c.temp, 0)
  return Number((sum / list.value.length).toFixed(1))
})

const hottest = computed(() =>
  list.value.reduce((max, c) => (c.temp > max.temp ? c : max), list.value[0] || null),
)

const coldest = computed(() =>
  list.value.reduce((min, c) => (c.temp < min.temp ? c : min), list.value[0] || null),
)

const hotCount = computed(() => list.value.filter((c) => c.temp >= configStore.hotStandard).length)

const mostHumid = computed(() =>
  list.value.reduce((max, c) => (c.humidity > max.humidity ? c : max), list.value[0] || null),
)

// 막대 그래프 길이 계산 (최고 기온 기준 비율)
const barWidth = (temp) => {
  if (!hottest.value || hottest.value.temp === 0) return '0%'
  // 음수 기온에서도 막대가 뒤집히지 않도록 최소 8%를 보장
  const ratio = (temp / hottest.value.temp) * 100
  return `${Math.max(8, Math.min(100, ratio))}%`
}

// 기온대별 색상 (한눈에 더운 곳/추운 곳 구분)
const barColor = (temp) => {
  if (temp >= configStore.hotStandard) return 'linear-gradient(90deg, #ff9f6e, #f2544b)'
  if (temp >= 15) return 'linear-gradient(90deg, #7bd3f7, #3a86ff)'
  return 'linear-gradient(90deg, #b6c9ff, #6c8ae4)'
}

const goDetail = (cityId) => {
  router.push({ name: 'WeatherDetail', params: { cityId } })
}
</script>

<template>
  <div class="stats-view" v-loading="isLoading" element-loading-text="통계를 계산하는 중...">
    <div class="page-title">
      <h2>📈 전체 날씨 통계</h2>
      <el-text size="small" type="info">마지막 갱신 {{ lastUpdated || '-' }}</el-text>
    </div>

    <el-alert
      v-if="errorMessage"
      :title="errorMessage"
      type="error"
      show-icon
      :closable="false"
      class="section"
    />

    <el-empty v-else-if="list.length === 0 && !isLoading" description="표시할 데이터가 없습니다." />

    <template v-else-if="list.length > 0">
      <!-- 요약 지표 (Layout: 24분할 그리드, 교재 237p) -->
      <el-row :gutter="12" class="section">
        <el-col :xs="12" :sm="6">
          <el-card shadow="never">
            <el-statistic
              title="평균 기온"
              :value="configStore.convertTemp(averageTemp)"
              :suffix="configStore.unitSymbol"
            />
          </el-card>
        </el-col>
        <el-col :xs="12" :sm="6">
          <el-card shadow="never">
            <el-statistic
              :title="`가장 더운 곳 · ${hottest.name}`"
              :value="configStore.convertTemp(hottest.temp)"
              :suffix="configStore.unitSymbol"
            />
          </el-card>
        </el-col>
        <el-col :xs="12" :sm="6">
          <el-card shadow="never">
            <el-statistic
              :title="`가장 선선한 곳 · ${coldest.name}`"
              :value="configStore.convertTemp(coldest.temp)"
              :suffix="configStore.unitSymbol"
            />
          </el-card>
        </el-col>
        <el-col :xs="12" :sm="6">
          <el-card shadow="never">
            <el-statistic
              :title="`${configStore.displayHotStandard}${configStore.unitSymbol} 이상`"
              :value="hotCount"
              :suffix="`곳 / ${list.length}곳`"
            />
          </el-card>
        </el-col>
      </el-row>

      <!-- 도시별 기온 비교 막대 -->
      <el-card shadow="never" class="section">
        <template #header>
          <div class="card-header">
            <span class="section-title">🌡️ 도시별 기온 비교</span>
            <el-tag size="small" effect="plain" round>{{ configStore.unitLabel }}</el-tag>
          </div>
        </template>

        <div v-for="city in list" :key="city.id" class="bar-row" @click="goDetail(city.id)">
          <span class="bar-label">
            {{ city.icon }} {{ city.name }}
            <el-icon v-if="favoriteStore.isFavorite(city.id)" class="fav">★</el-icon>
          </span>
          <div class="bar-track">
            <div
              class="bar-fill"
              :style="{ width: barWidth(city.temp), background: barColor(city.temp) }"
            ></div>
          </div>
          <span class="bar-value">
            {{ configStore.convertTemp(city.temp) }}{{ configStore.unitSymbol }}
          </span>
        </div>

        <el-text size="small" type="info" class="hint">
          ※ 막대를 클릭하면 해당 도시의 상세 페이지로 이동합니다.
        </el-text>
      </el-card>

      <!-- 습도 / 풍속 비교 (Table, 교재 240p) -->
      <el-card shadow="never" class="section">
        <template #header>
          <div class="card-header">
            <span class="section-title">💧 습도 · 풍속 비교</span>
            <el-tag v-if="mostHumid" size="small" type="primary" effect="light" round>
              가장 습한 곳: {{ mostHumid.name }} {{ mostHumid.humidity }}%
            </el-tag>
          </div>
        </template>

        <el-table :data="list" stripe size="small" style="width: 100%">
          <el-table-column prop="name" label="도시" width="110" />
          <el-table-column prop="status" label="날씨" width="110" />
          <el-table-column label="습도" sortable prop="humidity">
            <template #default="{ row }">
              <el-progress :percentage="row.humidity" :stroke-width="10" />
            </template>
          </el-table-column>
          <el-table-column prop="wind" label="풍속(m/s)" width="110" sortable />
          <el-table-column label="" width="90">
            <template #default="{ row }">
              <el-button size="small" plain type="primary" @click.stop="goDetail(row.id)">
                상세
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>
  </div>
</template>

<style scoped>
.page-title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}
.page-title h2 {
  margin: 0;
  font-size: 20px;
}
.section {
  margin-bottom: 16px;
}
.section-title {
  font-weight: bold;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.bar-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
  padding: 4px 6px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}
.bar-row:hover {
  background-color: var(--el-color-primary-light-9);
}
.bar-label {
  width: 92px;
  font-size: 13px;
  font-weight: 600;
}
.fav {
  color: var(--el-color-warning);
}
.bar-track {
  flex: 1;
  height: 18px;
  background-color: #eef1f6;
  border-radius: 9px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  border-radius: 9px;
  transition: width 0.4s ease;
}
.bar-value {
  width: 56px;
  text-align: right;
  font-size: 13px;
  font-weight: bold;
  color: #1c3d6e;
}
.hint {
  display: block;
  margin-top: 8px;
}
</style>
