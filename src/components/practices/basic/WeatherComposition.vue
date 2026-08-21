<script setup>
import { ref, reactive, computed, watch, watchEffect } from 'vue'

/* =========================================================
 * 1. 반응형 상태 관리 (ref / reactive)
 * ========================================================= */

// 1-1. 지역별 날씨 데이터 배열 (1일차와 동일 + 본인 데이터)
const weatherList = ref([
  { id: 'city_01', name: '서울', temp: 28, status: '맑음', icon: '☀️', humidity: 45 },
  { id: 'city_02', name: '수원', temp: 24, status: '비', icon: '🌧️', humidity: 82 },
  { id: 'city_03', name: '부산', temp: 26, status: '구름', icon: '☁️', humidity: 70 },
  { id: 'city_04', name: '강릉', temp: 22, status: '흐림', icon: '🌫️', humidity: 65 },
  { id: 'city_05', name: '제주', temp: 30, status: '맑음', icon: '🌤️', humidity: 58 },
])

// 1-2. 검색어
const searchQuery = ref('')

// 1-3. 선택된 도시 정보 (카드 클릭 시 도시 객체가 담긴다)
const selectedCityInfo = ref(null)

// 5-1. 본인 추가 상태: 정렬 옵션 + 조회 이력 (reactive 객체)
const sortDesc = ref(false) // true면 기온 높은 순 정렬
const logState = reactive({
  searchCount: 0, // 검색어가 바뀐 횟수
  lastKeyword: '', // 마지막으로 입력한 검색어
})

/* =========================================================
 * 2. computed - 검색어로 필터링된 배열
 * ========================================================= */
const filteredWeatherList = computed(() => {
  const keyword = searchQuery.value.trim()
  // 검색어가 비어 있으면 원본 데이터를 그대로 반환
  if (!keyword) return weatherList.value
  return weatherList.value.filter((city) => city.name.includes(keyword))
})

// 5-2. 본인 추가 computed ①: 필터 결과를 기온순으로 정렬 (computed 체이닝)
const displayWeatherList = computed(() => {
  if (!sortDesc.value) return filteredWeatherList.value
  // 원본 배열이 훼손되지 않도록 복사 후 정렬
  return [...filteredWeatherList.value].sort((a, b) => b.temp - a.temp)
})

// 5-3. 본인 추가 computed ②: 현재 목록의 평균 기온
const averageTemp = computed(() => {
  const list = filteredWeatherList.value
  if (list.length === 0) return 0
  const sum = list.reduce((acc, city) => acc + city.temp, 0)
  return (sum / list.length).toFixed(1)
})

// 5-4. 본인 추가 computed ③: 25도 이상 도시 개수
const hotCityCount = computed(() => filteredWeatherList.value.filter((c) => c.temp >= 25).length)

// 상태바 문구 (선택된 도시가 바뀌면 자동 재계산)
const statusMessage = computed(() => {
  if (!selectedCityInfo.value) return '카드를 클릭하거나 검색해 보세요.'
  return `${selectedCityInfo.value.name}이(가) 선택되었습니다.`
})

/* =========================================================
 * 3. 반응형 변수 변화 감시 (watch / watchEffect)
 * ========================================================= */

// 3-1. watch: selectedCityInfo 감시 → 상태바 문구가 바뀔 때마다 콘솔 로그
watch(selectedCityInfo, (newCity, oldCity) => {
  const before = oldCity ? oldCity.name : '없음'
  console.log(`👁️ [watch 감지] 선택 도시 [${before}] ➡️ [${newCity.name}]`)
  console.log(`👁️ [watch 감지] 상태 바 문구가 업데이트되었습니다 -> "${statusMessage.value}"`)
})

// 3-2. watchEffect: searchQuery 자동 추적 → 타이핑할 때마다 콘솔 로그
//      (감시 대상을 명시하지 않아도 내부에서 읽은 반응형 데이터를 자동 추적하고,
//       컴포넌트가 처음 마운트될 때 1회 즉시 실행된다.)
watchEffect(() => {
  console.log(
    `🤖 [watchEffect 자동 호출] 현재 검색어 '${searchQuery.value}'에 매칭되는 API 데이터를 필터링합니다...`,
  )
})

// 5-5. 본인 추가 watcher ①: Multi-Source Watch (검색어 + 정렬 옵션 동시 감시)
watch([searchQuery, sortDesc], ([newQuery, newSort], [oldQuery, oldSort]) => {
  console.log(`🔀 [Multi Watch] 검색어 ${oldQuery} ➡️ ${newQuery} / 정렬 ${oldSort} ➡️ ${newSort}`)
  if (newQuery !== oldQuery) {
    logState.searchCount++
    logState.lastKeyword = newQuery
  }
})

// 5-6. 본인 추가 watcher ②: Deep Watch (배열 내부 값 변경까지 감시)
watch(
  weatherList,
  (newList) => {
    console.log(`📦 [Deep Watch] 날씨 데이터가 변경되었습니다. 현재 ${newList.length}개 도시`)
  },
  { deep: true },
)

// 5-7. 본인 추가 watcher ③: 특정 속성만 타겟 감시 (이전 값 추적 가능)
watch(
  () => logState.searchCount,
  (newCount, oldCount) => {
    console.log(`🎯 [타겟 Watch] 검색 횟수 ${oldCount}회 ➡️ ${newCount}회`)
  },
)

/* =========================================================
 * 이벤트 핸들러
 * ========================================================= */

// 한글 IME 조합 중에도 실시간 반영되도록 :value + @input 유지
const onSearchInput = (e) => {
  searchQuery.value = e.target.value
}

const selectCity = (city) => {
  selectedCityInfo.value = city
}

// 버블링 차단(@click.stop)과 함께 사용
const showDetail = (cityName, status) => {
  window.alert(`${cityName}의 현재 날씨는 [${status}] 상태입니다.`)
}

// Deep Watch 동작 확인용: 기온 1도 상승
const heatUp = (city) => {
  city.temp++
}

const resetAll = () => {
  searchQuery.value = ''
  selectedCityInfo.value = null
  sortDesc.value = false
}
</script>

<template>
  <div class="practice-section">
    <h2>🌤️ 과제 2: 날씨 (컴포지션)</h2>

    <!-- 검색 영역 -->
    <section class="box">
      <h3>🔍 도시 검색</h3>
      <input
        type="text"
        class="search-input"
        placeholder="검색할 도시 이름 입력"
        :value="searchQuery"
        @input="onSearchInput"
      />
      <p>검색 중인 도시: {{ searchQuery }}</p>

      <div class="tool-bar">
        <label>
          <input type="checkbox" v-model="sortDesc" />
          기온 높은 순 정렬
        </label>
        <button class="btn-reset" @click="resetAll">초기화</button>
      </div>
    </section>

    <!-- 5. computed 결과 요약 패널 -->
    <section class="box summary">
      <span>총 {{ filteredWeatherList.length }}개 도시</span>
      <span>평균 기온 {{ averageTemp }}°C</span>
      <span>더운 도시 {{ hotCityCount }}곳</span>
      <span>검색 {{ logState.searchCount }}회</span>
    </section>

    <!-- 4. 검색 결과 표시 -->
    <section class="box">
      <h3>📊 지역별 날씨 현황</h3>

      <!-- 4-1. 검색어가 비었을 때 안내 (원본 데이터 출력) -->
      <p v-if="!searchQuery.trim()" class="notice">전체 도시를 표시하고 있습니다.</p>
      <!-- 4-3. 일치하는 데이터가 없을 때 -->
      <p v-else-if="filteredWeatherList.length === 0" class="empty">
        '{{ searchQuery }}' 와(과) 검색 결과가 일치하는 도시가 없습니다.
      </p>
      <!-- 4-2. 일치하는 데이터가 있을 때 -->
      <p v-else class="notice">'{{ searchQuery }}' 검색 결과 {{ filteredWeatherList.length }}건</p>

      <div
        v-for="city in displayWeatherList"
        :key="city.id"
        class="weather-card"
        :class="{ 'card-selected': selectedCityInfo && selectedCityInfo.id === city.id }"
        @click="selectCity(city)"
      >
        <div class="card-info">
          <p class="city-name">{{ city.icon }} {{ city.name }} ({{ city.status }})</p>
          <p>현재 기온: {{ city.temp }}°C · 습도: {{ city.humidity }}%</p>
          <span v-if="city.temp >= 25" class="badge badge-hot">🔥 더움 (25도 이상)</span>
          <span v-else class="badge badge-cool">❄️ 선선함 (25도 미만)</span>
        </div>

        <div class="card-actions">
          <button class="btn-detail" @click.stop="showDetail(city.name, city.status)">
            상세보기
          </button>
          <button class="btn-detail" @click.stop="heatUp(city)">기온 +1</button>
        </div>
      </div>
    </section>

    <!-- 상태바: computed(statusMessage) 결과 -->
    <p class="status-bar" :class="{ 'status-active': selectedCityInfo }">{{ statusMessage }}</p>
    <small class="hint">※ F12 콘솔에서 watch / watchEffect 로그를 확인하세요.</small>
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
.box {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  background-color: #fafafa;
}
.box h3 {
  margin: 0 0 12px;
  font-size: 16px;
}
.search-input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid #b8c6db;
  border-radius: 4px;
  font-size: 14px;
}
.tool-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 8px;
  font-size: 13px;
}
.btn-reset {
  padding: 6px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #fff;
  cursor: pointer;
}
.summary {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13px;
  font-weight: bold;
  color: #1c6ea4;
  background-color: #f2f8ff;
}
.notice {
  font-size: 13px;
  color: #666;
  margin: 0 0 10px;
}
.weather-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background-color: #fff;
  padding: 12px 14px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.weather-card:hover {
  border-color: #42b883;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}
.card-selected {
  border-color: #1c6ea4;
  background-color: #f2f8ff;
}
.card-info {
  flex: 1;
  min-width: 0;
}
.card-info p {
  margin: 2px 0;
  font-size: 13px;
}
.city-name {
  font-weight: bold;
  font-size: 15px;
}
.card-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}
.badge {
  display: inline-block;
  margin-top: 6px;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #fff;
  white-space: nowrap;
}
.badge-hot {
  background-color: #e74c3c;
}
.badge-cool {
  background-color: #4a90d9;
}
.btn-detail {
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #f5f5f5;
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
}
.btn-detail:hover {
  background-color: #e9e9e9;
}
.empty {
  text-align: center;
  color: #999;
  font-size: 13px;
  padding: 10px 0;
}
.status-bar {
  text-align: center;
  padding: 12px;
  border-radius: 6px;
  background-color: #f0f9f4;
  color: #2f855a;
  font-weight: bold;
  font-size: 14px;
}
.status-active {
  background-color: #e8f4ff;
  color: #1c6ea4;
}
.hint {
  display: block;
  margin-top: 8px;
  text-align: center;
  color: #999;
}
</style>
