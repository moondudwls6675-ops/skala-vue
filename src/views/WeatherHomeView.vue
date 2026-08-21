<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { ElMessage, ElMessageBox } from 'element-plus'

import WeatherCard from '@/components/exercise/WeatherCard.vue'
import { useWeatherStore } from '@/stores/weatherStore.js'
import { useFavoriteStore } from '@/stores/favoriteStore.js'

const router = useRouter()
const route = useRoute()

const weatherStore = useWeatherStore()
const favoriteStore = useFavoriteStore()

// state/getters는 storeToRefs로 꺼내야 반응형이 유지된다 (교재 205p)
const { weatherList, isLoading, errorMessage, lastUpdated } = storeToRefs(weatherStore)
const { favoriteCount } = storeToRefs(favoriteStore)

const searchQuery = ref('')
const selectedCityInfo = ref(null)
const onlyFavorite = ref(false)

onMounted(async () => {
  // Query String Routing: /?search=수원 으로 진입 시 검색어 복원 (교재 189p)
  if (route.query.search) searchQuery.value = route.query.search
  if (!weatherStore.hasData) await weatherStore.fetchAllWeather()
})

const filteredWeatherList = computed(() => {
  let list = weatherList.value
  if (onlyFavorite.value) {
    list = list.filter((city) => favoriteStore.isFavorite(city.id))
  }
  const keyword = searchQuery.value.trim()
  if (!keyword) return list
  return list.filter((city) => city.name.includes(keyword))
})

const averageTemp = computed(() => {
  const list = filteredWeatherList.value
  if (list.length === 0) return 0
  return Number((list.reduce((acc, c) => acc + c.temp, 0) / list.length).toFixed(1))
})

// 한글 IME 조합 중에도 즉시 반영되도록 v-model 대신 :model-value + @input 사용
const onSearchInput = (value) => {
  searchQuery.value = value
}

const handleSelectCard = (city) => {
  selectedCityInfo.value = city
}

const handleClickDetail = (city) => {
  router.push('/weather/' + city.id)
}

const handleRefresh = async () => {
  await weatherStore.fetchAllWeather()
  if (!errorMessage.value) ElMessage.success('최신 날씨 데이터로 갱신했습니다.')
}

// MessageBox: 구식 confirm()을 대체하는 확인 팝업 (교재 244p, 248p)
const handleClearFavorites = () => {
  ElMessageBox.confirm('즐겨찾기한 도시를 모두 해제하시겠습니까?', '확인', {
    confirmButtonText: '네, 해제합니다',
    cancelButtonText: '취소',
    type: 'warning',
  })
    .then(() => {
      favoriteStore.clearFavorites()
      onlyFavorite.value = false
      ElMessage.success('즐겨찾기를 모두 해제했습니다.')
    })
    .catch(() => {
      ElMessage.info('취소되었습니다.')
    })
}
</script>

<template>
  <div class="home-view">
    <!-- 검색 영역 -->
    <el-card shadow="never" class="section">
      <template #header>
        <span class="section-title">🔍 도시 검색 (한글 즉시 동기화)</span>
      </template>

      <el-row :gutter="12">
        <el-col :xs="24" :sm="14">
          <!-- Input: clearable(X 버튼) 내장 (교재 239p) -->
          <el-input
            :model-value="searchQuery"
            placeholder="검색할 도시 이름 입력"
            clearable
            size="large"
            @input="onSearchInput"
          />
          <el-text size="small" type="info" class="query-text">
            검색 중인 도시: {{ searchQuery }}
          </el-text>
        </el-col>

        <el-col :xs="24" :sm="10">
          <el-space wrap>
            <el-checkbox v-model="onlyFavorite" border>
              즐겨찾기만 ({{ favoriteCount }})
            </el-checkbox>
            <el-button v-if="favoriteCount > 0" @click="handleClearFavorites">전체 해제</el-button>
            <el-button type="primary" :loading="isLoading" @click="handleRefresh">
              새로고침
            </el-button>
          </el-space>
        </el-col>
      </el-row>
    </el-card>

    <!-- 요약 통계 (Layout: 24분할 그리드, 교재 237p) -->
    <el-row :gutter="12" class="section">
      <el-col :xs="12" :sm="6">
        <el-card shadow="never">
          <el-statistic title="조회 도시" :value="filteredWeatherList.length" suffix="곳" />
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="never">
          <el-statistic title="평균 기온" :value="averageTemp" suffix="℃" />
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="never">
          <el-statistic title="즐겨찾기" :value="favoriteCount" suffix="곳" />
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="never">
          <el-text size="small" type="info">마지막 갱신</el-text>
          <p class="updated">{{ lastUpdated || '-' }}</p>
        </el-card>
      </el-col>
    </el-row>

    <!-- 목록 영역 -->
    <el-card shadow="never" class="section">
      <template #header>
        <span class="section-title">📊 지역별 실시간 날씨 현황</span>
      </template>

      <!-- Skeleton: 데이터 도착 전 유령 레이아웃으로 체감 속도 향상 (교재 242p) -->
      <el-skeleton v-if="isLoading" :rows="5" animated />

      <!-- Alert: 경고 문구를 알림 띠로 표시 (교재 244p) -->
      <el-alert
        v-else-if="errorMessage"
        :title="errorMessage"
        type="error"
        show-icon
        :closable="false"
      />

      <template v-else>
        <!-- Empty: 조회 결과 없음 안내 (교재 241p) -->
        <el-empty
          v-if="filteredWeatherList.length === 0"
          description="조건에 맞는 도시가 없습니다."
        />

        <WeatherCard
          v-for="city in filteredWeatherList"
          :key="city.id"
          :city="city"
          :selected="selectedCityInfo !== null && selectedCityInfo.id === city.id"
          @select-card="handleSelectCard"
          @click-detail="handleClickDetail"
        />
      </template>
    </el-card>

    <!-- 상태바 -->
    <el-alert
      v-if="selectedCityInfo"
      :title="`${selectedCityInfo.name}이(가) 선택되었습니다.`"
      type="success"
      center
      show-icon
      :closable="false"
    />
    <el-alert
      v-else
      title="카드를 클릭하거나 검색해 보세요."
      type="info"
      center
      :closable="false"
    />
  </div>
</template>

<style scoped>
.section {
  margin-bottom: 16px;
}
.section-title {
  font-weight: bold;
}
.query-text {
  display: block;
  margin-top: 8px;
}
.updated {
  margin: 4px 0 0;
  font-size: 18px;
  font-weight: bold;
}
</style>
