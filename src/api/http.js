import axios from 'axios'

// 하드코딩을 제거하고 환경 변수에서 API Key를 주입받는다 (교재 265p)
// .env 파일: VITE_OPENWEATHER_API_KEY=...
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
console.log('KEY 확인:', API_KEY)

if (!API_KEY) {
  console.warn(
    '⚠️ VITE_OPENWEATHER_API_KEY 가 비어 있습니다. .env 파일과 서버 재시작을 확인하세요.',
  )
}

export const owmApi = axios.create({
  baseURL: 'https://api.openweathermap.org/data/2.5',
  timeout: 5000,
  params: {
    appid: API_KEY,
    units: 'metric',
    lang: 'kr',
  },
})

/* Request Interceptor */
owmApi.interceptors.request.use(
  (config) => {
    console.log(`📡 [요청] ${config.method.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => Promise.reject(error),
)

/* Response Interceptor */
owmApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    // eqeqeq 규칙에 맞춰 === 로 엄격 비교
    if (status === 401) {
      console.error('❌ API Key가 유효하지 않습니다.')
    } else if (status === 404) {
      console.error('❌ 존재하지 않는 도시입니다.')
    } else if (status === 429) {
      console.error('❌ 호출 한도를 초과했습니다.')
    } else {
      console.error('❌ 통신 오류:', error.message)
    }
    return Promise.reject(error)
  },
)

/* API Key가 필요 없는 외부 API */
export const meteoApi = axios.create({
  baseURL: 'https://api.open-meteo.com/v1',
  timeout: 5000,
})
