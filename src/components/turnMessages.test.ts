// 안내 문구 테스트. 상태는 진짜 gameReducer로 진행해 만든다.
import { describe, expect, it } from "vitest";
import { createGame } from "../game/turn/createGame";
import { gameReducer } from "../game/turn/gameReducer";
import type { DicePair, GameState } from "../game/turn/gameTypes";
import { describeTurn, withObjectParticle } from "./turnMessages";

function roll(state: GameState, dice: DicePair): GameState {
  return gameReducer(state, { type: "rollDice", dice });
}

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

describe("describeTurn", () => {
  it("주사위를 기다릴 때는 누구 차례인지", () => {
    expect(describeTurn(createGame(["철수", "영희"]))).toEqual([
      "철수님 차례예요.",
    ]);
  });

  it("주인 없는 땅에 도착하면 살지 묻는다", () => {
    const state = roll(createGame(["철수", "영희"]), [1, 2]);
    expect(describeTurn(state)).toEqual([
      "강북구에 도착했어요.",
      "강북구를 60만에 살까요?",
    ]);
  });

  it("산 뒤에는 샀다고 알린다", () => {
    const state = gameReducer(roll(createGame(["철수", "영희"]), [1, 2]), {
      type: "buyProperty",
    });
    expect(describeTurn(state)).toContain("강북구를 60만에 샀어요.");
  });

  it("돈이 모자라면 살 수 없다고 알린다", () => {
    const state = roll(
      setPlayer(createGame(["철수", "영희"]), 0, { cash: 10 }),
      [1, 2],
    );
    expect(describeTurn(state)).toContain("땅값 60만이 모자라 살 수 없어요.");
  });

  it("월급과 통행료를 알린다", () => {
    let state = setOwner(createGame(["철수", "영희"]), 3, 1);
    state = roll(setPlayer(state, 0, { position: 36 }), [3, 4]);
    expect(describeTurn(state)).toEqual([
      "강북구에 도착했어요.",
      "시작칸을 지나 월급 200만을 받았어요.",
      "영희님에게 통행료 12만을 냈어요.",
    ]);
  });

  it("내 땅에 도착하면 내 땅이라고 알린다", () => {
    const state = roll(setOwner(createGame(["철수", "영희"]), 3, 0), [1, 2]);
    expect(describeTurn(state)).toContain("내 땅이에요.");
  });

  it("더블이면 한 번 더 굴리라고 알린다", () => {
    const state = roll(createGame(["철수", "영희"]), [1, 1]);
    expect(describeTurn(state)).toContain("더블! 한 번 더 굴리세요.");
  });

  it("3번째 더블이면 무인도로 갔다고 알린다", () => {
    let state = createGame(["철수", "영희"]);
    state = roll(roll(roll(state, [1, 1]), [2, 2]), [3, 3]);
    expect(describeTurn(state)).toEqual(["더블이 세 번 나와 무인도로 갔어요."]);
  });

  it("땅 팔기 중에는 모자란 금액과 할 일을 알린다", () => {
    let state = setOwner(setOwner(createGame(["철수", "영희"]), 38, 1), 3, 0);
    state = roll(setPlayer(state, 0, { position: 30, cash: 10 }), [3, 5]);
    expect(describeTurn(state)).toEqual([
      "강남구에 도착했어요.",
      "통행료 52만을 내기에 현금(10만)이 모자라요. 팔 땅을 고르세요.",
    ]);
  });

  it("파산하면 파산 소식과 다음 사람 차례를 알린다", () => {
    let state = setOwner(createGame(["철수", "영희", "민수"]), 38, 1);
    state = roll(setPlayer(state, 0, { position: 30, cash: 10 }), [3, 5]);
    expect(describeTurn(state)).toEqual([
      "철수님이 파산했어요. 남은 10만은 영희님에게 넘어갔어요.",
      "영희님 차례예요.",
    ]);
  });

  it("게임이 끝나면 승자를 알린다", () => {
    let state = setOwner(createGame(["철수", "영희"]), 38, 1);
    state = roll(setPlayer(state, 0, { position: 30, cash: 10 }), [3, 5]);
    expect(describeTurn(state)).toEqual([
      "철수님이 파산했어요. 남은 10만은 영희님에게 넘어갔어요.",
      "영희님 승리!",
    ]);
  });
});

describe("withObjectParticle", () => {
  it("받침이 있으면 을, 없으면 를", () => {
    expect(withObjectParticle("강북구")).toBe("강북구를");
    expect(withObjectParticle("경복궁")).toBe("경복궁을");
    expect(withObjectParticle("서울타워")).toBe("서울타워를");
    expect(withObjectParticle("광화문광장")).toBe("광화문광장을");
  });

  it("한글이 아니면 을(를)", () => {
    expect(withObjectParticle("N서울")).toBe("N서울을");
    expect(withObjectParticle("ABC")).toBe("ABC을(를)");
  });
});
