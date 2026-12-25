import { describe, expect, it } from "vitest";
import { createGame } from "./createGame";
import {
  canEndTurn,
  canRoll,
  DESERT_ISLAND_POSITION,
  gameReducer,
} from "./gameReducer";
import type { DicePair, GameState } from "./gameTypes";

function roll(state: GameState, dice: DicePair): GameState {
  return gameReducer(state, { type: "rollDice", dice });
}

function endTurn(state: GameState): GameState {
  return gameReducer(state, { type: "endTurn" });
}

/** 테스트용: 현재 플레이어를 원하는 칸에 놓는다 */
function placeCurrentPlayer(state: GameState, position: number): GameState {
  return {
    ...state,
    players: state.players.map((player, index) =>
      index === state.currentPlayerIndex ? { ...player, position } : player,
    ),
  };
}

function currentPlayer(state: GameState) {
  return state.players[state.currentPlayerIndex];
}

describe("이동", () => {
  it("두 눈의 합만큼 앞으로 간다", () => {
    const state = roll(createGame(["가", "나"]), [3, 5]);
    expect(currentPlayer(state).position).toBe(8);
    expect(state.phase).toBe("moved");
    expect(state.lastRoll).toEqual([3, 5]);
    expect(state.lastMove).toEqual({
      from: 0,
      to: 8,
      receivedSalary: false,
      sentToDesertIsland: false,
    });
  });

  it("39번을 넘으면 0번부터 다시 세고 월급 100을 받는다", () => {
    const state = roll(
      placeCurrentPlayer(createGame(["가", "나"]), 36),
      [3, 4],
    );
    expect(currentPlayer(state).position).toBe(3);
    expect(currentPlayer(state).cash).toBe(1600);
    expect(state.lastMove?.receivedSalary).toBe(true);
  });

  it("시작칸에 정확히 도착해도 월급을 받는다", () => {
    const state = roll(
      placeCurrentPlayer(createGame(["가", "나"]), 33),
      [3, 4],
    );
    expect(currentPlayer(state).position).toBe(0);
    expect(currentPlayer(state).cash).toBe(1600);
  });

  it("시작칸에서 출발하는 것은 지나간 것이 아니다", () => {
    const state = roll(createGame(["가", "나"]), [1, 2]);
    expect(currentPlayer(state).cash).toBe(1500);
  });

  it("다른 플레이어는 움직이지 않는다", () => {
    const state = roll(createGame(["가", "나"]), [3, 5]);
    expect(state.players[1].position).toBe(0);
  });

  it("받은 상태를 직접 고치지 않는다", () => {
    const before = createGame(["가", "나"]);
    roll(before, [3, 5]);
    expect(before.players[0].position).toBe(0);
    expect(before.phase).toBe("awaitingRoll");
  });

  it("1~6이 아닌 눈이 들어오면 오류를 던진다", () => {
    expect(() => roll(createGame(["가", "나"]), [0, 7])).toThrow();
  });
});

describe("더블", () => {
  it("더블이면 같은 사람이 한 번 더 굴릴 수 있고, 차례를 넘길 수 없다", () => {
    const state = roll(createGame(["가", "나"]), [2, 2]);
    expect(state.canRollAgain).toBe(true);
    expect(canRoll(state)).toBe(true);
    expect(canEndTurn(state)).toBe(false);
    expect(endTurn(state)).toBe(state);

    const again = roll(state, [1, 2]);
    expect(again.currentPlayerIndex).toBe(0);
    expect(currentPlayer(again).position).toBe(7);
    expect(again.canRollAgain).toBe(false);
    expect(canEndTurn(again)).toBe(true);
  });

  it("더블이 아니면 다시 굴릴 수 없고 차례 넘기기만 된다", () => {
    const state = roll(createGame(["가", "나"]), [1, 2]);
    expect(canRoll(state)).toBe(false);
    expect(roll(state, [3, 3])).toBe(state);
  });

  it("연속 3번째 더블이면 이동하지 않고 무인도(10번)로 가며, 월급이 없고 더 굴릴 수 없다", () => {
    let state = placeCurrentPlayer(createGame(["가", "나"]), 20);
    state = roll(state, [1, 1]); // 22
    state = roll(state, [2, 2]); // 26
    state = roll(state, [6, 6]); // 3번째 더블: 38로 가지 않고 무인도로
    expect(DESERT_ISLAND_POSITION).toBe(10);
    expect(currentPlayer(state).position).toBe(10);
    expect(currentPlayer(state).cash).toBe(1500);
    expect(state.lastMove).toEqual({
      from: 26,
      to: 10,
      receivedSalary: false,
      sentToDesertIsland: true,
    });
    expect(canRoll(state)).toBe(false);
    expect(canEndTurn(state)).toBe(true);
  });

  it("더블 2번 뒤 더블이 아니면 무인도에 가지 않는다", () => {
    let state = createGame(["가", "나"]);
    state = roll(state, [1, 1]);
    state = roll(state, [2, 2]);
    state = roll(state, [1, 2]);
    expect(currentPlayer(state).position).toBe(9);
    expect(state.lastMove?.sentToDesertIsland).toBe(false);
  });

  it("차례가 바뀌면 더블 횟수가 0으로 돌아간다", () => {
    let state = createGame(["가", "나"]);
    state = roll(state, [1, 1]);
    state = roll(state, [1, 2]);
    state = endTurn(state);
    expect(state.doublesThisTurn).toBe(0);
  });
});

describe("차례와 턴", () => {
  it("차례를 넘기면 다음 사람이 주사위를 기다린다", () => {
    let state = createGame(["가", "나", "다"]);
    state = endTurn(roll(state, [1, 2]));
    expect(state.currentPlayerIndex).toBe(1);
    expect(state.phase).toBe("awaitingRoll");
    expect(state.turnNumber).toBe(1);
    expect(state.lastRoll).toBeNull();
    expect(state.lastMove).toBeNull();
  });

  it("마지막 사람 다음은 첫 사람이고, 이때 턴이 1 늘어난다", () => {
    let state = createGame(["가", "나", "다"]);
    for (let count = 0; count < 3; count++) {
      state = endTurn(roll(state, [1, 2]));
    }
    expect(state.currentPlayerIndex).toBe(0);
    expect(state.turnNumber).toBe(2);
  });

  it("더블로 더 굴린 것은 같은 차례라 턴 수가 늘지 않는다", () => {
    let state = createGame(["가", "나"]);
    state = roll(state, [3, 3]);
    state = roll(state, [1, 2]);
    state = endTurn(state);
    expect(state.currentPlayerIndex).toBe(1);
    expect(state.turnNumber).toBe(1);
  });

  it("주사위를 굴리기 전에는 차례를 넘길 수 없다", () => {
    const state = createGame(["가", "나"]);
    expect(endTurn(state)).toBe(state);
  });
});
