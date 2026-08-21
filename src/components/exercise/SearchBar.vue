<script setup>
// 1. 부모로부터 검색어를 전달받는다 (props)
const props = defineProps({
  query: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '검색할 도시 이름 입력',
  },
})

// 2. 부모로 검색어를 올려보낼 커스텀 이벤트 등록 (emits, kebab-case)
const emit = defineEmits(['update-query'])

// props는 읽기 전용이므로 자식이 직접 수정하지 않고 부모에게 변경을 요청한다.
// v-model 대신 :value + @input 을 쓰는 이유는 한글 IME 조합 중에도 즉시 동기화하기 위함.
const onInput = (e) => {
  emit('update-query', e.target.value)
}

const onClear = () => {
  emit('update-query', '')
}

// props를 script에서 읽을 때는 props. 을 붙여야 한다.
const hasQuery = () => props.query.trim().length > 0
</script>

<template>
  <div class="search-bar">
    <input
      type="text"
      class="search-input"
      :placeholder="placeholder"
      :value="query"
      @input="onInput"
    />
    <p class="query-text">검색 중인 도시: {{ query }}</p>
    <button v-if="hasQuery()" class="btn-clear" @click="onClear">검색어 지우기</button>
  </div>
</template>

<style scoped>
.search-bar {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.search-input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid #b8c6db;
  border-radius: 4px;
  font-size: 14px;
}
.query-text {
  margin: 0;
  font-size: 13px;
  color: #555;
}
.btn-clear {
  align-self: flex-start;
  padding: 4px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #fff;
  font-size: 12px;
  cursor: pointer;
}
</style>
