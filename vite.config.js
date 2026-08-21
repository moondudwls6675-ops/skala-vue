import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // .vue 파일을 표준 JavaScript 모듈로 트랜스파일
    vue(),
    vueDevTools(),
  ],

  resolve: {
    alias: {
      // src 폴더의 물리 경로를 @ 기호로 매핑
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  // 로컬 개발 서버 속성 제어
  server: {
    port: 3000, // 포트를 3000번으로 고정
    open: true, // npm run dev 시 브라우저 자동 실행
  },

  // 프로덕션 빌드 산출물 제어
  build: {
    // 정적 리소스 출력 디렉토리
    outDir: 'dist',
    chunkSizeWarningLimit: 1500,

    // Element Plus가 커서 index.js가 500kB 경고를 넘기므로,
    // 라이브러리를 별도 청크로 분리해 초기 로딩을 줄인다.
    rollupOptions: {
      output: {
        // Vite 8(rolldown)은 함수 형태의 manualChunks만 지원한다
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('element-plus') || id.includes('@element-plus')) return 'element-plus'
          if (/[\\/]node_modules[\\/](vue|vue-router|pinia|axios)[\\/]/.test(id)) return 'vendor'
          return undefined
        },
      },
    },
  },
})
