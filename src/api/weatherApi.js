import { owmApi, meteoApi } from './http.js'

/* =========================================================
 * 요구사항 1: 현재 날씨 (Current Weather API)
 * ========================================================= */
export const fetchCurrentWeather = async (cityQuery) => {
  const response = await owmApi.get('/weather', {
    params: { q: cityQuery },
  })
  return response.data
}

/* 좌표 기반 호출 (현재 위치 기능 등에 활용) */
export const fetchCurrentWeatherByCoords = async (lat, lon) => {
  const response = await owmApi.get('/weather', {
    params: { lat, lon },
  })
  return response.data
}

/* =========================================================
 * 요구사항 2: OpenWeatherMap 추가 API
 * ========================================================= */

// 5일 / 3시간 단위 예보
export const fetchForecast = async (cityQuery) => {
  const response = await owmApi.get('/forecast', {
    params: { q: cityQuery },
  })
  return response.data
}

// 대기오염 정보 (좌표 필요)
export const fetchAirPollution = async (lat, lon) => {
  const response = await owmApi.get('/air_pollution', {
    params: { lat, lon },
  })
  return response.data
}

/* =========================================================
 * 요구사항 3: 기타 외부 API (Open-Meteo, Key 불필요)
 * ========================================================= */
export const fetchSunAndUv = async (lat, lon) => {
  const response = await meteoApi.get('/forecast', {
    params: {
      latitude: lat,
      longitude: lon,
      daily: 'uv_index_max,sunrise,sunset',
      timezone: 'Asia/Seoul',
      forecast_days: 1,
    },
  })
  return response.data
}

/* =========================================================
 * API 응답(JSON)을 화면에서 쓰는 형태로 변환
 *  - 기존 컴포넌트(WeatherCard 등)를 고치지 않아도 되도록
 *    Mock 데이터와 같은 구조로 맞춘다
 * ========================================================= */
export const mapToCityItem = (raw, cityMeta) => ({
  id: cityMeta.id,
  name: cityMeta.name, // 한글 도시명은 우리 쪽 값을 사용
  query: cityMeta.query,
  temp: Math.round(raw.main.temp), // 섭씨 원본
  feelsLike: Math.round(raw.main.feels_like),
  tempMin: Math.round(raw.main.temp_min),
  tempMax: Math.round(raw.main.temp_max),
  status: raw.weather[0].description, // '맑음', '실 비' 등 한글 설명
  iconCode: raw.weather[0].icon,
  icon: pickEmoji(raw.weather[0].icon),
  humidity: raw.main.humidity,
  pressure: raw.main.pressure,
  wind: raw.wind.speed,
  clouds: raw.clouds.all,
  lat: raw.coord.lat,
  lon: raw.coord.lon,
  observedAt: new Date(raw.dt * 1000).toLocaleString('ko-KR'),
})

// OpenWeather 아이콘 코드를 이모지로 변환 (01d, 10n 등)
function pickEmoji(iconCode) {
  const map = {
    '01': '☀️',
    '02': '🌤️',
    '03': '☁️',
    '04': '☁️',
    '09': '🌦️',
    10: '🌧️',
    11: '⛈️',
    13: '❄️',
    50: '🌫️',
  }
  return map[iconCode.slice(0, 2)] || '🌡️'
}

// 대기질 지수(1~5)를 한글 등급으로
export const airQualityLabel = (aqi) => {
  const labels = { 1: '좋음', 2: '보통', 3: '나쁨', 4: '매우 나쁨', 5: '최악' }
  return labels[aqi] || '정보 없음'
}
