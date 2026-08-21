<script setup>
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useConfigStore } from '@/stores/configStore.js'

const configStore = useConfigStore()

// el-switch는 v-model(Boolean)을 요구하므로 computed의 get/set으로 스토어와 연결한다.
// 스토어 state를 컴포넌트가 직접 수정하지 않고 action(setUnit)을 거치는 것이 Pinia 권장 방식.
const isFahrenheit = computed({
  get: () => configStore.unit === 'fahrenheit',
  set: (value) => {
    configStore.setUnit(value ? 'fahrenheit' : 'celsius')
    // Message: 상단 중앙 토스트 알림 (교재 244p)
    ElMessage.success(`단위를 ${configStore.unitLabel}로 변경했습니다.`)
  },
})

// el-input-number로 '더움' 기준 온도를 조절 (교재 246~247p Code Challenge 패턴)
const hotStandard = computed({
  get: () => configStore.hotStandard,
  set: (value) => configStore.setHotStandard(value),
})
</script>

<template>
  <!-- Space: 자식 요소 간 여백을 균일하게 통제 (교재 237p) -->
  <el-space :size="10" wrap>
    <!-- Tooltip: 마우스를 올리면 힌트 출력 (교재 244p) -->
    <el-tooltip content="섭씨 ↔ 화씨를 전환합니다" placement="bottom">
      <el-switch
        v-model="isFahrenheit"
        inline-prompt
        active-text="℉"
        inactive-text="℃"
        style="--el-switch-on-color: #e6a23c; --el-switch-off-color: #409eff"
      />
    </el-tooltip>

    <el-tag :type="isFahrenheit ? 'warning' : 'primary'" effect="light" size="small">
      {{ configStore.unitLabel }}
    </el-tag>

    <!-- Popover: 상세 설정을 풍선 형태로 (교재 244p) -->
    <el-popover placement="bottom-end" title="더움 판정 기준" :width="240" trigger="click">
      <template #reference>
        <el-button size="small" plain>기준 설정</el-button>
      </template>

      <el-space direction="vertical" alignment="flex-start">
        <el-text size="small" type="info">이 온도 이상이면 '더움'으로 표시합니다.</el-text>
        <!-- Input Number: 숫자만 입력받고 +/- 로 조절 (교재 239p) -->
        <el-input-number v-model="hotStandard" :min="0" :max="50" size="small" />
        <el-text size="small">
          현재 기준: {{ configStore.displayHotStandard }}{{ configStore.unitSymbol }}
        </el-text>
      </el-space>
    </el-popover>
  </el-space>
</template>
