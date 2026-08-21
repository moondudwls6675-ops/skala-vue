import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { cityList, findCityMeta } from '@/data/cityList.js'
import { fetchCurrentWeather, mapToCityItem } from '@/api/weatherApi.js'

/**
 * 실제 API 통신을 담당하는 스토어
 * - 여러 화면이 같은 데이터를 공유하고, 중복 호출을 막는다
 */
export const useWeatherStore = defineStore('weather', () => {
  /* ===== State ===== */
  const weatherList = ref([])
  const isLoading = ref(false)
  const errorMessage = ref('')
  const lastUpdated = ref('')

  /* ===== Getters ===== */
  const hasData = computed(() => weatherList.value.length > 0)
  const cityCount = computed(() => weatherList.value.length)

  /* ===== Actions ===== */

  // 도시 하나 조회
  async function fetchOneCity(cityId) {
    const meta = findCityMeta(cityId)
    if (!meta) return null

    const raw = await fetchCurrentWeather(meta.query)
    return mapToCityItem(raw, meta)
  }

  // 전체 도시를 한 번에 조회 (병렬 요청)
  async function fetchAllWeather() {
    isLoading.value = true
    errorMessage.value = ''

    try {
      // 5개 요청을 동시에 보내고 모두 도착할 때까지 기다린다
      // (순차 await 였다면 5배 느려진다)
      const responses = await Promise.all(cityList.map((meta) => fetchCurrentWeather(meta.query)))

      weatherList.value = responses.map((raw, index) => mapToCityItem(raw, cityList[index]))
      lastUpdated.value = new Date().toLocaleTimeString('ko-KR')
    } catch (error) {
      const status = error.response?.status
      if (status === 401) {
        errorMessage.value = 'API Key가 유효하지 않습니다. .env 설정과 키 활성화를 확인하세요.'
      } else if (status === 429) {
        errorMessage.value = '호출 한도를 초과했습니다. 잠시 후 다시 시도하세요.'
      } else {
        errorMessage.value = '날씨 데이터를 가져오지 못했습니다: ' + error.message
      }
      console.error('fetchAllWeather 실패:', error)
    } finally {
      // 성공하든 실패하든 로딩 상태는 반드시 해제한다
      isLoading.value = false
    }
  }

  function findById(cityId) {
    return weatherList.value.find((city) => city.id === cityId) || null
  }

  return {
    weatherList,
    isLoading,
    errorMessage,
    lastUpdated,
    hasData,
    cityCount,
    fetchAllWeather,
    fetchOneCity,
    findById,
  }
})
