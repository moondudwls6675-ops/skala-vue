import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import pluginOxlint from 'eslint-plugin-oxlint'
import skipFormatting from 'eslint-config-prettier/flat'

export default defineConfig([
  {
    // ① 설정이 적용되는 소스코드 파일 지정
    name: 'app/files-to-lint',
    files: ['**/*.{js,mjs,jsx,vue}'],
  },

  // ② 검사 제외 대상 폴더
  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**']),

  {
    // ③ 브라우저 전역 객체(window, document, localStorage 등)를 정식 변수로 인정
    name: 'app/browser-globals',
    languageOptions: {
      globals: globals.browser,
    },
  },

  // ④ 표준 추천 규칙 (essential은 필수 문법 에러만 검출)
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],

  // ⑤ Oxlint 설정과 동기화
  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),

  // ===== 커스텀 규칙: 배열 하단일수록 앞선 규칙을 덮어쓰므로 skipFormatting 직전에 둔다 =====
  {
    name: 'app/custom-rules',
    rules: {
      // 엄격한 비교 연산자(===) 강제 — == 사용 시 error
      eqeqeq: ['error', 'always'],
      // 개발 편의를 위해 console.log 허용
      'no-console': 'off',
      // 선언 후 사용하지 않은 변수는 경고 처리
      'no-unused-vars': 'warn',
      // 단일 단어 컴포넌트명 허용 (Weather.vue 등)
      'vue/multi-word-component-names': 'off',
    },
  },

  // ⑥ 줄바꿈·따옴표·들여쓰기 등 시각적 스타일 규칙은 Prettier에 위임
  skipFormatting,
])