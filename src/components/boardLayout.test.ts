import { describe, expect, it } from "vitest";
import { BOARD_SIZE } from "../game/board/board";
import { cellGridPosition, GRID_SIZE, isCornerCell } from "./boardLayout";

describe("cellGridPosition", () => {
  it("네 모서리: 시작은 오른쪽 아래, 무인도 왼쪽 아래, 발전기금 왼쪽 위, 자유여행 오른쪽 위", () => {
    expect(cellGridPosition(0)).toEqual({ row: 11, column: 11 });
    expect(cellGridPosition(10)).toEqual({ row: 11, column: 1 });
    expect(cellGridPosition(20)).toEqual({ row: 1, column: 1 });
    expect(cellGridPosition(30)).toEqual({ row: 1, column: 11 });
  });

  it("각 변의 중간 칸", () => {
    expect(cellGridPosition(1)).toEqual({ row: 11, column: 10 });
    expect(cellGridPosition(11)).toEqual({ row: 10, column: 1 });
    expect(cellGridPosition(21)).toEqual({ row: 1, column: 2 });
    expect(cellGridPosition(39)).toEqual({ row: 10, column: 11 });
  });

  it("40칸이 모두 테두리 위의 서로 다른 자리에 놓인다", () => {
    const seen = new Set<string>();
    for (let index = 0; index < BOARD_SIZE; index++) {
      const { row, column } = cellGridPosition(index);
      const isOnEdge =
        row === 1 || row === GRID_SIZE || column === 1 || column === GRID_SIZE;
      expect(isOnEdge).toBe(true);
      seen.add(`${row},${column}`);
    }
    expect(seen.size).toBe(BOARD_SIZE);
  });

  it("이웃한 번호의 칸은 판에서도 붙어 있다", () => {
    for (let index = 0; index < BOARD_SIZE; index++) {
      const here = cellGridPosition(index);
      const next = cellGridPosition((index + 1) % BOARD_SIZE);
      const distance =
        Math.abs(here.row - next.row) + Math.abs(here.column - next.column);
      expect(distance).toBe(1);
    }
  });
});

describe("isCornerCell", () => {
  it("0, 10, 20, 30만 모서리다", () => {
    const corners = Array.from(
      { length: BOARD_SIZE },
      (_, index) => index,
    ).filter(isCornerCell);
    expect(corners).toEqual([0, 10, 20, 30]);
  });
});
