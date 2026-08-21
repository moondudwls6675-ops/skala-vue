import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 요구사항 4: 본인만의 추가 Store (도시 즐겨찾기 관리)
export const useFavoriteStore = defineStore('favorite', () => {
  /* ===== State ===== */
  // 새로고침해도 유지되도록 localStorage에서 초기값을 복원
  const favoriteIds = ref(JSON.parse(localStorage.getItem('favoriteCities') || '[]'))

  /* ===== Getters ===== */
  const favoriteCount = computed(() => favoriteIds.value.length)
  const hasFavorite = computed(() => favoriteCount.value > 0)

  /* ===== Actions ===== */
  // getter는 인자를 받을 수 없으므로, 판별 함수는 action으로 둔다
  function isFavorite(cityId) {
    return favoriteIds.value.includes(cityId)
  }

  function toggleFavorite(cityId) {
    if (isFavorite(cityId)) {
      favoriteIds.value = favoriteIds.value.filter((id) => id !== cityId)
    } else {
      favoriteIds.value.push(cityId)
    }
    saveToStorage()
  }

  function clearFavorites() {
    favoriteIds.value = []
    saveToStorage()
  }

  function saveToStorage() {
    localStorage.setItem('favoriteCities', JSON.stringify(favoriteIds.value))
  }

  return {
    favoriteIds,
    favoriteCount,
    hasFavorite,
    isFavorite,
    toggleFavorite,
    clearFavorites,
  }
})
