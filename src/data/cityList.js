// 실제 날씨 값은 API에서 가져오므로, 여기에는 '어떤 도시를 조회할지'만 남긴다.
// query 는 OpenWeatherMap에 전달할 영문 도시명이다.
export const cityList = [
  { id: 'city_01', name: '서울', query: 'Seoul,KR' },
  { id: 'city_02', name: '수원', query: 'Suwon,KR' },
  { id: 'city_03', name: '부산', query: 'Busan,KR' },
  { id: 'city_04', name: '강릉', query: 'Gangneung,KR' },
  { id: 'city_05', name: '제주', query: 'Jeju,KR' },
]

export const findCityMeta = (cityId) => cityList.find((city) => city.id === cityId)
