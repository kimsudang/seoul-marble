// 게임 진행자: 지금 상태와 행동을 받아 다음 상태를 돌려준다.
// [결정] 순수 함수다. 같은 입력이면 항상 같은 결과가 나오고, 받은 state를 직접 고치지 않고 새 객체를 만든다.
//        React의 useReducer가 이 방식을 요구하고, 테스트도 쉬워진다. (docs/plan/03-주사위와-이동.md 4-1)
// [결정] 지금 단계에서 받을 수 없는 행동은 상태를 바꾸지 않고 그대로 돌려준다. (4-3)
//        화면 버튼을 잘못 눌러도 규칙이 깨지지 않게 하기 위해서다.

import { BOARD } from "../board/board";
import { isProperty } from "../board/cellTypes";
import { calculateToll, SALARY } from "../board/economy";
import { isDouble, isValidDice } from "./dice";
import type {
  DicePair,
  GameAction,
  GameState,
  MoveResult,
  Player,
  TollPayment,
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
    case "buyProperty":
      return handleBuyProperty(state);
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

/**
 * 지금 서 있는 땅을 살 수 있는지.
 * 도착한 뒤(moved)이고, 살 수 있는 칸이고, 주인이 없고, 돈이 땅값 이상일 때만 true. (docs/결정사항.md G08)
 */
export function canBuyProperty(state: GameState): boolean {
  if (state.phase !== "moved") {
    return false;
  }
  const player = state.players[state.currentPlayerIndex];
  const cell = BOARD[player.position];
  if (!isProperty(cell) || state.owners[player.position] !== null) {
    return false;
  }
  return player.cash >= cell.price;
}

/** 플레이어가 가진 땅의 칸 번호 목록 (판 순서대로) */
export function propertiesOwnedBy(
  state: GameState,
  playerId: number,
): number[] {
  const cellIndexes: number[] = [];
  state.owners.forEach((ownerId, cellIndex) => {
    if (ownerId === playerId) {
      cellIndexes.push(cellIndex);
    }
  });
  return cellIndexes;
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
      lastToll: null,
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
  const movedState: GameState = {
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
    lastToll: null,
  };

  // 4. 도착한 칸이 남의 땅이면 통행료를 낸다.
  return payTollIfNeeded(movedState);
}

/**
 * 현재 플레이어가 남의 땅에 서 있으면 주인에게 통행료를 옮긴다.
 * [결정] 도착하면 자동으로 낸다. 고를 것이 없는 일이라 버튼을 누르게 하지 않는다. (작업 04 D-1)
 * [미정] 돈이 모자라도 전액을 내고 현금이 0 아래로 내려가게 둔다. 파산 처리는 작업 05에서 정한다. (작업 04 D-2, G06)
 */
function payTollIfNeeded(state: GameState): GameState {
  const payer = state.players[state.currentPlayerIndex];
  const cell = BOARD[payer.position];
  const ownerId = state.owners[payer.position];

  // 살 수 없는 칸, 주인 없는 땅, 내 땅이면 낼 것이 없다.
  if (!isProperty(cell) || ownerId === null || ownerId === payer.id) {
    return state;
  }

  const owner = findPlayer(state.players, ownerId);
  const amount = calculateToll(cell.price);
  const toll: TollPayment = {
    cellIndex: payer.position,
    payerId: payer.id,
    ownerId,
    amount,
  };

  // 1. 내는 사람의 돈을 줄이고 2. 주인의 돈을 늘린다.
  const afterPayer = updatePlayer(state.players, {
    ...payer,
    cash: payer.cash - amount,
  });
  const afterOwner = updatePlayer(afterPayer, {
    ...owner,
    cash: owner.cash + amount,
  });
  return { ...state, players: afterOwner, lastToll: toll };
}

function handleBuyProperty(state: GameState): GameState {
  if (!canBuyProperty(state)) {
    return state;
  }
  const player = state.players[state.currentPlayerIndex];
  const cell = BOARD[player.position];
  // canBuyProperty가 이미 확인했지만, TypeScript에게 price가 있는 칸임을 알려주려고 한 번 더 확인한다.
  if (!isProperty(cell)) {
    return state;
  }

  const owners = state.owners.map((ownerId, cellIndex) =>
    cellIndex === player.position ? player.id : ownerId,
  );
  return {
    ...state,
    players: updatePlayer(state.players, {
      ...player,
      cash: player.cash - cell.price,
    }),
    owners,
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
    lastToll: null,
  };
}

/** id로 플레이어를 찾는다. 없으면 코드의 실수이므로 오류를 던진다. */
function findPlayer(players: readonly Player[], playerId: number): Player {
  const player = players.find((candidate) => candidate.id === playerId);
  if (player === undefined) {
    throw new Error(`플레이어 ${playerId}를 찾을 수 없습니다.`);
  }
  return player;
}

/** players 배열에서 같은 id의 플레이어만 바꾼 새 배열을 만든다. */
function updatePlayer(players: readonly Player[], changed: Player): Player[] {
  return players.map((player) => (player.id === changed.id ? changed : player));
}
