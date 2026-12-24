// 40칸 판을 조립한다.
// [결정] 칸 배치는 docs/plan/00-게임-개요.md 3장 "칸 배치" 표를 그대로 옮긴 것이다. (docs/결정사항.md G02)
//        자치구 자리는 "district"로 비워 두고, districtOrder.ts의 순서대로 싼 구부터 채운다.

import type {
  Cell,
  DistrictCell,
  LandmarkId,
  PriceTier,
  VehicleId,
} from "./cellTypes";
import { DISTRICTS_BY_PRICE } from "./districtOrder";
import {
  DISTRICT_COUNT_BY_TIER,
  DISTRICT_PRICE_BY_TIER,
  LANDMARK_PRICE_BY_ID,
  VEHICLE_PRICE_BY_ID,
} from "./economy";

/** 판의 칸 수 */
export const BOARD_SIZE = 40;

/** 판 배치 틀의 한 칸. "district"는 자치구가 들어갈 빈자리다. */
type LayoutSlot = "district" | Exclude<Cell, DistrictCell>;

function vehicle(id: VehicleId, name: string): LayoutSlot {
  return { kind: "vehicle", id, name, price: VEHICLE_PRICE_BY_ID[id] };
}

function landmark(id: LandmarkId, name: string): LayoutSlot {
  return { kind: "landmark", id, name, price: LANDMARK_PRICE_BY_ID[id] };
}

const D = "district";

// [주의] 한 줄이 판의 한 변이다. 모서리 칸(0·10·20·30)은 각 줄의 맨 앞에 있다.
//        칸을 옮기면 board.test.ts의 위치 테스트도 함께 확인한다.
// [결정] 아래 표는 Prettier 자동 정리에서 뺀다(prettier-ignore). 정리하면 한 칸씩 40줄로 풀려 판 모양을 읽기 어려워진다.
// prettier-ignore
const LAYOUT: readonly LayoutSlot[] = [
  // 0~9: 시작 → 1변
  { kind: "start", name: "시작" },            D, D, D, D, vehicle("ttareungi", "따릉이"),           D, { kind: "card", name: "카드" },                 D, landmark("gyeongbokgung", "경복궁"),
  // 10~19: 무인도 → 2변
  { kind: "desertIsland", name: "무인도" },    D, D, D, D, vehicle("subway", "지하철"),              D, { kind: "fundPayment", name: "발전기금 납부" }, D, landmark("gwanghwamunSquare", "광화문광장"),
  // 20~29: 발전기금 → 3변
  { kind: "developmentFund", name: "발전기금" }, D, D, D, D, vehicle("hangangBus", "한강버스"),         D, { kind: "card", name: "카드" },                 D, landmark("seoulTower", "서울타워"),
  // 30~39: 자유여행 → 4변
  { kind: "freeTravel", name: "자유여행" },     D, D, D, D, vehicle("autonomousTaxi", "무인자율주행택시"), D, D,                                               D, landmark("lotteWorldTower", "롯데월드타워"),
];

/**
 * 몇 번째로 싼 자치구(0부터)가 몇 단계인지 알려준다.
 * 예: 단계별 개수가 [3, 3, ...]이면 0·1·2번째는 1단계, 3·4·5번째는 2단계.
 */
export function tierForDistrictRank(rank: number): PriceTier {
  let countSoFar = 0;
  for (let index = 0; index < DISTRICT_COUNT_BY_TIER.length; index++) {
    countSoFar += DISTRICT_COUNT_BY_TIER[index];
    if (rank < countSoFar) {
      return (index + 1) as PriceTier;
    }
  }
  throw new Error(
    `자치구 순위 ${rank}에 해당하는 가격 단계가 없습니다. DISTRICT_COUNT_BY_TIER를 확인하세요.`,
  );
}

/** 배치 틀의 빈자리에 자치구를 싼 순서대로 채워 40칸 판을 만든다. */
export function buildBoard(): Cell[] {
  let districtRank = 0;

  const board = LAYOUT.map((slot): Cell => {
    if (slot !== D) {
      return slot;
    }
    // 1. 다음으로 싼 자치구를 꺼낸다.
    const district = DISTRICTS_BY_PRICE[districtRank];
    if (district === undefined) {
      throw new Error(
        "판의 자치구 자리보다 districtOrder.ts의 자치구가 적습니다.",
      );
    }
    // 2. 순위로 가격 단계와 땅값을 정한다.
    const tier = tierForDistrictRank(districtRank);
    districtRank++;
    return {
      kind: "district",
      id: district.id,
      name: district.name,
      tier,
      price: DISTRICT_PRICE_BY_TIER[tier],
    };
  });

  // [주의] 자치구가 남으면 판에 안 들어간 구가 생긴 것이다. 조용히 넘기지 않는다.
  if (districtRank !== DISTRICTS_BY_PRICE.length) {
    throw new Error(
      "districtOrder.ts의 자치구 수가 판의 자치구 자리 수와 다릅니다.",
    );
  }
  return board;
}

/** 게임 전체에서 쓰는 판. 바뀌지 않는다. */
export const BOARD: readonly Cell[] = buildBoard();
