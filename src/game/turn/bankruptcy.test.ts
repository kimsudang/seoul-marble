// 작업 05: 땅 팔아 통행료 마련하기, 파산, 승리 테스트
// 칸 참고: 2 금천구(60, 통행료 12), 3 강북구(60), 5 따릉이(200), 38 강남구(260, 통행료 52), 39 롯데월드타워(400, 통행료 80)
import { describe, expect, it } from "vitest";
import { createGame } from "./createGame";
import {
  calculateTotalAssets,
  canBuyProperty,
  canEndTurn,
  canRoll,
  canSellProperty,
  gameReducer,
} from "./gameReducer";
import type { DicePair, GameState } from "./gameTypes";

function roll(state: GameState, dice: DicePair): GameState {
  return gameReducer(state, { type: "rollDice", dice });
}

function sell(state: GameState, cellIndex: number): GameState {
  return gameReducer(state, { type: "sellProperty", cellIndex });
}

function endTurn(state: GameState): GameState {
  return gameReducer(state, { type: "endTurn" });
}

function setPlayer(
  state: GameState,
  playerId: number,
  changes: { position?: number; cash?: number; isBankrupt?: boolean },
): GameState {
  return {
    ...state,
    players: state.players.map((player) =>
      player.id === playerId ? { ...player, ...changes } : player,
    ),
  };
}

function setOwner(
  state: GameState,
  cellIndex: number,
  ownerId: number,
): GameState {
  return {
    ...state,
    owners: state.owners.map((owner, index) =>
      index === cellIndex ? ownerId : owner,
    ),
  };
}

function cashOf(state: GameState, playerId: number): number {
  return state.players[playerId].cash;
}

/**
 * 0번 플레이어가 30번에서 [3,5]를 굴려 1번의 강남구(38, 통행료 52)에 도착하는 상황.
 * 0번은 현금 cash와 금천구(2)·강북구(3)를 가진다.
 */
function arriveAtGangnam(cash: number): GameState {
  let state = createGame(["가", "나", "다"]);
  state = setOwner(setOwner(setOwner(state, 38, 1), 2, 0), 3, 0);
  state = setPlayer(state, 0, { position: 30, cash });
  return roll(state, [3, 5]);
}

describe("총자산", () => {
  it("현금 + 가진 땅의 땅값 합계다", () => {
    let state = setOwner(setOwner(createGame(["가", "나"]), 2, 0), 5, 0);
    state = setPlayer(state, 0, { cash: 100 });
    expect(calculateTotalAssets(state, 0)).toBe(100 + 60 + 200);
    expect(calculateTotalAssets(state, 1)).toBe(1500);
  });
});

describe("땅 팔아 통행료 마련하기", () => {
  it("현금이 모자라도 땅을 팔면 낼 수 있으면, 아직 내지 않고 땅 파는 단계가 된다", () => {
    const state = arriveAtGangnam(10);
    expect(state.phase).toBe("sellingProperty");
    expect(state.pendingToll).toEqual({
      cellIndex: 38,
      payerId: 0,
      ownerId: 1,
      amount: 52,
    });
    // 빚으로 남기지 않는다: 현금을 먼저 내지 않는다
    expect(cashOf(state, 0)).toBe(10);
    expect(cashOf(state, 1)).toBe(1500);
    expect(state.lastToll).toBeNull();
  });

  it("땅 파는 중에는 굴리기·차례 넘기기·땅 사기를 할 수 없다", () => {
    const state = arriveAtGangnam(10);
    expect(canRoll(state)).toBe(false);
    expect(canEndTurn(state)).toBe(false);
    expect(canBuyProperty(state)).toBe(false);
    expect(roll(state, [1, 2])).toBe(state);
    expect(endTurn(state)).toBe(state);
  });

  it("땅을 팔면 땅값 전액을 받고 땅은 주인 없음이 된다. 모자라면 계속 판다", () => {
    // 통행료 80, 현금 0: 땅 하나(60)로는 모자라 두 번 팔아야 하는 상황
    let state = createGame(["가", "나"]);
    state = setOwner(setOwner(setOwner(state, 39, 1), 2, 0), 3, 0);
    state = setPlayer(state, 0, { position: 30, cash: 0 });
    state = roll(state, [4, 5]); // 39 롯데월드타워, 통행료 80
    expect(state.phase).toBe("sellingProperty");

    state = sell(state, 2);
    expect(cashOf(state, 0)).toBe(60);
    expect(state.owners[2]).toBeNull();
    expect(state.phase).toBe("sellingProperty");

    state = sell(state, 3);
    // 60 + 60 = 120 모였으므로 80을 내고 40이 남는다
    expect(cashOf(state, 0)).toBe(40);
    expect(cashOf(state, 1)).toBe(1580);
    expect(state.phase).toBe("moved");
    expect(state.pendingToll).toBeNull();
    expect(state.lastToll?.amount).toBe(80);
    expect(canEndTurn(state)).toBe(true);
  });

  it("현금이 모이면 자동으로 내고, 남은 돈은 내 것이다", () => {
    let state = sell(arriveAtGangnam(10), 2); // 10 + 60 = 70, 52를 내고 18
    expect(cashOf(state, 0)).toBe(18);
    expect(cashOf(state, 1)).toBe(1552);
    expect(state.owners[3]).toBe(0); // 팔지 않은 땅은 그대로
    state = endTurn(state);
    expect(state.currentPlayerIndex).toBe(1);
  });

  it("남의 땅·주인 없는 땅은 팔 수 없다", () => {
    const state = arriveAtGangnam(10);
    expect(canSellProperty(state, 38)).toBe(false);
    expect(canSellProperty(state, 5)).toBe(false);
    expect(sell(state, 38)).toBe(state);
    expect(sell(state, 5)).toBe(state);
  });

  it("통행료가 모자라지 않을 때는 땅을 팔 수 없다", () => {
    let state = setOwner(createGame(["가", "나"]), 2, 0);
    state = roll(state, [1, 2]);
    expect(canSellProperty(state, 2)).toBe(false);
    expect(sell(state, 2)).toBe(state);
  });

  it("더블로 도착했다면 통행료를 마련한 뒤 다시 굴릴 수 있다", () => {
    let state = createGame(["가", "나"]);
    state = setOwner(setOwner(state, 38, 1), 2, 0);
    state = setPlayer(state, 0, { position: 34, cash: 10 });
    state = roll(state, [2, 2]); // 38, 더블
    expect(state.phase).toBe("sellingProperty");
    state = sell(state, 2);
    expect(state.phase).toBe("moved");
    expect(canRoll(state)).toBe(true);
  });
});

describe("파산", () => {
  it("땅을 다 팔아도 모자라면 바로 파산하고, 남은 돈 전부가 받을 사람에게 간다", () => {
    let state = createGame(["가", "나", "다"]);
    state = setOwner(setOwner(state, 39, 1), 2, 0);
    state = setPlayer(state, 0, { position: 30, cash: 10 });
    state = roll(state, [4, 5]); // 39 롯데월드타워, 통행료 80. 가진 것은 10 + 60 = 70

    expect(state.players[0].isBankrupt).toBe(true);
    expect(cashOf(state, 0)).toBe(0);
    expect(cashOf(state, 1)).toBe(1570);
    expect(state.owners[2]).toBeNull();
    expect(state.lastBankruptcy).toEqual({
      playerId: 0,
      creditorId: 1,
      amountPaid: 70,
    });
    // 3명 중 1명만 탈락 → 게임은 계속, 다음 사람 차례
    expect(state.phase).toBe("awaitingRoll");
    expect(state.currentPlayerIndex).toBe(1);
    expect(state.winnerId).toBeNull();
  });

  it("현금과 땅값 합이 통행료와 똑같으면 파산하지 않고, 다 팔아 내면 0이 남는다", () => {
    // 29 서울타워(300, 통행료 60). 0번은 현금 0 + 강북구(60) = 60
    let state = createGame(["가", "나"]);
    state = setOwner(setOwner(state, 29, 1), 3, 0);
    state = setPlayer(state, 0, { position: 20, cash: 0 });
    state = roll(state, [4, 5]);
    expect(state.phase).toBe("sellingProperty");
    state = sell(state, 3);
    expect(state.players[0].isBankrupt).toBe(false);
    expect(cashOf(state, 0)).toBe(0);
    expect(cashOf(state, 1)).toBe(1560);
  });

  it("더블로 도착했다가 파산해도 차례가 끝난다", () => {
    let state = createGame(["가", "나", "다"]);
    state = setOwner(state, 38, 1);
    state = setPlayer(state, 0, { position: 34, cash: 10 });
    state = roll(state, [2, 2]);
    expect(state.players[0].isBankrupt).toBe(true);
    expect(state.currentPlayerIndex).toBe(1);
    expect(state.canRollAgain).toBe(false);
  });

  it("다음 사람이 차례를 넘기면 파산 안내 기록을 지운다", () => {
    let state = createGame(["가", "나", "다"]);
    state = setOwner(state, 38, 1);
    state = setPlayer(state, 0, { position: 30, cash: 10 });
    state = endTurn(roll(roll(state, [3, 5]), [1, 2]));
    expect(state.lastBankruptcy).toBeNull();
  });
});

describe("차례 건너뛰기", () => {
  it("탈락한 사람은 차례를 건너뛰고, 앞으로 돌아오면 턴이 1 늘어난다", () => {
    let state = setPlayer(createGame(["가", "나", "다"]), 1, {
      isBankrupt: true,
    });
    state = endTurn(roll(state, [1, 2]));
    expect(state.currentPlayerIndex).toBe(2);
    expect(state.turnNumber).toBe(1);
    state = endTurn(roll(state, [1, 2]));
    expect(state.currentPlayerIndex).toBe(0);
    expect(state.turnNumber).toBe(2);
  });

  it("첫 사람이 탈락했어도 앞으로 돌아오면 턴이 늘어난다", () => {
    let state = setPlayer(createGame(["가", "나", "다"]), 0, {
      isBankrupt: true,
    });
    state = { ...state, currentPlayerIndex: 2 };
    state = endTurn(roll(state, [1, 2]));
    expect(state.currentPlayerIndex).toBe(1);
    expect(state.turnNumber).toBe(2);
  });
});

describe("승리", () => {
  it("한 명만 남으면 게임이 끝나고 그 사람이 이긴다", () => {
    let state = createGame(["가", "나"]);
    state = setOwner(state, 38, 1);
    state = setPlayer(state, 0, { position: 30, cash: 10 });
    state = roll(state, [3, 5]);
    expect(state.phase).toBe("finished");
    expect(state.winnerId).toBe(1);
  });

  it("4명 중 2명이 탈락해도 게임은 계속된다", () => {
    let state = createGame(["가", "나", "다", "라"]);
    state = setPlayer(state, 1, { isBankrupt: true });
    state = setOwner(state, 38, 2);
    state = setPlayer(state, 0, { position: 30, cash: 10 });
    state = roll(state, [3, 5]);
    expect(state.phase).toBe("awaitingRoll");
    expect(state.currentPlayerIndex).toBe(2);
    expect(state.winnerId).toBeNull();
  });

  it("게임이 끝나면 어떤 행동도 받지 않는다", () => {
    let state = createGame(["가", "나"]);
    state = setOwner(state, 38, 1);
    state = setPlayer(state, 0, { position: 30, cash: 10 });
    state = roll(state, [3, 5]);
    expect(roll(state, [1, 2])).toBe(state);
    expect(endTurn(state)).toBe(state);
    expect(gameReducer(state, { type: "buyProperty" })).toBe(state);
    expect(sell(state, 38)).toBe(state);
  });
});
