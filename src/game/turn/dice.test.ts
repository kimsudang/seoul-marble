import { describe, expect, it } from "vitest";
import { isDouble, isValidDice, rollDice, rollDie } from "./dice";

describe("dice", () => {
  it("무작위 값의 양 끝에서도 눈은 1~6이다", () => {
    expect(rollDie(() => 0)).toBe(1);
    expect(rollDie(() => 0.9999999)).toBe(6);
    // 무작위 함수가 잘못 1을 돌려줘도 6을 넘지 않는다
    expect(rollDie(() => 1)).toBe(6);
  });

  it("실제 Math.random으로 여러 번 굴려도 범위를 벗어나지 않는다", () => {
    for (let count = 0; count < 1000; count++) {
      expect(isValidDice(rollDice())).toBe(true);
    }
  });

  it("주사위 두 개를 차례로 굴린다", () => {
    const values = [0.0, 0.5];
    let call = 0;
    expect(rollDice(() => values[call++])).toEqual([1, 4]);
  });

  it("두 눈이 같으면 더블이다", () => {
    expect(isDouble([3, 3])).toBe(true);
    expect(isDouble([3, 4])).toBe(false);
  });

  it("1~6 정수가 아니면 올바른 눈이 아니다", () => {
    expect(isValidDice([0, 3])).toBe(false);
    expect(isValidDice([7, 3])).toBe(false);
    expect(isValidDice([2.5, 3])).toBe(false);
  });
});
