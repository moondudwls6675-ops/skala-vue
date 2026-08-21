<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import { useConfigStore } from '@/stores/configStore.js'
import { useFavoriteStore } from '@/stores/favoriteStore.js'
import { useWeatherStore } from '@/stores/weatherStore.js'
import {
  fetchForecast,
  fetchAirPollution,
  fetchSunAndUv,
  airQualityLabel,
} from '@/api/weatherApi.js'
import { findCityMeta } from '@/data/cityList.js'

const route = useRoute()
const router = useRouter()
const configStore = useConfigStore()
const favoriteStore = useFavoriteStore()
const weatherStore = useWeatherStore()

const cityId = ref(route.params.cityId)
const city = ref(null)
const forecastList = ref([])
const airInfo = ref(null)
const sunInfo = ref(null)
const isLoading = ref(false)
const errorMessage = ref('')

onMounted(async () => {
  isLoading.value = true
  try {
    // 스토어에 이미 있으면 재사용, 없으면(직접 진입/새로고침) 다시 호출
    city.value = weatherStore.findById(cityId.value)
    if (!city.value) city.value = await weatherStore.fetchOneCity(cityId.value)
    if (!city.value) {
      errorMessage.value = `'${cityId.value}' 에 해당하는 도시를 찾을 수 없습니다.`
      return
    }

    const meta = findCityMeta(cityId.value)
    const { lat, lon } = city.value

    // 3개 API를 동시에 호출 (순차 await 였다면 3배 느려진다)
    const [forecastRes, airRes, sunRes] = await Promise.all([
      fetchForecast(meta.query),
      fetchAirPollution(lat, lon),
      fetchSunAndUv(lat, lon),
    ])

    forecastList.value = forecastRes.list.slice(0, 8).map((item) => ({
      time: item.dt_txt.slice(5, 16),
      temp: Math.round(item.main.temp),
      status: item.weather[0].description,
      pop: Math.round((item.pop || 0) * 100),
    }))

    airInfo.value = {
      aqi: airRes.list[0].main.aqi,
      pm10: airRes.list[0].components.pm10,
      pm25: airRes.list[0].components.pm2_5,
    }

    sunInfo.value = {
      uv: sunRes.daily.uv_index_max[0],
      sunrise: sunRes.daily.sunrise[0].slice(11),
      sunset: sunRes.daily.sunset[0].slice(11),
    }
  } catch (error) {
    errorMessage.value = '상세 데이터를 가져오지 못했습니다: ' + error.message
  } finally {
    isLoading.value = false
  }
})

const displayTemp = computed(() => (city.value ? configStore.convertTemp(city.value.temp) : 0))
const isHot = computed(() => (city.value ? city.value.temp >= configStore.hotStandard : false))
const isFav = computed(() => (city.value ? favoriteStore.isFavorite(city.value.id) : false))

// 대기질 등급(1~5)에 맞춘 게이지 색상
const airColor = computed(() => {
  const map = { 1: '#67c23a', 2: '#409eff', 3: '#e6a23c', 4: '#f56c6c', 5: '#909399' }
  return map[airInfo.value?.aqi] || '#909399'
})

const onToggleFavorite = () => {
  if (!city.value) return
  favoriteStore.toggleFavorite(city.value.id)
  ElMessage.success(isFav.value ? '즐겨찾기에 추가했습니다.' : '즐겨찾기에서 제외했습니다.')
}

const goBack = () => router.push('/')
</script>

<template>
  <!-- Loading: 지시어만 붙이면 스피너와 막을 쳐준다 (교재 244p) -->
  <div v-loading="isLoading" element-loading-text="상세 데이터를 불러오는 중...">
    <!-- Page Header: 뒤로가기 + 서브 타이틀 (교재 243p) -->
    <el-page-header content="지역별 상세 기상관측 정보" @back="goBack">
      <template #extra>
        <el-button :type="isFav ? 'warning' : 'default'" @click="onToggleFavorite">
          {{ isFav ? '★ 즐겨찾기 해제' : '☆ 즐겨찾기' }}
        </el-button>
      </template>
    </el-page-header>

    <el-alert
      v-if="errorMessage"
      :title="errorMessage"
      type="error"
      show-icon
      :closable="false"
      class="section"
    />

    <template v-else-if="city">
      <!-- Breadcrumb: 현재 위치 경로 표시 (교재 243p) -->
      <el-breadcrumb separator="/" class="section">
        <el-breadcrumb-item :to="{ path: '/' }">Dashboard</el-breadcrumb-item>
        <el-breadcrumb-item>Weather</el-breadcrumb-item>
        <el-breadcrumb-item>{{ city.name }}</el-breadcrumb-item>
      </el-breadcrumb>

      <!-- 현재 날씨: Descriptions (교재 241p) -->
      <el-card shadow="never" class="section">
        <template #header>
          <div class="card-header">
            <span class="emoji">{{ city.icon }}</span>
            <span class="city-name">{{ city.name }}</span>
            <el-tag effect="plain" round>{{ city.status }}</el-tag>
            <el-tag :type="isHot ? 'danger' : 'primary'" effect="dark" size="small">
              {{ isHot ? '🔥 더움' : '❄️ 선선함' }}
            </el-tag>
          </div>
        </template>

        <el-descriptions :column="3" border>
          <el-descriptions-item label="기온">
            {{ displayTemp }}{{ configStore.unitSymbol }}
          </el-descriptions-item>
          <el-descriptions-item label="체감">
            {{ configStore.convertTemp(city.feelsLike) }}{{ configStore.unitSymbol }}
          </el-descriptions-item>
          <el-descriptions-item label="최저 / 최고">
            {{ city.tempMin }} / {{ city.tempMax }}℃
          </el-descriptions-item>
          <el-descriptions-item label="습도">{{ city.humidity }}%</el-descriptions-item>
          <el-descriptions-item label="풍속">{{ city.wind }} m/s</el-descriptions-item>
          <el-descriptions-item label="기압">{{ city.pressure }} hPa</el-descriptions-item>
          <el-descriptions-item label="구름량">{{ city.clouds }}%</el-descriptions-item>
          <el-descriptions-item label="관측 시각" :span="2">{{
            city.observedAt
          }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <el-row :gutter="16" class="section">
        <!-- 대기질 (OpenWeather 추가 API) -->
        <el-col :xs="24" :md="12">
          <el-card v-if="airInfo" shadow="never" class="fill">
            <template #header><span>🌫️ 대기질 (Air Pollution API)</span></template>
            <div class="air-row">
              <el-progress
                type="dashboard"
                :percentage="airInfo.aqi * 20"
                :color="airColor"
                :format="() => airQualityLabel(airInfo.aqi)"
              />
              <el-space direction="vertical" alignment="flex-start">
                <el-statistic title="미세먼지 PM10" :value="airInfo.pm10" suffix="㎍/㎥" />
                <el-statistic title="초미세먼지 PM2.5" :value="airInfo.pm25" suffix="㎍/㎥" />
              </el-space>
            </div>
          </el-card>
        </el-col>

        <!-- 일출·자외선 (외부 API) -->
        <el-col :xs="24" :md="12">
          <el-card v-if="sunInfo" shadow="never" class="fill">
            <template #header><span>🌅 일출·자외선 (Open-Meteo API)</span></template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="일출">{{ sunInfo.sunrise }}</el-descriptions-item>
              <el-descriptions-item label="일몰">{{ sunInfo.sunset }}</el-descriptions-item>
              <el-descriptions-item label="자외선 지수">
                <!-- Rate: 별점 형태로 강도 표현 (교재 240p) -->
                <el-rate
                  :model-value="Math.min(Math.round(sunInfo.uv / 2), 5)"
                  disabled
                  show-score
                  :score-template="`${sunInfo.uv}`"
                />
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
      </el-row>

      <!-- 예보: Table + Progress -->
      <el-card v-if="forecastList.length > 0" shadow="never" class="section">
        <template #header><span>🕒 24시간 예보 (3시간 간격, Forecast API)</span></template>

        <el-table :data="forecastList" stripe size="small" style="width: 100%">
          <el-table-column prop="time" label="시각" width="130" sortable />
          <el-table-column label="기온" width="110" sortable prop="temp">
            <template #default="{ row }">
              <strong>{{ configStore.convertTemp(row.temp) }}{{ configStore.unitSymbol }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="날씨" />
          <el-table-column label="강수 확률" width="200">
            <template #default="{ row }">
              <el-progress :percentage="row.pop" :stroke-width="12" />
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>
  </div>
</template>

<style scoped>
.section {
  margin-top: 16px;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.emoji {
  font-size: 22px;
}
.city-name {
  font-size: 18px;
  font-weight: bold;
}
.fill {
  height: 100%;
}
.air-row {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}
</style>
