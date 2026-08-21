<script setup>
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const goHome = () => {
  // replace를 쓰면 잘못된 주소가 히스토리에 남지 않는다
  router.replace('/')
}
</script>

<template>
  <!-- Result: 결과/에러 화면 전용 컴포넌트 (교재 241p) -->
  <el-card shadow="never" class="notfound-view">
    <el-result icon="warning" title="404" sub-title="요청하신 페이지를 찾을 수 없습니다.">
      <template #extra>
        <p class="path">
          요청 경로: <code>{{ route.path }}</code>
        </p>
        <el-text size="small" type="info" class="desc">
          등록되지 않은 모든 경로는 Catch-all Route를 통해 이 화면으로 연결됩니다.
        </el-text>

        <div class="btn-group">
          <el-button type="primary" @click="goHome">메인 대시보드로</el-button>
          <el-button plain @click="router.push('/about')">서비스 소개 보기</el-button>
        </div>
      </template>
    </el-result>
  </el-card>
</template>

<style scoped>
.notfound-view {
  text-align: center;
}
.path {
  font-family: monospace;
  color: var(--el-color-danger);
  font-size: 13px;
  margin: 0 0 6px;
}
.desc {
  display: block;
  margin-bottom: 16px;
}
.btn-group {
  display: flex;
  gap: 8px;
  justify-content: center;
}
</style>
