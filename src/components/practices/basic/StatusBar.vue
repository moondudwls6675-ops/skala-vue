<script setup>
// 요구사항 7: 본인 Mockup 부분에서 추가로 만든 컴포넌트
// 상태바 문구를 표시하고, Scoped Slot으로 부모에게 데이터를 되돌려준다.
defineProps({
  message: {
    type: String,
    default: '카드를 클릭하거나 검색해 보세요.',
  },
  active: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div class="status-bar" :class="{ 'status-active': active }">
    <!-- Scoped Slot: 자식이 가진 데이터를 부모로 전달 -->
    <slot :text="message" :active="active">
      {{ message }}
    </slot>
  </div>
</template>

<style scoped>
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
