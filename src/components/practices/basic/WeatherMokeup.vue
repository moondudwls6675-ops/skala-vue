<script setup>
import { ref } from 'vue'
/* =========================================================
 * 1. 배열 렌더링용 데이터 (v-for)
 *    - 요구사항 5: 본인만의 데이터 추가 (icon, humidity, wind)
 *      → 카드/상세보기 alert에 함께 활용
 * ========================================================= */
const weatherList = ref([
  { id: 'city_01', name: '서울', temp: 28, status: '맑음', icon: '☀️', humidity: 45, wind: 2.1 },
  { id: 'city_02', name: '수원', temp: 24, status: '비', icon: '🌧️', humidity: 82, wind: 3.4 },
  { id: 'city_03', name: '부산', temp: 26, status: '구름', icon: '☁️', humidity: 70, wind: 4.8 },
  { id: 'city_04', name: '강릉', temp: 22, status: '흐림', icon: '🌫️', humidity: 65, wind: 1.9 },
  { id: 'city_05', name: '제주', temp: 30, status: '맑음', icon: '🌤️', humidity: 58, wind: 5.2 },
])

/* 3. 양방향 바인딩용 검색어 (v-model 대신 :value + @input 사용) */
const searchCity = ref('')

/* 4. 상태바 메시지 */
const statusMessage = ref('')

/* -------------------------------------------------------
 * 3. 한글 처리: v-model은 IME(한글) 조합 중에는 값을 반영하지 않는다.
 *    :value + @input 조합은 조합 중인 글자까지 실시간으로 반영된다.
 * ------------------------------------------------------- */
const onSearchInput = (e) => {
  searchCity.value = e.target.value
}

/* 4. 카드 클릭 → 상태바 표기 */
const selectCity = (city) => {
  statusMessage.value = `${city.name}이(가) 선택되었습니다.`
}

/* 4. [상세보기] 클릭 → 버블링 없이(@click.stop) alert */
const showDetail = (cityName, status) => {
  window.alert(`${cityName}의 현재 날씨는 [${status}] 상태입니다.`)
}

/* 상세보기 확장판: 본인 데이터(습도/풍속)까지 함께 표기 */
const showDetailPlus = (city) => {
  window.alert(
    `${city.name}의 현재 날씨는 [${city.status}] 상태입니다.\n` +
      `기온: ${city.temp}℃ / 습도: ${city.humidity}% / 풍속: ${city.wind}m/s`,
  )
}

/* -------------------------------------------------------
 * 5. 추가 Mockup: 검색어로 카드 필터링
 *    (computed는 다음 단원 내용이므로 일반 함수로 구현)
 * ------------------------------------------------------- */
const getFilteredList = () => {
  const keyword = searchCity.value.trim()
  if (!keyword) return weatherList.value
  return weatherList.value.filter((city) => city.name.includes(keyword))
}

/* 5. 추가 Mockup: 검색/상태 초기화 (.once 대신 일반 클릭) */
const resetAll = () => {
  searchCity.value = ''
  statusMessage.value = ''
}
</script>

<template>
  <div class="practice-section">
    <h2>🌤️ 과제 1: 날씨 (Mockup)</h2>

    <section class="box">
      <h3>🔍 도시 검색</h3>
      <input
        type="text"
        class="search-input"
        placeholder="검색할 도시 이름 입력"
        :value="searchCity"
        @input="onSearchInput"
        @keyup.enter="statusMessage = `'${searchCity}' (으)로 검색했습니다.`"
      />
      <p>검색 중인 도시: {{ searchCity }}</p>
      <button class="btn-reset" @click="resetAll">검색 초기화</button>
    </section>

    <!-- 1. 배열 렌더링 (v-for) + :key 바인딩 -->
    <section class="box">
      <h3>📊 지역별 날씨 현황</h3>

      <div
        v-for="city in getFilteredList()"
        :key="city.id"
        class="weather-card"
        :class="{ 'card-hot': city.temp >= 25 }"
        @click="selectCity(city)"
      >
        <div class="card-info">
          <p class="city-name">{{ city.icon }} {{ city.name }} ({{ city.status }})</p>
          <p>
            현재 기온: {{ city.temp }}°C · 습도: {{ city.humidity }}% · 풍속: {{ city.wind }}m/s
          </p>

          <!-- 2. 조건부 렌더링 (v-if / v-else) -->
          <span v-if="city.temp >= 25" class="badge badge-hot">🔥 더움 (25도 이상)</span>
          <span v-else class="badge badge-cool">❄️ 선선함 (25도 미만)</span>
        </div>

        <!-- 4. 버블링 차단: .stop 이 없으면 카드의 @click 까지 함께 실행된다 -->
        <button class="btn-detail" @click.stop="showDetail(city.name, city.status)">
          상세보기
        </button>
        <button class="btn-detail" @click.stop="showDetailPlus(city)">상세보기 +</button>
      </div>

      <!-- 5. 검색 결과가 없을 때 -->
      <p v-if="getFilteredList().length === 0" class="empty">
        '{{ searchCity }}' 와(과) 일치하는 도시가 없습니다.
      </p>
    </section>

    <!-- 4. 상태바 -->
    <p v-if="statusMessage" class="status-bar status-active">{{ statusMessage }}</p>
    <p v-else class="status-bar">카드를 클릭하거나 검색해 보세요.</p>
  </div>
</template>

<style scoped>
.practice-section {
  max-width: 720px;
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
.btn-reset {
  margin-top: 8px;
  padding: 6px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #fff;
  cursor: pointer;
}
.weather-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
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
.card-hot {
  background-color: #fff8f6;
}
.card-info p {
  margin: 2px 0;
  font-size: 13px;
}
.city-name {
  font-weight: bold;
  font-size: 15px;
}
.badge {
  display: inline-block;
  margin-top: 6px;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #fff;
}
.badge-hot {
  background-color: #e74c3c;
}
.badge-cool {
  background-color: #4a90d9;
}
.btn-detail {
  flex-shrink: 0;
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #f5f5f5;
  font-size: 12px;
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
</style>
