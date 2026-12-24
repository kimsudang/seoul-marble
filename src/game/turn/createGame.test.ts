import { describe, expect, it } from "vitest";
import { createGame } from "./createGame";

describe("createGame", () => {
  it("2~4명이면 모두 시작칸에서 1,500만을 들고 첫 사람 차례로 시작한다", () => {
    for (const names of [
      ["가", "나"],
      ["가", "나", "다"],
      ["가", "나", "다", "라"],
    ]) {
      const state = createGame(names);
      expect(state.players).toHaveLength(names.length);
      for (const player of state.players) {
        expect(player.position).toBe(0);
        expect(player.cash).toBe(1500);
      }
      expect(state.currentPlayerIndex).toBe(0);
      expect(state.turnNumber).toBe(1);
      expect(state.phase).toBe("awaitingRoll");
    }
  });

  it("1명이나 5명이면 오류를 던진다", () => {
    expect(() => createGame(["가"])).toThrow();
    expect(() => createGame(["가", "나", "다", "라", "마"])).toThrow();
  });

  it("같은 이름도 허용하고 내부 번호로 구분한다", () => {
    const state = createGame(["철수", "철수"]);
    expect(state.players.map((player) => player.id)).toEqual([0, 1]);
  });
});
