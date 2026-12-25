import { describe, expect, it } from "vitest";
import {
  decidedOrder,
  nextRoller,
  recordOrderRoll,
  startTurnOrder,
  type TurnOrderState,
} from "./turnOrder";

function rollAll(state: TurnOrderState, sums: number[]): TurnOrderState {
  return sums.reduce((current, sum) => recordOrderRoll(current, sum), state);
}

describe("turnOrder", () => {
  it("입력한 순서대로 한 명씩 굴린다", () => {
    let state = startTurnOrder(3);
    expect(nextRoller(state)).toBe(0);
    state = recordOrderRoll(state, 7);
    expect(nextRoller(state)).toBe(1);
    expect(decidedOrder(state)).toBeNull();
  });

  it("합이 큰 사람부터 순서가 정해진다", () => {
    const state = rollAll(startTurnOrder(4), [5, 11, 3, 8]);
    expect(nextRoller(state)).toBeNull();
    expect(decidedOrder(state)).toEqual([1, 3, 0, 2]);
  });

  it("1등이 동점이면 그 사람들만 다시 굴린다", () => {
    let state = rollAll(startTurnOrder(3), [9, 4, 9]);
    expect(decidedOrder(state)).toBeNull();
    expect(nextRoller(state)).toBe(0);
    state = recordOrderRoll(state, 3);
    expect(nextRoller(state)).toBe(2);
    state = recordOrderRoll(state, 6);
    expect(decidedOrder(state)).toEqual([2, 0, 1]);
  });

  it("다시 굴려도 동점이면 또 다시 굴린다", () => {
    const state = rollAll(startTurnOrder(2), [7, 7, 5, 5, 10, 2]);
    expect(decidedOrder(state)).toEqual([0, 1]);
  });

  it("1등이 아닌 자리의 동점은 입력 순서를 따른다", () => {
    const state = rollAll(startTurnOrder(4), [12, 6, 6, 6]);
    expect(decidedOrder(state)).toEqual([0, 1, 2, 3]);
  });

  it("세 명이 1등 동점이고 다시 굴려 두 명이 또 동점이면, 그 두 명만 한 번 더", () => {
    let state = rollAll(startTurnOrder(4), [8, 8, 8, 2]);
    state = rollAll(state, [5, 9, 9]); // 1, 2번이 또 동점
    expect(nextRoller(state)).toBe(1);
    state = rollAll(state, [4, 11]);
    expect(decidedOrder(state)).toEqual([2, 1, 0, 3]);
  });
});
