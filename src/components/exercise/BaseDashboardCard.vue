<script setup>
// 디자인 틀만 제공하는 공통 컴포넌트 (로직 없음)
// 제목은 Named Slot, 본문은 Default Slot으로 부모가 주입한다.
</script>

<template>
  <section class="base-card">
    <h3 class="card-title">
      <!-- Named Slot: 부모가 <template #title> 로 주입 -->
      <slot name="title">제목 없음</slot>
    </h3>

    <div class="card-body">
      <!-- Default Slot: 부모가 도시 검색 / 날씨 현황을 주입 -->
      <slot>
        <p class="fallback">표시할 내용이 없습니다.</p>
      </slot>
    </div>
  </section>
</template>

<style scoped>
.base-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  background-color: #fafafa;
}
.card-title {
  margin: 0 0 12px;
  font-size: 16px;
}
.card-body {
  font-size: 14px;
}
.fallback {
  color: #999;
  font-size: 13px;
}
</style>
