# 출처와 이용 조건

게임에 쓰는 외부 자료·그림·글꼴·소리의 출처를 기록합니다. (`AGENTS.md` 9장)

## 자료

### 자치구 아파트 ㎡당 평균매매가격
- **쓰는 곳:** 판 위 자치구 순서 (`src/game/board/districtOrder.ts`). 순서에만 쓰고, 게임 금액에는 쓰지 않습니다.
- **출처:** 한국부동산원, 전국주택가격동향조사, "(월) 평균단위매매가격_아파트" (부동산통계정보 R-ONE, https://www.reb.or.kr/r-one/)
- **기준:** 2026년 11월, 단위 천원/㎡, 서울 25개 자치구
- **받은 날:** 2026-12-25
- **이용 조건:** 확인 전 (공공누리 유형 미확인)
  - 그래서 원본 파일(`assets/data/(월) 평균단위매매가격_아파트.xlsx`)은 **레포에 올리지 않고** 로컬에만 둡니다. (`.gitignore`)
  - 순서 결과와 출처만 코드와 이 문서에 기록합니다.
- **자료의 성격(원본 유의사항 요약):** 평균가격은 지역 안의 가격 변동률을 보는 데는 적절하지 않고, **같은 달의 지역 간 가격 수준 비교**에 쓰는 것이 적절하다고 안내되어 있습니다. 이 게임의 용도(같은 달 자치구끼리 순서 비교)와 맞습니다.

## 글꼴

### Jua (주아)
- **쓰는 곳:** 제목, 칸 이름 (`--font-family-display`)
- **출처:** Google Fonts "Jua" (라이선스 표기: Copyright 2018 The BM JUA Project Authors). npm 패키지 `@fontsource/jua` 5.3.1로 받음
- **이용 조건:** SIL Open Font License 1.1 (상업 이용·재배포 가능, 글꼴만 따로 팔 수 없음, 이름을 바꾼 수정본 배포 시 조건 있음)
- **받은 날:** 2026-12-25

### Gowun Dodum (고운돋움)
- **쓰는 곳:** 본문, 땅값 등 (`--font-family-base`)
- **출처:** Google Fonts "Gowun Dodum" (라이선스 표기: Copyright 2021 The Gowun Dodum Project Authors, https://github.com/yangheeryu/Gowun-Dodum). npm 패키지 `@fontsource/gowun-dodum` 5.3.1로 받음
- **이용 조건:** SIL Open Font License 1.1
- **받은 날:** 2026-12-25

## 그림

### 칸 아이콘
- **쓰는 곳:** `src/components/CellIcon.tsx`
- **출처:** 이 프로젝트에서 직접 그린 SVG (외부 소재 아님)
