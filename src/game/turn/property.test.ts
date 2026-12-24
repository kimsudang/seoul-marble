// 작업 04: 땅 사기와 통행료 테스트
// 칸 참고: 2 금천구(60), 3 강북구(60), 5 따릉이(200), 6 구로구(80), 7 카드, 38 강남구(260), 10 무인도
import { describe, expect, it } from "vitest";
import { createGame } from "./createGame";
import { canBuyProperty, gameReducer, propertiesOwnedBy } from "./gameReducer";
import type { DicePair, GameState } from "./gameTypes";

function roll(state: GameState, dice: DicePair): GameState {
  return gameReducer(state, { type: "rollDice", dice });
}

function buy(state: GameState): GameState {
  return gameReducer(state, { type: "buyProperty" });
}

function endTurn(state: GameState): GameState {
  return gameReducer(state, { type: "endTurn" });
}

/** 테스트용: 플레이어 위치·돈을 바꾼다 */
function setPlayer(
  state: GameState,
  playerId: number,
  changes: { position?: number; cash?: number },
): GameState {
  return {
    ...state,
    players: state.players.map((player) =>
      player.id === playerId ? { ...player, ...changes } : player,
    ),
  };
}

/** 테스트용: 칸 주인을 정한다 */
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

describe("주인 없는 땅 사기", () => {
  it("주인 없는 땅에 도착하면 살 수 있고, 사면 돈이 줄고 주인이 된다", () => {
    let state = roll(createGame(["가", "나"]), [1, 2]); // 3 강북구
    expect(canBuyProperty(state)).toBe(true);
    state = buy(state);
    expect(cashOf(state, 0)).toBe(1440);
    expect(state.owners[3]).toBe(0);
    expect(canBuyProperty(state)).toBe(false);
  });

  it("한 번 산 땅은 다시 살 수 없다 (두 번 보내도 한 번만 산다)", () => {
    const state = buy(buy(roll(createGame(["가", "나"]), [1, 2])));
    expect(cashOf(state, 0)).toBe(1440);
  });

  it("돈이 땅값과 똑같으면 살 수 있다", () => {
    let state = setPlayer(createGame(["가", "나"]), 0, { cash: 60 });
    state = buy(roll(state, [1, 2]));
    expect(cashOf(state, 0)).toBe(0);
    expect(state.owners[3]).toBe(0);
  });

  it("돈이 모자라면 살 수 없다", () => {
    const before = roll(
      setPlayer(createGame(["가", "나"]), 0, { cash: 59 }),
      [1, 2],
    );
    expect(canBuyProperty(before)).toBe(false);
    expect(buy(before)).toBe(before);
  });

  it("사지 않고 차례를 넘기면 그냥 넘어간다", () => {
    const state = endTurn(roll(createGame(["가", "나"]), [1, 2]));
    expect(state.owners[3]).toBeNull();
    expect(cashOf(state, 0)).toBe(1500);
  });

  it("탈것과 랜드마크도 자치구처럼 살 수 있다", () => {
    const state = buy(roll(createGame(["가", "나"]), [2, 3])); // 5 따릉이
    expect(state.owners[5]).toBe(0);
    expect(cashOf(state, 0)).toBe(1300);
  });

  it("주사위를 굴리기 전에는 살 수 없다", () => {
    const state = setPlayer(createGame(["가", "나"]), 0, { position: 3 });
    expect(canBuyProperty(state)).toBe(false);
    expect(buy(state)).toBe(state);
  });
});

describe("살 수 없는 칸", () => {
  it("카드칸·시작칸에서는 살 수 없고 돈도 그대로다", () => {
    const onCard = roll(createGame(["가", "나"]), [3, 4]); // 7 카드
    expect(canBuyProperty(onCard)).toBe(false);
    expect(cashOf(onCard, 0)).toBe(1500);

    const onStart = roll(
      setPlayer(createGame(["가", "나"]), 0, { position: 33 }),
      [3, 4],
    ); // 0 시작
    expect(canBuyProperty(onStart)).toBe(false);
    expect(cashOf(onStart, 0)).toBe(1700); // 월급만
  });

  it("내 땅에 도착하면 통행료도 없고 다시 살 수도 없다", () => {
    const state = roll(setOwner(createGame(["가", "나"]), 3, 0), [1, 2]);
    expect(canBuyProperty(state)).toBe(false);
    expect(cashOf(state, 0)).toBe(1500);
    expect(state.lastToll).toBeNull();
  });
});

describe("통행료", () => {
  it("남의 땅에 도착하면 주인에게 통행료(땅값의 20%)를 자동으로 낸다", () => {
    let state = setOwner(createGame(["가", "나"]), 38, 1);
    state = setPlayer(state, 0, { position: 30 });
    state = roll(state, [3, 5]); // 38 강남구, 통행료 52
    expect(cashOf(state, 0)).toBe(1448);
    expect(cashOf(state, 1)).toBe(1552);
    expect(state.lastToll).toEqual({
      cellIndex: 38,
      payerId: 0,
      ownerId: 1,
      amount: 52,
    });
    expect(canBuyProperty(state)).toBe(false);
  });

  it("더블로 남의 땅에 두 번 도착하면 두 번 낸다", () => {
    let state = setOwner(setOwner(createGame(["가", "나"]), 2, 1), 6, 1);
    state = roll(state, [1, 1]); // 2 금천구: 12
    state = roll(state, [2, 2]); // 6 구로구: 16
    expect(cashOf(state, 0)).toBe(1500 - 12 - 16);
    expect(cashOf(state, 1)).toBe(1500 + 12 + 16);
  });

  it("시작칸을 지나 남의 땅에 도착하면 월급과 통행료가 함께 처리된다", () => {
    let state = setOwner(createGame(["가", "나"]), 3, 1);
    state = setPlayer(state, 0, { position: 36 });
    state = roll(state, [3, 4]); // 0 지나 3 강북구
    expect(cashOf(state, 0)).toBe(1500 + 200 - 12);
  });

  it("3번째 더블로 무인도에 보내지면 도착 칸 처리가 없다", () => {
    let state = setOwner(createGame(["가", "나"]), 38, 1);
    state = setPlayer(state, 0, { position: 20 });
    state = roll(state, [1, 1]); // 22
    state = roll(state, [2, 2]); // 26
    state = roll(state, [6, 6]); // 38로 가지 않고 무인도
    expect(state.players[0].position).toBe(10);
    expect(state.lastToll).toBeNull();
    expect(cashOf(state, 1)).toBe(1500);
  });

  it("현금도 땅도 없어 통행료를 못 내면 파산한다 (작업 05에서 규칙 변경, 자세한 테스트는 bankruptcy.test.ts)", () => {
    let state = setOwner(createGame(["가", "나"]), 38, 1);
    state = setPlayer(state, 0, { position: 30, cash: 10 });
    state = roll(state, [3, 5]);
    expect(state.players[0].isBankrupt).toBe(true);
    expect(cashOf(state, 1)).toBe(1510);
  });
});

describe("더블과 땅 사기", () => {
  it("더블로 도착한 땅을 사고 나서 다시 굴릴 수 있다", () => {
    let state = buy(roll(createGame(["가", "나"]), [1, 1])); // 2 금천구 구입
    expect(state.owners[2]).toBe(0);
    state = roll(state, [1, 2]); // 5 따릉이
    expect(state.players[0].position).toBe(5);
    expect(canBuyProperty(state)).toBe(true);
  });

  it("사지 않고 다시 굴리면 그 땅은 넘어간다", () => {
    const state = roll(roll(createGame(["가", "나"]), [1, 1]), [1, 2]);
    expect(state.owners[2]).toBeNull();
  });
});

describe("propertiesOwnedBy", () => {
  it("플레이어가 가진 땅의 칸 번호를 판 순서대로 돌려준다", () => {
    let state = createGame(["가", "나"]);
    state = setOwner(setOwner(setOwner(state, 38, 1), 3, 1), 5, 0);
    expect(propertiesOwnedBy(state, 1)).toEqual([3, 38]);
    expect(propertiesOwnedBy(state, 0)).toEqual([5]);
  });
});

describe("산 땅 기록 (화면 안내용)", () => {
  it("사면 산 칸 번호가 남고, 다시 굴리거나 차례가 바뀌면 지워진다", () => {
    let state = buy(roll(createGame(["가", "나"]), [1, 1])); // 2 금천구
    expect(state.lastPurchaseCellIndex).toBe(2);
    state = roll(state, [1, 2]);
    expect(state.lastPurchaseCellIndex).toBeNull();
    state = endTurn(state);
    expect(state.lastPurchaseCellIndex).toBeNull();
  });
});
