# Weather Dashboard (skala-vue)

Vue 3로 만든 날씨 대시보드입니다. 처음에는 Mock 데이터로 화면만 만들었다가,
단원이 진행되면서 Composition API, 컴포넌트 분리, 라우터, Pinia, Axios를 차례로 붙였고
마지막에 Element Plus로 화면을 정리했습니다.
지금은 OpenWeatherMap과 Open-Meteo에서 실제 관측값을 받아옵니다.

Vue 3 (script setup) · Vite · Vue Router · Pinia · Axios · Element Plus

- 저장소: https://github.com/moondudwls6675-ops/skala-vue
- 배포 주소: https://skala-vue-cnsl.vercel.app/

## 조회할 도시

날씨 값은 API에서 받아오기 때문에, 프로젝트에는 어떤 도시를 조회할지만 적어 두면 됩니다.
`query`가 OpenWeatherMap에 넘기는 영문 도시명입니다.

```js
// src/data/cityList.js
export const cityList = [
  { id: "city_01", name: "서울", query: "Seoul,KR" },
  { id: "city_02", name: "수원", query: "Suwon,KR" },
  { id: "city_03", name: "부산", query: "Busan,KR" },
  { id: "city_04", name: "강릉", query: "Gangneung,KR" },
  { id: "city_05", name: "제주", query: "Jeju,KR" },
];
```


| 도시 | 기온 | 체감 | 상태   | 습도 | 풍속     |
| ---- | ---- | ---- | ------ | ---- | -------- |
| 서울 | 28℃  | 32℃  | 온흐림 | 83%  | 3.09 m/s |
| 수원 | 28℃  | 32℃  | 온흐림 | 81%  | 1.54 m/s |
| 부산 | 33℃  | 38℃  | 실 비  | 55%  | 4.12 m/s |
| 강릉 | 25℃  | 26℃  | 온흐림 | 92%  | 3.03 m/s |
| 제주 | 33℃  | 37℃  | 튼구름 | 52%  | 7.72 m/s |

평균 29℃, 제일 더운 곳은 부산 33℃, 제일 선선한 곳은 강릉 25℃입니다.
이 값들은 통계 페이지에서 자동으로 계산됩니다.

## 단원별 개인 추가·변경 내용

단원마다 기본 예제에서 직접 늘리거나 바꾼 부분을 정리했습니다.

| 단원 | 주제            | 해당 파일                                                              |
| ---- | --------------- | ---------------------------------------------------------------------- |
| 1    | Vue 기본 문법   | `components/practices/basic/WeatherMokeup.vue`                         |
| 2    | Composition API | `components/practices/basic/WeatherComposition.vue`                    |
| 3    | 컴포넌트 통신   | `components/practices/basic/WeatherParent.vue`, `components/exercise/` |
| 4    | Vue Router      | `router/index.js`, `views/`                                            |
| 5    | Pinia           | `stores/`                                                              |
| 6    | Axios API 연동  | `api/`, `data/cityList.js`                                             |
| 7    | Element Plus    | 전 화면                                                                |

### 1단원. Vue 기본 문법

기본 예제 데이터에는 `name`, `temp`, `status`밖에 없어서 화면이 너무 단조로웠습니다.
그래서 `icon`, `humidity`, `wind`를 추가했습니다.

```js
{ id: 'city_01', name: '서울', temp: 28, status: '맑음', icon: '☀️', humidity: 45, wind: 2.1 }
```

추가한 값을 쓰려고 `showDetailPlus()`를 따로 만들었습니다. 기본 상세보기는 날씨 상태만 알려주는데,
이건 기온·습도·풍속까지 같이 보여줍니다.
그 밖에 검색어로 카드를 걸러내는 `getFilteredList()`와 검색어·상태를 되돌리는 `resetAll()`도 넣었습니다.
computed는 다음 단원 내용이라 여기서는 일반 함수로 만들었습니다.

바꾼 부분이 두 가지 있습니다.
검색 입력에 `v-model`을 썼더니 한글이 한 글자씩 늦게 반영됐습니다.
IME 조합이 끝나야 값이 들어가기 때문인데, `:value` + `@input`으로 바꾸니 조합 중인 글자까지 바로 반영됐습니다.
그리고 상세보기 버튼을 누르면 카드 클릭까지 같이 실행돼서 `@click.stop`을 붙였습니다.

### 2단원. Composition API

정렬 여부를 담는 `sortDesc`를 `ref`로, 검색 횟수와 마지막 검색어를 담는 `logState`를 `reactive`로 추가했습니다.

computed는 세 개를 더 만들었습니다.

- `displayWeatherList` : 필터된 목록을 기온순으로 정렬합니다. `filteredWeatherList`를 다시 가공하는
  computed 체이닝이고, `sort()`가 원본을 바꿔 버리기 때문에 복사한 뒤에 정렬했습니다.
- `averageTemp` : 현재 목록의 평균 기온
- `hotCityCount` : 25도 이상인 도시 개수

watch도 세 가지 방식으로 추가했습니다.

- `[searchQuery, sortDesc]`를 배열로 묶어 한 번에 감시하는 Multi-Source Watch.
  둘 다 감시하되 검색어가 바뀐 경우에만 `logState.searchCount`를 올립니다.
- `{ deep: true }`를 준 Deep Watch. 배열 안쪽 값이 바뀌는 것까지 잡아냅니다.
- `() => logState.searchCount`처럼 getter로 특정 속성만 보는 Watch.
  이렇게 하면 이전 값과 새 값을 같이 받을 수 있습니다.

### 3단원. 컴포넌트 통신

 `StatusBar.vue`를 따로 만들었습니다.
`message`와 `active`를 props로 받고, Scoped Slot으로 자기가 가진 값을 부모에게 넘겨줍니다.

```vue
<slot :text="message" :active="active">
  {{ message }}
</slot>
```

나머지 통신은 이렇게 정리했습니다.
`WeatherCard`는 `city`와 `selected`를 props로 받고, `SearchBar`는 `query`와 `placeholder`를 받습니다.
props는 읽기 전용이라 자식이 직접 못 고치기 때문에, `select-card` / `click-detail` / `update-query`
이벤트로 부모에게 바꿔 달라고 요청하는 구조입니다. 이벤트 이름은 kebab-case로 통일했습니다.
`BaseDashboardCard`에서는 제목을 Named Slot, 본문을 Default Slot으로 받습니다.

### 4단원. Vue Router

`/stats` 화면(`WeatherStatsView.vue`)을 추가했습니다.
평균·최고·최저 기온과 기준 온도 이상인 도시가 몇 곳인지를 위에 요약해 두고,
아래에는 도시별 기온을 막대로 비교해서 보여줍니다.
막대를 클릭하면 `router.push({ name, params })`로 그 도시 상세 페이지로 넘어갑니다.
습도와 풍속은 정렬되는 테이블로 따로 뒀습니다.

라우터 쪽에서 쓴 것들입니다.

- 홈을 뺀 나머지는 `() => import(...)`로 Lazy Loading 처리
- `/weather/:cityId` 동적 경로로 도시별 상세 매칭
- `/?search=수원`으로 들어오면 검색어가 복원되는 Query String 처리
- 등록 안 된 주소는 전부 404 화면으로 보내는 Catch-all Route
- `afterEach`에서 어디서 어디로 이동했는지 콘솔에 기록

### 5단원. Pinia

`configStore`에 `hotStandard`를 추가했습니다. 몇 도부터 '더움'으로 표시할지 정하는 값입니다.
헤더의 `기준 설정`에서 이 값을 바꾸면 대시보드 카드의 라벨과 통계 페이지의 "기준 온도 이상 몇 곳"이
같이 바뀝니다. 전역 상태가 여러 화면에 동시에 반영되는 걸 확인하려고 넣었습니다.

같이 추가한 getter는 `unitLabel`(화면에 쓸 단위 이름), `isFahrenheit`, 그리고
현재 단위로 환산한 기준 온도를 돌려주는 `displayHotStandard`입니다.
action은 단위를 직접 지정하는 `setUnit`, 0~50℃ 범위를 검사하는 `setHotStandard`,
섭씨 값을 현재 단위로 바꿔 주는 `convertTemp`를 만들었습니다.

이 스토어를 조작하는 UI가 헤더의 `UnitToggler`입니다.
`el-switch`는 Boolean `v-model`을 요구하는데 스토어 값은 문자열이라, computed의 `get`/`set`으로 연결했습니다.
`set`에서 state를 직접 건드리지 않고 action(`setUnit`)을 부르도록 했습니다.

스토어는 두 개를 더 만들었습니다.

`favoriteStore` 는 도시 즐겨찾기입니다. `localStorage`에 저장해서 새로고침해도 남아 있습니다.
getter는 인자를 못 받아서 `isFavorite(cityId)` 판별은 action으로 뒀습니다.
대시보드에서 `즐겨찾기만` 체크박스로 걸러 볼 수 있습니다.

`weatherStore` 는 API 데이터를 여러 화면이 같이 쓰려고 만든 스토어입니다.
도시 5곳을 `Promise.all`로 한꺼번에 호출합니다. 처음엔 `await`를 순서대로 썼는데 그러면 5배 느려집니다.
`isLoading`, `errorMessage`, `lastUpdated`도 여기서 관리해서 로딩 스켈레톤과 에러 알림에 그대로 씁니다.
대시보드와 통계 페이지가 같은 스토어를 보기 때문에 두 화면 숫자가 어긋날 일이 없습니다.
상세 페이지로 바로 들어오거나 새로고침하면 스토어가 비어 있어서, 그때는 `fetchOneCity`로 그 도시만 다시 부릅니다.
컴포넌트에서 꺼낼 때는 반응형이 풀리지 않게 `storeToRefs`를 썼습니다.

### 6단원. Axios API 연동

Mock 데이터를 실제 API 호출로 바꾸고, 조회할 도시 목록은 `data/cityList.js`로 분리했습니다.

`api/http.js`에서 `axios.create()`로 인스턴스를 만들고 `baseURL`, `timeout`, 공통 `params`를 미리 넣어 뒀습니다.
Request Interceptor에서는 요청 method와 URL을 찍고,
Response Interceptor에서는 `401`(키 문제), `404`(없는 도시), `429`(호출 한도)를 한곳에서 나눠 처리합니다.
API Key는 하드코딩하지 않고 `import.meta.env.VITE_OPENWEATHER_API_KEY`로 받아옵니다.
Open-Meteo는 키가 필요 없어서 `meteoApi`라는 별도 인스턴스로 뺐습니다.

연동한 API는 네 개입니다.

| 구분           | 엔드포인트       | 용도                       | API Key |
| -------------- | ---------------- | -------------------------- | ------- |
| OpenWeatherMap | `/weather`       | 현재 날씨 (기온·습도·풍속) | 필요    |
| OpenWeatherMap | `/forecast`      | 24시간 예보 (3시간 간격)   | 필요    |
| OpenWeatherMap | `/air_pollution` | 대기질 AQI, PM10, PM2.5    | 필요    |
| Open-Meteo     | `/forecast`      | 일출·일몰, 자외선 지수     | 불필요  |

상세 페이지에서는 이 중 세 개를 `Promise.all`로 동시에 부릅니다.

응답 JSON을 그대로 쓰기엔 불편해서 `mapToCityItem()`에서 한 번 정리합니다.
아이콘 코드(`01d`, `10n` 같은 값)는 `pickEmoji()`로 이모지로 바꾸고,
도시명은 API가 주는 영문명 대신 `cityList`에 적어 둔 한글명을 씁니다.
대기질 지수는 1~5 숫자로 오기 때문에 `airQualityLabel()`로 '좋음', '보통' 같은 한글 등급으로 바꿉니다.

### 7단원. Element Plus

직접 만들었던 화면 요소를 Element Plus 컴포넌트로 바꿨습니다.
검색 입력은 `el-input`으로 바꾸니 지우기 버튼이 기본으로 들어 있었고,
손으로 그린 막대 그래프는 `el-progress`와 `el-statistic`으로 대체했습니다.
`window.alert()`과 `confirm()`도 `ElMessage`, `ElMessageBox`로 바꿨습니다.
데이터가 오기 전에 화면이 비는 게 어색해서 `el-skeleton`과 `v-loading`을 넣었고,
검색 결과가 없을 때는 `el-empty`, 404 화면은 `el-result`를 썼습니다.

그 외에 쓴 컴포넌트는 Container, Menu, Card, Table, Descriptions, Tag, Timeline,
Switch, Input Number, Popover, Tooltip, Page Header, Breadcrumb, Rate, Backtop입니다.
