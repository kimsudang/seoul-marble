// 주사위 굴리기.
// [결정] 무작위 함수를 바꿔 끼울 수 있게 받는다. 기본은 Math.random이고, 테스트에서는 원하는 값을 내는 함수를 넣는다.
//        (docs/plan/03-주사위와-이동.md 4-2)

import type { DicePair } from "./gameTypes";

/** 0 이상 1 미만의 수를 돌려주는 함수 (Math.random과 같은 모양) */
export type RandomFunction = () => number;

const DIE_FACES = 6;

/** 주사위 하나를 굴린다. 1~6 */
export function rollDie(random: RandomFunction = Math.random): number {
  const face = Math.floor(random() * DIE_FACES) + 1;
  // [주의] 무작위 함수가 실수로 1을 돌려주면 7이 나올 수 있어 6으로 막는다.
  return Math.min(face, DIE_FACES);
}

/** 주사위 두 개를 굴린다. */
export function rollDice(random: RandomFunction = Math.random): DicePair {
  return [rollDie(random), rollDie(random)];
}

/** 두 눈이 같은지 (더블) */
export function isDouble(dice: DicePair): boolean {
  return dice[0] === dice[1];
}

/** 눈이 올바른 주사위 값(1~6 정수)인지 */
export function isValidDice(dice: DicePair): boolean {
  return dice.every(
    (face) => Number.isInteger(face) && face >= 1 && face <= DIE_FACES,
  );
}
