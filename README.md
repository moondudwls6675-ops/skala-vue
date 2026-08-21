# Weather Dashboard (skala-vue)

Vue 3 Composition API로 만든 날씨 대시보드 SPA입니다.
OpenWeatherMap과 Open-Meteo에서 실제 관측값을 받아와 Pinia로 전역 상태를 공유하고,
Element Plus로 화면을 구성했습니다.

사용 기술: Vue 3 (script setup) · Vite · Vue Router · Pinia · Axios · Element Plus

- 저장소: (GitHub Public 저장소 URL을 적어 주세요)
- 배포 주소: (배포 URL을 적어 주세요)

## 실행 방법

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

프로젝트 루트에 `.env` 파일을 만들고 OpenWeatherMap API Key를 넣습니다.
저장소에 있는 `.env.example`을 복사해서 쓰면 됩니다.

```
VITE_OPENWEATHER_API_KEY=발급받은_API_KEY
```

키는 [OpenWeatherMap](https://openweathermap.org/api)에서 발급받습니다.
발급 직후에는 활성화까지 시간이 걸릴 수 있고, 그동안은 `401` 응답이 옵니다.
`.env`는 키가 노출되지 않도록 `.gitignore`에 넣어 두었습니다.

### 3. 개발 서버 실행

```bash
npm run dev
```

`vite.config.js`에서 포트를 3000으로 고정해 두었고, 실행하면 브라우저가 자동으로 열립니다.

### 4. 빌드 / 검사

```bash
npm run build
```

```bash
npm run lint
```

## 조회 대상 도시

날씨 수치는 API에서 받아오므로, 프로젝트에는 "어떤 도시를 조회할지"만 정의해 두었습니다.
`query`는 OpenWeatherMap에 전달하는 영문 도시명입니다.

```js
// src/data/cityList.js
export const cityList = [
  { id: 'city_01', name: '서울', query: 'Seoul,KR' },
  { id: 'city_02', name: '수원', query: 'Suwon,KR' },
  { id: 'city_03', name: '부산', query: 'Busan,KR' },
  { id: 'city_04', name: '강릉', query: 'Gangneung,KR' },
  { id: 'city_05', name: '제주', query: 'Jeju,KR' },
]
```

이 배열에 한 줄을 추가하면 대시보드·통계·상세 페이지에 모두 반영됩니다.
`weatherStore`가 배열을 순회하며 호출하기 때문에 다른 코드는 고치지 않아도 됩니다.

### 실행 결과 예시 (2026-08-21 17:37 조회)

| 도시 | 기온 | 체감 | 상태   | 습도 | 풍속     |
| ---- | ---- | ---- | ------ | ---- | -------- |
| 서울 | 28℃  | 32℃  | 온흐림 | 83%  | 3.09 m/s |
| 수원 | 28℃  | 32℃  | 온흐림 | 81%  | 1.54 m/s |
| 부산 | 33℃  | 38℃  | 실 비  | 55%  | 4.12 m/s |
| 강릉 | 25℃  | 26℃  | 온흐림 | 92%  | 3.03 m/s |
| 제주 | 33℃  | 37℃  | 튼구름 | 52%  | 7.72 m/s |

평균 29℃, 최고 부산 33℃, 최저 강릉 25℃로, 통계 페이지에서 자동으로 계산됩니다.

## 단원별 개인 추가·변경 내용

각 단원에서 기본 예제에 직접 추가하거나 바꾼 부분을 정리했습니다.

| 단원 | 주제            | 해당 파일                                                              |
| ---- | --------------- | ---------------------------------------------------------------------- |
| 1    | Vue 기본 문법    `components/practices/basic/WeatherMokeup.vue`                         
| 2    | Composition API `components/practices/basic/WeatherComposition.vue`                    
| 3    | 컴포넌트 통신    `components/practices/basic/WeatherParent.vue`, `components/exercise/` |
| 4    | Vue Router       `router/index.js`, `views/`                                            
| 5    | Pinia            `stores/`                                                              
| 6    | Axios API 연동   `api/`, `data/cityList.js`                                             
| 7    | Element Plus     전 화면                                                                

### 1단원. Vue 기본 문법 (Mockup)

**데이터 추가** — 기본 예제는 `name`, `temp`, `status`만 있었는데
`icon`, `humidity`, `wind`를 추가해 카드와 상세보기에 함께 표시했습니다.

```js
{ id: 'city_01', name: '서울', temp: 28, status: '맑음', icon: '☀️', humidity: 45, wind: 2.1 }
```

**기능 추가**

- `showDetailPlus()` — 상세보기 확장판. 기온뿐 아니라 추가한 습도·풍속까지 함께 표시합니다.
- `getFilteredList()` — 검색어로 카드를 필터링합니다. computed는 다음 단원 내용이라 일반 함수로 구현했습니다.
- `resetAll()` — 검색어와 상태를 초기화합니다.

**변경한 점**

- 검색 입력에 `v-model` 대신 `:value` + `@input`을 썼습니다.
  `v-model`은 한글 IME 조합이 끝나야 값이 반영되는데, 이 방식은 조합 중인 글자까지 실시간으로 반영됩니다.
- 상세보기 버튼에 `@click.stop`을 붙였습니다. 없으면 카드 클릭 이벤트까지 함께 발생합니다.

### 2단원. Composition API

**추가한 상태**

- `sortDesc` (`ref`) — 기온 높은 순 정렬 여부
- `logState` (`reactive`) — 검색 횟수(`searchCount`)와 마지막 검색어(`lastKeyword`)

**추가한 computed 3개**

- `displayWeatherList` — 필터 결과를 기온순으로 정렬합니다.
  `filteredWeatherList`를 다시 가공하는 computed 체이닝이고,
  `sort()`가 원본 배열을 훼손하지 않도록 복사한 뒤 정렬합니다.
- `averageTemp` — 현재 목록의 평균 기온
- `hotCityCount` — 25도 이상인 도시 개수

**추가한 watcher 3개**

- **Multi-Source Watch** — `[searchQuery, sortDesc]`를 배열로 묶어 한 번에 감시하고,
  검색어가 바뀐 경우에만 `logState.searchCount`를 올립니다.
- **Deep Watch** — `{ deep: true }`로 `weatherList` 배열 내부 값 변경까지 감시합니다.
- **타겟 Watch** — `() => logState.searchCount`처럼 getter로 특정 속성만 감시하면
  이전 값과 새 값을 함께 받을 수 있습니다.

### 3단원. 컴포넌트 통신

**추가한 컴포넌트** — `StatusBar.vue`를 직접 만들어 상태바 문구를 분리했습니다.
`message`, `active`를 props로 받고, **Scoped Slot**으로 자신이 가진 값을 부모에게 되돌려줍니다.

```vue
<slot :text="message" :active="active">
  {{ message }}
</slot>
```

**props / emits / slot**

- **props** — `WeatherCard`가 `city`, `selected`를 받습니다.
  `SearchBar`는 `query`, `placeholder`를 받습니다.
- **emits** — `select-card`, `click-detail`, `update-query`를 kebab-case로 올려보냅니다.
  props는 읽기 전용이므로 자식이 직접 고치지 않고 부모에게 변경을 요청합니다.
- **slot** — `BaseDashboardCard`에서 Named Slot(제목)과 Default Slot(본문)을 사용합니다.

### 4단원. Vue Router

**추가한 View** — `/stats` (`WeatherStatsView.vue`)

- 평균·최고·최저 기온과 "기준 온도 이상인 도시 수"를 요약 카드로 표시
- 도시별 기온을 막대로 비교하고, 막대를 클릭하면
  `router.push({ name, params })`로 해당 도시 상세로 이동
- 습도·풍속을 정렬 가능한 테이블로 비교

**라우터 설정**

- **Lazy Loading** — 홈을 제외한 라우트를 `() => import(...)`로 분리했습니다.
- **Dynamic Route** — `/weather/:cityId`로 도시별 상세 페이지를 매칭합니다.
- **Query String** — `/?search=수원`으로 진입하면 검색어가 복원됩니다.
- **Catch-all Route** — 등록되지 않은 경로는 404 화면으로 연결됩니다.
- **Navigation Guard** — `afterEach`에서 이동 경로를 콘솔에 기록합니다.
- **Programmatic Navigation** — 메뉴 선택과 상세 이동은 `router.push`로 처리합니다.

### 5단원. Pinia

**`configStore`에 추가한 항목**

| 종류   | 추가한 것            | 설명                             
| ------ | -------------------- | -------------------------------- 
| state  | `hotStandard`        | '더움'으로 표시할 기준 온도      
| getter | `unitLabel`          | 화면에 표시할 단위 이름          
| getter | `isFahrenheit`       | 화씨 여부                        
| getter | `displayHotStandard` | 현재 단위로 환산한 기준 온도     
| action | `setUnit`            | 단위를 직접 지정                 
| action | `setHotStandard`     | 기준 온도 변경 (0~50℃ 범위 검사) 
| action | `convertTemp`        | 섭씨 원본값을 현재 단위로 변환   

`hotStandard`를 헤더의 `기준 설정`에서 조절하면, 대시보드 카드의 `더움 / 선선함` 라벨과
통계 페이지의 "기준 온도 이상 몇 곳" 지표가 함께 바뀝니다.

이 스토어를 조작하는 UI는 헤더의 `UnitToggler` 컴포넌트입니다.
`el-switch`는 Boolean `v-model`을 요구하므로 computed의 `get`/`set`으로 스토어와 연결했고,
`set`에서 state를 직접 바꾸지 않고 action(`setUnit`)을 호출하도록 했습니다.

**추가한 Store — `favoriteStore` (도시 즐겨찾기)**

- `localStorage`에 저장해서 새로고침해도 유지됩니다.
- getter는 인자를 받을 수 없으므로 `isFavorite(cityId)` 판별은 action으로 두었습니다.
- 대시보드에서 `즐겨찾기만` 체크박스로 필터링할 수 있습니다.

**추가한 Store — `weatherStore` (API 데이터 공유)**

- 도시 5곳을 `Promise.all`로 병렬 호출합니다. 순차 `await`였다면 5배 느려집니다.
- `isLoading`, `errorMessage`, `lastUpdated`를 함께 관리해서 로딩 스켈레톤과 에러 알림에 사용합니다.
- 대시보드와 통계 페이지가 같은 스토어를 보기 때문에 두 화면의 숫자가 항상 일치합니다.
- 상세 페이지에 직접 진입하거나 새로고침한 경우에는 `fetchOneCity`로 해당 도시만 다시 호출합니다.
- 컴포넌트에서 꺼낼 때는 반응형이 유지되도록 `storeToRefs`를 사용했습니다.

### 6단원. Axios API 연동

Mock 데이터를 실제 API 호출로 바꾸고, 조회할 도시를 `data/cityList.js`로 분리했습니다.

**공통 설정 (`api/http.js`)**

- `axios.create()`로 인스턴스를 만들고 `baseURL`, `timeout`, 공통 `params`를 지정했습니다.
- **Request Interceptor** — 모든 요청의 method와 URL을 로그로 남깁니다.
- **Response Interceptor** — `401`(잘못된 키), `404`(없는 도시), `429`(호출 한도)를
  한곳에서 분기 처리합니다.
- API Key는 하드코딩하지 않고 `import.meta.env.VITE_OPENWEATHER_API_KEY`로 주입합니다.
- Key가 필요 없는 Open-Meteo는 별도 인스턴스(`meteoApi`)로 분리했습니다.

**추가로 연동한 API**

| 구분           | 엔드포인트       | 용도                       | API Key 
| -------------- | ---------------- | -------------------------- | ------- 
| OpenWeatherMap | `/weather`       | 현재 날씨 (기온·습도·풍속) | 필요    
| OpenWeatherMap | `/forecast`      | 24시간 예보 (3시간 간격)   | 필요    
| OpenWeatherMap | `/air_pollution` | 대기질 AQI, PM10, PM2.5    | 필요    
| Open-Meteo     | `/forecast`      | 일출·일몰, 자외선 지수     | 불필요  

상세 페이지에서는 이 3개를 `Promise.all`로 동시에 호출합니다.

**응답 가공** — `mapToCityItem()`에서 화면이 쓰는 형태로 한 번 변환합니다.
아이콘 코드(`01d`, `10n` 등)는 `pickEmoji()`로 이모지로 바꾸고,
도시명은 API의 영문명 대신 `cityList`의 한글명을 사용합니다.
대기질 지수(1~5)는 `airQualityLabel()`로 한글 등급으로 바꿉니다.

### 7단원. Element Plus

`main.js`에서 한국어 로케일(`ko`)을 등록해 컴포넌트 내장 문구를 한글로 맞췄습니다.

직접 만든 화면 요소를 Element Plus 컴포넌트로 교체했습니다.

- 검색 입력 → `el-input` (clearable 내장)
- 직접 그린 상태바 → `el-alert`
- 직접 계산한 막대 그래프 → `el-progress`, `el-statistic`
- `window.alert()` / `confirm()` → `ElMessage`, `ElMessageBox`
- 로딩 중 빈 화면 → `el-skeleton`, `v-loading`
- 결과 없음 → `el-empty`, 404 화면 → `el-result`

사용한 컴포넌트: Container, Menu, Card, Statistic, Progress, Table, Descriptions, Tag,
Alert, Skeleton, Empty, Result, Timeline, Switch, Input Number, Popover, Tooltip,
MessageBox, Message, Page Header, Breadcrumb, Rate, Backtop

## 화면 구성

| 경로               | 화면          | 설명                                                  
| ------------------ | ------------- | ----------------------------------------------------- |
| `/`                | 날씨 대시보드 | 도시 검색, 요약 통계, 도시별 카드 목록                
| `/stats`           | 전체 통계     | 평균·최고·최저 기온, 기온 막대 비교, 습도·풍속 테이블 
| `/weather/:cityId` | 상세 페이지   | 상세 관측값, 대기질, 일출·자외선, 24시간 예보         
| `/about`           | 서비스 소개   | 기능 소개와 데이터 흐름                               
| `/:pathMatch(.*)*` | 404           | 등록되지 않은 모든 경로                               

## 프로젝트 구조

```
src/
├── api/
│   ├── http.js           # axios 인스턴스 + 인터셉터
│   └── weatherApi.js     # API 호출 함수 + 응답 가공(mapToCityItem)
├── data/
│   ├── cityList.js       # 조회 대상 도시 목록
│   └── weatherMock.js    # API 연동 전 실습용 Mock 데이터
├── stores/
│   ├── configStore.js    # 단위·기준 온도 설정
│   ├── favoriteStore.js  # 즐겨찾기 (localStorage 연동)
│   └── weatherStore.js   # API 데이터 공유
├── components/
│   ├── exercise/         # 과제 제출용 컴포넌트
│   └── practices/        # 단원별 실습 컴포넌트
├── views/                # 라우트 단위 화면
└── router/index.js       # 라우트 정의
```
