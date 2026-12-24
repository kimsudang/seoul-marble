// 칸 번호 → 화면의 판(11×11 격자) 위치 계산. React 없는 순수 함수라 테스트가 쉽다.
// [결정] 시작(0)은 오른쪽 아래. 아래 줄을 오른쪽에서 왼쪽으로 가서 무인도(10)가 왼쪽 아래,
//        왼쪽 줄을 위로, 위 줄을 오른쪽으로, 오른쪽 줄을 아래로 내려와 시작으로 돌아온다. (docs/plan/06-판-화면.md 3장)

import { BOARD_SIZE } from "../game/board/board";

/** 한 변의 칸 수 (모서리 포함). 40칸 판이면 11. */
export const GRID_SIZE = BOARD_SIZE / 4 + 1;

/** CSS Grid의 줄 번호. 1부터 센다. (grid-row, grid-column에 그대로 넣는다) */
export type GridPosition = { row: number; column: number };

export function cellGridPosition(cellIndex: number): GridPosition {
  const last = GRID_SIZE; // 11
  const sideLength = GRID_SIZE - 1; // 10: 한 변을 지나는 칸 수

  // 1. 아래 줄: 0(오른쪽 끝) → 10(왼쪽 끝)
  if (cellIndex <= sideLength) {
    return { row: last, column: last - cellIndex };
  }
  // 2. 왼쪽 줄: 11(아래) → 20(왼쪽 위 모서리)
  if (cellIndex <= sideLength * 2) {
    return { row: last - (cellIndex - sideLength), column: 1 };
  }
  // 3. 위 줄: 21(왼쪽) → 30(오른쪽 위 모서리)
  if (cellIndex <= sideLength * 3) {
    return { row: 1, column: 1 + (cellIndex - sideLength * 2) };
  }
  // 4. 오른쪽 줄: 31(위) → 39(아래)
  return { row: 1 + (cellIndex - sideLength * 3), column: last };
}

/** 모서리 칸인지 (시작, 무인도, 발전기금, 자유여행) */
export function isCornerCell(cellIndex: number): boolean {
  return cellIndex % (GRID_SIZE - 1) === 0;
}
