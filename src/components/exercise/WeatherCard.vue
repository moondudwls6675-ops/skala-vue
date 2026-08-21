<script setup>
import { computed } from 'vue'
import { useConfigStore } from '@/stores/configStore.js'
import { useFavoriteStore } from '@/stores/favoriteStore.js'

const props = defineProps({
  city: { type: Object, required: true, default: () => ({}) },
  selected: { type: Boolean, default: false },
})

const emit = defineEmits(['select-card', 'click-detail'])

const configStore = useConfigStore()
const favoriteStore = useFavoriteStore()

const displayTemp = computed(() => configStore.convertTemp(props.city.temp))
const isHot = computed(() => props.city.temp >= configStore.hotStandard)
const isFav = computed(() => favoriteStore.isFavorite(props.city.id))

const onSelect = () => emit('select-card', props.city)
const onDetail = () => emit('click-detail', props.city)
const onToggleFavorite = () => favoriteStore.toggleFavorite(props.city.id)
</script>

<template>
  <!-- Card: 외곽 섀도우 펜스를 치는 만능 레이아웃 블록 (교재 241p) -->
  <el-card
    class="weather-card"
    :class="{ 'is-selected': selected }"
    shadow="hover"
    @click="onSelect"
  >
    <!-- #header 슬롯: 부모가 카드 상단 영역을 주입 -->
    <template #header>
      <div class="card-header">
        <span class="emoji">{{ city.icon }}</span>
        <span class="city-name">{{ city.name }}</span>
        <!-- Tag: 상태값을 색상 배지로 강조 (교재 242p) -->
        <el-tag effect="plain" round size="small">{{ city.status }}</el-tag>
        <el-tag v-if="isFav" type="warning" effect="dark" round size="small">★ 즐겨찾기</el-tag>
      </div>
    </template>

    <el-row :gutter="16" align="middle">
      <el-col :xs="24" :sm="9">
        <!-- Statistic: 숫자를 강조하는 통계 전용 텍스트 (교재 242p) -->
        <el-statistic :value="displayTemp" :suffix="configStore.unitSymbol" title="현재 기온" />
        <el-tag v-if="isHot" type="danger" effect="dark" size="small" class="mt-6">
          🔥 더움 ({{ configStore.displayHotStandard }}{{ configStore.unitSymbol }} 이상)
        </el-tag>
        <el-tag v-else type="primary" effect="dark" size="small" class="mt-6">
          ❄️ 선선함 ({{ configStore.displayHotStandard }}{{ configStore.unitSymbol }} 미만)
        </el-tag>
      </el-col>

      <el-col :xs="24" :sm="9">
        <el-text size="small" type="info">습도</el-text>
        <!-- Progress: 수치를 게이지 바로 시각화 (교재 242p) -->
        <el-progress :percentage="city.humidity" :stroke-width="10" />
        <el-text size="small" type="info">
          체감 {{ configStore.convertTemp(city.feelsLike) }}{{ configStore.unitSymbol }} · 풍속
          {{ city.wind }}m/s
        </el-text>
      </el-col>

      <el-col :xs="24" :sm="6" class="actions">
        <!-- .stop 이 없으면 카드의 select-card 이벤트까지 함께 발생한다 -->
        <el-button
          :type="isFav ? 'warning' : 'default'"
          size="small"
          circle
          @click.stop="onToggleFavorite"
        >
          {{ isFav ? '★' : '☆' }}
        </el-button>
        <el-button type="primary" size="small" plain @click.stop="onDetail">상세보기</el-button>
      </el-col>
    </el-row>
  </el-card>
</template>

<style scoped>
.weather-card {
  margin-bottom: 12px;
  cursor: pointer;
  transition: border-color 0.2s;
}
.weather-card.is-selected {
  border-color: var(--el-color-primary);
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.emoji {
  font-size: 20px;
}
.city-name {
  font-size: 17px;
  font-weight: bold;
}
.actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
  align-items: center;
}
.mt-6 {
  margin-top: 6px;
}
</style>
