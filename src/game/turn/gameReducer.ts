// 게임 진행자: 지금 상태와 행동을 받아 다음 상태를 돌려준다.
// [결정] 순수 함수다. 같은 입력이면 항상 같은 결과가 나오고, 받은 state를 직접 고치지 않고 새 객체를 만든다.
//        React의 useReducer가 이 방식을 요구하고, 테스트도 쉬워진다. (docs/plan/03-주사위와-이동.md 4-1)
// [결정] 지금 단계에서 받을 수 없는 행동은 상태를 바꾸지 않고 그대로 돌려준다. (4-3)
//        화면 버튼을 잘못 눌러도 규칙이 깨지지 않게 하기 위해서다.

import { BOARD } from "../board/board";
import { SALARY } from "../board/economy";
import { isDouble, isValidDice } from "./dice";
import type {
  DicePair,
  GameAction,
  GameState,
  MoveResult,
  Player,
} from "./gameTypes";
import { stepForward } from "./movement";

/** 연속으로 이만큼 더블이 나오면 무인도로 보낸다. (docs/결정사항.md G05) */
export const DOUBLES_TO_DESERT_ISLAND = 3;

/** 무인도 칸 번호. 판 데이터에서 찾는다. (번호를 여기 또 적으면 판 배치를 바꿀 때 어긋날 수 있음) */
export const DESERT_ISLAND_POSITION = BOARD.findIndex(
  (cell) => cell.kind === "desertIsland",
);

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "rollDice":
      return handleRollDice(state, action.dice);
    case "endTurn":
      return handleEndTurn(state);
  }
}

/** 지금 주사위를 굴릴 수 있는지 */
export function canRoll(state: GameState): boolean {
  return (
    state.phase === "awaitingRoll" ||
    (state.phase === "moved" && state.canRollAgain)
  );
}

/** 지금 차례를 넘길 수 있는지. 더블로 한 번 더 굴려야 할 때는 넘길 수 없다. */
export function canEndTurn(state: GameState): boolean {
  return state.phase === "moved" && !state.canRollAgain;
}

function handleRollDice(state: GameState, dice: DicePair): GameState {
  if (!canRoll(state)) {
    return state;
  }
  // [주의] 주사위 값이 이상하면 코드의 실수다. 조용히 넘어가지 않고 오류를 던진다.
  if (!isValidDice(dice)) {
    throw new Error(
      `주사위 눈은 1~6 정수여야 합니다. (받은 값: ${dice.join(", ")})`,
    );
  }

  const player = state.players[state.currentPlayerIndex];
  const rolledDouble = isDouble(dice);
  const doublesThisTurn = rolledDouble
    ? state.doublesThisTurn + 1
    : state.doublesThisTurn;

  // 1. 연속 3번째 더블: 이동하지 않고 무인도로 보낸다. 월급은 없다. (작업 03 D-2)
  if (rolledDouble && doublesThisTurn >= DOUBLES_TO_DESERT_ISLAND) {
    const move: MoveResult = {
      from: player.position,
      to: DESERT_ISLAND_POSITION,
      receivedSalary: false,
      sentToDesertIsland: true,
    };
    return {
      ...state,
      players: updatePlayer(state.players, {
        ...player,
        position: DESERT_ISLAND_POSITION,
      }),
      phase: "moved",
      doublesThisTurn,
      canRollAgain: false,
      lastRoll: dice,
      lastMove: move,
    };
  }

  // 2. 눈의 합만큼 이동하고, 시작칸을 지나면 월급을 받는다.
  const step = stepForward(player.position, dice[0] + dice[1]);
  const cash = step.passedStart ? player.cash + SALARY : player.cash;
  const move: MoveResult = {
    from: player.position,
    to: step.to,
    receivedSalary: step.passedStart,
    sentToDesertIsland: false,
  };

  // 3. 더블이면 같은 사람이 한 번 더 굴릴 수 있다.
  return {
    ...state,
    players: updatePlayer(state.players, {
      ...player,
      position: step.to,
      cash,
    }),
    phase: "moved",
    doublesThisTurn,
    canRollAgain: rolledDouble,
    lastRoll: dice,
    lastMove: move,
  };
}

function handleEndTurn(state: GameState): GameState {
  if (!canEndTurn(state)) {
    return state;
  }

  // 마지막 사람 다음은 첫 사람이고, 이때 전원이 한 번씩 마쳤으므로 턴이 1 늘어난다. (G04a)
  const nextIndex = (state.currentPlayerIndex + 1) % state.players.length;
  const completedRound = nextIndex === 0;

  return {
    ...state,
    currentPlayerIndex: nextIndex,
    turnNumber: completedRound ? state.turnNumber + 1 : state.turnNumber,
    phase: "awaitingRoll",
    doublesThisTurn: 0,
    canRollAgain: false,
    lastRoll: null,
    lastMove: null,
  };
}

/** players 배열에서 같은 id의 플레이어만 바꾼 새 배열을 만든다. */
function updatePlayer(players: readonly Player[], changed: Player): Player[] {
  return players.map((player) => (player.id === changed.id ? changed : player));
}
