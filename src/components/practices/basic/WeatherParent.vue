<script setup>
import { ref, computed, watch, watchEffect } from 'vue'

// 자식 컴포넌트 지역(Local) 등록
import BaseDashboardCard from '../../exercise/BaseDashboardCard.vue'
import SearchBar from '../../exercise/SearchBar.vue'
import WeatherCard from '../../exercise/WeatherCard.vue'
import StatusBar from './StatusBar.vue'

/* =========================================================
 * 1. 모든 반응형 데이터는 부모가 보유한다 (2일차와 동일)
 * ========================================================= */
const weatherList = ref([
  { id: 'city_01', name: '서울', temp: 28, status: '맑음', icon: '☀️', humidity: 45 },
  { id: 'city_02', name: '수원', temp: 24, status: '비', icon: '🌧️', humidity: 82 },
  { id: 'city_03', name: '부산', temp: 26, status: '구름', icon: '☁️', humidity: 70 },
  { id: 'city_04', name: '강릉', temp: 22, status: '흐림', icon: '🌫️', humidity: 65 },
  { id: 'city_05', name: '제주', temp: 30, status: '맑음', icon: '🌤️', humidity: 58 },
])

const searchQuery = ref('')
const selectedCityInfo = ref(null)

/* 2. computed */
const filteredWeatherList = computed(() => {
  const keyword = searchQuery.value.trim()
  if (!keyword) return weatherList.value
  return weatherList.value.filter((city) => city.name.includes(keyword))
})

const statusMessage = computed(() => {
  if (!selectedCityInfo.value) return '카드를 클릭하거나 검색해 보세요.'
  return `${selectedCityInfo.value.name}이(가) 선택되었습니다.`
})

const averageTemp = computed(() => {
  const list = filteredWeatherList.value
  if (list.length === 0) return 0
  return (list.reduce((acc, c) => acc + c.temp, 0) / list.length).toFixed(1)
})

/* 3. watch / watchEffect */
watch(selectedCityInfo, (newCity, oldCity) => {
  // 초기화(null)로 들어올 수 있으므로 반드시 가드를 둔다
  if (!newCity) {
    console.log('👁️ [watch 감지] 선택이 해제되어 상태바가 초기화되었습니다.')
    return
  }
  const before = oldCity ? oldCity.name : '없음'
  console.log(`👁️ [watch 감지] 선택 도시 [${before}] ➡️ [${newCity.name}]`)
  console.log(`👁️ [watch 감지] 상태 바 문구 -> "${statusMessage.value}"`)
})

watchEffect(() => {
  console.log(`🤖 [watchEffect] 현재 검색어 '${searchQuery.value}'로 데이터를 필터링합니다...`)
})

/* =========================================================
 * 자식 컴포넌트가 올려보낸 이벤트를 처리하는 핸들러
 * ========================================================= */

// SearchBar → update-query
const handleUpdateQuery = (newQuery) => {
  searchQuery.value = newQuery
}

// WeatherCard → select-card
const handleSelectCard = (city) => {
  selectedCityInfo.value = city
}

// WeatherCard → click-detail
const handleClickDetail = (city) => {
  window.alert(`${city.name}의 현재 날씨는 [${city.status}] 상태입니다.`)
}

const resetAll = () => {
  searchQuery.value = ''
  selectedCityInfo.value = null
}
</script>

<template>
  <div class="practice-section">
    <h2>🌤️ 과제 3: 날씨 (컴포넌트)</h2>

    <!-- 검색박스: BaseDashboardCard의 슬롯에 SearchBar를 주입 -->
    <BaseDashboardCard>
      <template #title>🔍 도시 검색 (한글 즉시 동기화)</template>

      <!-- 슬롯 내부지만 스코프는 부모이므로 직접 바인딩/통신이 가능하다 -->
      <SearchBar :query="searchQuery" @update-query="handleUpdateQuery" />
    </BaseDashboardCard>

    <!-- 리스트박스: 같은 BaseDashboardCard를 재사용 -->
    <BaseDashboardCard>
      <template #title>📊 지역별 날씨 현황</template>

      <p class="summary">총 {{ filteredWeatherList.length }}개 도시 · 평균 {{ averageTemp }}°C</p>

      <p v-if="filteredWeatherList.length === 0" class="empty">
        '{{ searchQuery }}' 와(과) 검색 결과가 일치하는 도시가 없습니다.
      </p>

      <WeatherCard
        v-for="city in filteredWeatherList"
        :key="city.id"
        :city="city"
        :selected="selectedCityInfo !== null && selectedCityInfo.id === city.id"
        @select-card="handleSelectCard"
        @click-detail="handleClickDetail"
      />
    </BaseDashboardCard>

    <!-- 추가 컴포넌트: Scoped Slot으로 자식의 데이터를 받아 부모가 마크업을 구성 -->
    <StatusBar :message="statusMessage" :active="selectedCityInfo !== null" v-slot="slotBag">
      <span>{{ slotBag.text }}</span>
      <button v-if="slotBag.active" class="btn-reset" @click="resetAll">선택 해제</button>
    </StatusBar>
  </div>
</template>

<style scoped>
.practice-section {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Malgun Gothic', sans-serif;
  color: #333;
}
.summary {
  margin: 0 0 10px;
  font-size: 13px;
  color: #1c6ea4;
  font-weight: bold;
}
.empty {
  text-align: center;
  color: #999;
  font-size: 13px;
  padding: 10px 0;
}
.btn-reset {
  margin-left: 10px;
  padding: 4px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #fff;
  font-size: 12px;
  cursor: pointer;
}
</style>
