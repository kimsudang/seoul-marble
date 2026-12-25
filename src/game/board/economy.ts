// 게임 안의 금액을 한곳에 모은다. 단위는 모두 "만 원"이다.
// [결정] 실제 아파트 매매가와 별개인 게임 내 금액이다. 매매가는 자치구 순서에만 쓴다.
//        (docs/결정사항.md G02c, G03 · docs/plan/00-게임-개요.md 3장 금액표)
// [주의] 금액을 바꾸면 board.test.ts의 "땅값 합계" 테스트가 실패한다. 의도한 변경이면 결정사항에 기록하고 테스트 기대값을 함께 고친다.

import type { LandmarkId, PriceTier, VehicleId } from "./cellTypes";

/** 게임을 시작할 때 각 플레이어가 받는 돈 */
export const STARTING_CASH = 1500;

/** 시작칸을 지나가거나 도착할 때 받는 돈 */
export const SALARY = 100;

/** 자치구 가격 단계별 땅값 */
export const DISTRICT_PRICE_BY_TIER: Readonly<Record<PriceTier, number>> = {
  1: 60,
  2: 80,
  3: 100,
  4: 120,
  5: 150,
  6: 180,
  7: 220,
  8: 260,
};

/**
 * 단계마다 들어가는 자치구 수. 판을 따라 싼 구부터 순서대로 채운다.
 * 합계는 25(자치구 수)여야 한다. 마지막 단계만 4개다.
 */
export const DISTRICT_COUNT_BY_TIER: readonly number[] = [
  3, 3, 3, 3, 3, 3, 3, 4,
];

/** 탈것 땅값. 1차에서는 네 개 모두 같다. */
export const VEHICLE_PRICE_BY_ID: Readonly<Record<VehicleId, number>> = {
  ttareungi: 200,
  subway: 200,
  hangangBus: 200,
  autonomousTaxi: 200,
};

/** 랜드마크 땅값 */
export const LANDMARK_PRICE_BY_ID: Readonly<Record<LandmarkId, number>> = {
  gyeongbokgung: 220,
  gwanghwamunSquare: 260,
  seoulTower: 300,
  lotteWorldTower: 400,
};

/**
 * 통행료 비율(%).
 * [결정] 건물이 없는 1차라 일반적인 수준보다 높게 잡았다. 건물이 들어오는 2차에 다시 조정한다.
 */
export const TOLL_PERCENT = 20;

/**
 * 땅값으로 통행료를 계산한다.
 * [결정] 소수점은 내림한다. 지금 땅값은 모두 5의 배수라 항상 정수지만, 비율을 바꿀 때를 대비한다. (작업 02 D-4)
 * [결정] 0.2를 곱하지 않고 정수로 계산한다. 컴퓨터의 소수 계산은 150 * 0.2 = 30.000000000000004처럼 오차가 생길 수 있어서다.
 */
export function calculateToll(price: number): number {
  return Math.floor((price * TOLL_PERCENT) / 100);
}
