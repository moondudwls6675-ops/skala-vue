import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// defineStore('스토어 고유 id', setup 함수)
// 변수 식별자는 use + 파일명 + Store 규칙
export const useConfigStore = defineStore('config', () => {
  /* ===== 1. State (ref) ===== */
  const unit = ref('celsius') // 'celsius' | 'fahrenheit'

  // 요구사항 4: 본인 추가 state — '더움' 판정 기준 온도(섭씨)
  const hotStandard = ref(25)

  /* ===== 2. Getters (computed) ===== */
  const unitSymbol = computed(() => (unit.value === 'fahrenheit' ? '℉' : '℃'))

  // 요구사항 4: 본인 추가 getter
  const unitLabel = computed(() => (unit.value === 'fahrenheit' ? '화씨(℉)' : '섭씨(℃)'))
  const isFahrenheit = computed(() => unit.value === 'fahrenheit')

  // 현재 단위 기준으로 환산된 '더움' 기준값 (화면 표시용)
  const displayHotStandard = computed(() =>
    isFahrenheit.value ? Math.round((hotStandard.value * 9) / 5 + 32) : hotStandard.value,
  )

  /* ===== 3. Actions (function) ===== */
  function toggleUnit() {
    unit.value = unit.value === 'celsius' ? 'fahrenheit' : 'celsius'
    console.log(`⚙️ [configStore] 단위가 ${unitLabel.value}로 변경되었습니다.`)
  }

  // 요구사항 4: 본인 추가 action
  function setUnit(nextUnit) {
    if (nextUnit === 'celsius' || nextUnit === 'fahrenheit') {
      unit.value = nextUnit
    }
  }

  function setHotStandard(nextTemp) {
    if (nextTemp >= 0 && nextTemp <= 50) {
      hotStandard.value = nextTemp
    }
  }

  // 섭씨 원본값을 현재 단위에 맞게 변환해서 돌려주는 공용 함수
  function convertTemp(rawTemp) {
    if (unit.value === 'fahrenheit') {
      return Math.round((rawTemp * 9) / 5 + 32)
    }
    return rawTemp
  }

  /* ===== 4. Expose ===== */
  return {
    unit,
    hotStandard,
    unitSymbol,
    unitLabel,
    isFahrenheit,
    displayHotStandard,
    toggleUnit,
    setUnit,
    setHotStandard,
    convertTemp,
  }
})
