// 말 이동 계산.

import { BOARD_SIZE } from "../board/board";

export type StepResult = {
  /** 도착한 칸 번호 */
  to: number;
  /** 시작칸(0번)을 지나가거나 정확히 도착했는지 */
  passedStart: boolean;
};

/**
 * from에서 steps칸 앞으로(시계 방향) 간다. 39번 다음은 0번이다.
 * [결정] 시작칸에 정확히 도착해도 지나간 것으로 본다. (docs/결정사항.md: 지나가거나 도착하면 월급)
 */
export function stepForward(from: number, steps: number): StepResult {
  const distance = from + steps;
  return {
    to: distance % BOARD_SIZE,
    passedStart: distance >= BOARD_SIZE,
  };
}
