// 판 화면 확인용 예시 상태.
// [주의] 작업 06 임시 파일이다. 작업 07에서 실제 게임(useReducer)으로 바꾸면 지운다.
// [결정] 상태를 손으로 만들지 않고 진짜 gameReducer로 몇 차례 진행해서 만든다. 규칙에 맞지 않는 상태가 나올 수 없게.

import { createGame } from "../game/turn/createGame";
import { gameReducer } from "../game/turn/gameReducer";
import type { DicePair, GameState } from "../game/turn/gameTypes";

/** 한 사람의 차례: 굴리고, 사라고 하면 사고, 넘긴다. */
function playTurn(
  state: GameState,
  dice: DicePair,
  shouldBuy: boolean,
): GameState {
  let next = gameReducer(state, { type: "rollDice", dice });
  if (shouldBuy) {
    next = gameReducer(next, { type: "buyProperty" });
  }
  return gameReducer(next, { type: "endTurn" });
}

export function createSampleGameState(): GameState {
  let state = createGame([
    "플레이어 1",
    "플레이어 2",
    "플레이어 3",
    "플레이어 4",
  ]);
  // [주의] 더블(같은 눈)을 넣으면 한 번 더 굴려야 해서 endTurn이 무시된다. 예시에서는 더블을 쓰지 않는다.
  // 1턴: 1 → 3 강북구 구입, 2 → 5 따릉이 구입, 3 → 9 경복궁 구입, 4 → 3 (1의 땅, 통행료)
  state = playTurn(state, [1, 2], true);
  state = playTurn(state, [2, 3], true);
  state = playTurn(state, [4, 5], true);
  state = playTurn(state, [1, 2], false);
  // 2턴: 1 → 9 (3의 땅), 2 → 13 구입, 3 → 20 발전기금, 4 → 12 구입
  state = playTurn(state, [2, 4], false);
  state = playTurn(state, [3, 5], true);
  state = playTurn(state, [5, 6], false);
  state = playTurn(state, [4, 5], true);
  // 3턴: 1 → 13 (2의 땅). 2와 같은 칸에 말 두 개가 선다.
  state = playTurn(state, [1, 3], false);
  return state;
}
