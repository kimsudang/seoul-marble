// 판에 놓이는 자치구 순서. 첫 번째가 가장 싸고, 판을 따라갈수록 비싸진다.
// [결정] 순서는 한국부동산원 아파트 ㎡당 평균매매가격이 낮은 구부터다. (docs/결정사항.md G02, G02a)
//        - 자료: 한국부동산원 전국주택가격동향조사 "(월) 평균단위매매가격_아파트", 2026년 11월, 단위 천원/㎡
//        - 출처와 이용 조건: assets/CREDITS.md
//        - 3.3㎡당 가격은 ㎡당 가격 × 3.3058이라, 정렬 순서는 ㎡당 가격으로 정렬한 것과 같다.
//        자료 파일을 한 번 읽어 순서만 여기에 적는다. 빌드 때마다 파일을 읽지 않는다. (작업 02 D-1)
// [주의] 금액은 실제 매매가와 별개다(economy.ts). 여기서 바뀌는 것은 순서뿐이다.
// [주의] 자료를 새 달로 갱신하면 순서가 바뀔 수 있다. 바꾸면 아래 주석의 ㎡당 가격과 기준 월, CREDITS.md를 함께 고친다.

import type { DistrictId } from "./cellTypes";

export type DistrictInfo = { id: DistrictId; name: string };

// 오른쪽 주석: 2026년 11월 아파트 ㎡당 평균매매가격 (천 원)
export const DISTRICTS_BY_PRICE: readonly DistrictInfo[] = [
  { id: "dobong", name: "도봉구" }, // 9,047
  { id: "geumcheon", name: "금천구" }, // 9,300
  { id: "gangbuk", name: "강북구" }, // 9,301
  { id: "jungnang", name: "중랑구" }, // 9,876
  { id: "guro", name: "구로구" }, // 10,161
  { id: "eunpyeong", name: "은평구" }, // 10,860
  { id: "nowon", name: "노원구" }, // 11,170
  { id: "gwanak", name: "관악구" }, // 11,449
  { id: "seongbuk", name: "성북구" }, // 12,556
  { id: "gangseo", name: "강서구" }, // 13,258
  { id: "dongdaemun", name: "동대문구" }, // 13,285
  { id: "seodaemun", name: "서대문구" }, // 13,686
  { id: "jongno", name: "종로구" }, // 14,249
  { id: "jung", name: "중구" }, // 15,402
  { id: "dongjak", name: "동작구" }, // 15,847
  { id: "gangdong", name: "강동구" }, // 16,248
  { id: "yeongdeungpo", name: "영등포구" }, // 16,995
  { id: "gwangjin", name: "광진구" }, // 18,096
  { id: "yangcheon", name: "양천구" }, // 18,627
  { id: "mapo", name: "마포구" }, // 19,196
  { id: "yongsan", name: "용산구" }, // 21,794
  { id: "seongdong", name: "성동구" }, // 23,124
  { id: "songpa", name: "송파구" }, // 25,824
  { id: "seocho", name: "서초구" }, // 27,868
  { id: "gangnam", name: "강남구" }, // 28,234
];
