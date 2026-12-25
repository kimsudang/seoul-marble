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
  Bankruptcy,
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
    case "sellProperty":
      return handleSellProperty(state, action.cellIndex);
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

/** 통행료를 마련하려고 이 칸을 팔 수 있는지. 땅을 파는 중이고, 내 땅일 때만 true. */
export function canSellProperty(state: GameState, cellIndex: number): boolean {
  if (state.phase !== "sellingProperty") {
    return false;
  }
  const player = state.players[state.currentPlayerIndex];
  return state.owners[cellIndex] === player.id;
}

/**
 * 총자산 = 현금 + 가진 땅의 땅값 합계. (docs/결정사항.md G07)
 * 땅을 땅값 전액에 팔 수 있으므로, "땅을 다 팔면 모을 수 있는 돈"과 같다.
 */
export function calculateTotalAssets(
  state: GameState,
  playerId: number,
): number {
  const player = findPlayer(state.players, playerId);
  let total = player.cash;
  for (const cellIndex of propertiesOwnedBy(state, playerId)) {
    total += priceOf(cellIndex);
  }
  return total;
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
      lastPurchaseCellIndex: null,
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
    lastPurchaseCellIndex: null,
  };

  // 4. 도착한 칸이 남의 땅이면 통행료를 낸다.
  return payTollIfNeeded(movedState);
}

/**
 * 현재 플레이어가 남의 땅에 서 있으면 통행료를 처리한다.
 * [결정] 도착하면 자동으로 낸다. 고를 것이 없는 일이라 버튼을 누르게 하지 않는다. (작업 04 D-1)
 * 현금이 모자라면 (docs/결정사항.md G06)
 * - 땅을 다 팔면 낼 수 있다 → 땅을 파는 단계로 (sellingProperty)
 * - 땅을 다 팔아도 못 낸다 → 바로 파산
 *   [결정] 땅값 전액에 팔기 때문에 미리 정확히 계산된다. 결과가 같은데 하나씩 팔게 하면 클릭만 늘어난다. (작업 05 D-1)
 */
function payTollIfNeeded(state: GameState): GameState {
  const payer = state.players[state.currentPlayerIndex];
  const cell = BOARD[payer.position];
  const ownerId = state.owners[payer.position];

  // 살 수 없는 칸, 주인 없는 땅, 내 땅이면 낼 것이 없다.
  if (!isProperty(cell) || ownerId === null || ownerId === payer.id) {
    return state;
  }

  const toll: TollPayment = {
    cellIndex: payer.position,
    payerId: payer.id,
    ownerId,
    amount: calculateToll(cell.price),
  };

  if (payer.cash >= toll.amount) {
    return transferToll(state, toll);
  }
  if (calculateTotalAssets(state, payer.id) >= toll.amount) {
    return { ...state, phase: "sellingProperty", pendingToll: toll };
  }
  return declareBankruptcy(state, toll);
}

/** 통행료를 내는 사람에게서 주인에게 옮기고, 낸 기록을 남긴다. */
function transferToll(state: GameState, toll: TollPayment): GameState {
  const payer = findPlayer(state.players, toll.payerId);
  const owner = findPlayer(state.players, toll.ownerId);

  // 1. 내는 사람의 돈을 줄이고 2. 주인의 돈을 늘린다.
  const afterPayer = updatePlayer(state.players, {
    ...payer,
    cash: payer.cash - toll.amount,
  });
  const afterOwner = updatePlayer(afterPayer, {
    ...owner,
    cash: owner.cash + toll.amount,
  });
  return { ...state, players: afterOwner, lastToll: toll };
}

/**
 * 땅 하나를 은행에 팔고, 현금이 통행료만큼 모이면 바로 낸다.
 * [결정] 다 모이면 따로 "내기" 버튼 없이 자동으로 내고 도착 단계(moved)로 돌아간다. (작업 05 D-4)
 *        더블이었다면 canRollAgain이 그대로 남아 있어 다시 굴릴 수 있다.
 */
function handleSellProperty(state: GameState, cellIndex: number): GameState {
  if (!canSellProperty(state, cellIndex) || state.pendingToll === null) {
    return state;
  }
  const seller = state.players[state.currentPlayerIndex];

  // 1. 땅값 전액을 받고 땅은 주인 없음으로 (docs/결정사항.md G06)
  const afterSale: GameState = {
    ...state,
    players: updatePlayer(state.players, {
      ...seller,
      cash: seller.cash + priceOf(cellIndex),
    }),
    owners: releaseCell(state.owners, cellIndex),
  };

  // 2. 아직 모자라면 계속 판다.
  const sellerAfterSale = afterSale.players[state.currentPlayerIndex];
  if (sellerAfterSale.cash < state.pendingToll.amount) {
    return afterSale;
  }

  // 3. 모였으면 통행료를 내고 도착 단계로 돌아간다.
  const afterPayment = transferToll(afterSale, state.pendingToll);
  return { ...afterPayment, phase: "moved", pendingToll: null };
}

/**
 * 땅을 다 팔아도 통행료를 못 낼 때 파산시킨다. (docs/결정사항.md G06)
 * 1. 가진 땅을 모두 은행에 판 돈 + 현금을 전부 통행료를 받을 사람에게 준다.
 * 2. 가진 땅은 모두 주인 없음으로 돌아간다.
 * 3. 탈락 표시를 한다.
 * 4. 한 명만 남으면 게임 끝, 아니면 다음 사람 차례 (더블이었어도 차례가 끝난다)
 */
function declareBankruptcy(state: GameState, toll: TollPayment): GameState {
  const bankrupt = findPlayer(state.players, toll.payerId);
  const creditor = findPlayer(state.players, toll.ownerId);
  const amountPaid = calculateTotalAssets(state, bankrupt.id);

  // 1. 남은 돈 전부를 받을 사람에게
  const afterBankrupt = updatePlayer(state.players, {
    ...bankrupt,
    cash: 0,
    isBankrupt: true,
    eliminatedOrder: countEliminated(state.players) + 1,
  });
  const afterCreditor = updatePlayer(afterBankrupt, {
    ...creditor,
    cash: creditor.cash + amountPaid,
  });

  // 2. 가진 땅은 모두 주인 없음으로
  const owners = state.owners.map((ownerId) =>
    ownerId === bankrupt.id ? null : ownerId,
  );

  const bankruptcy: Bankruptcy = {
    playerId: bankrupt.id,
    creditorId: creditor.id,
    amountPaid,
  };
  const afterBankruptcy: GameState = {
    ...state,
    players: afterCreditor,
    owners,
    pendingToll: null,
  };

  // 4. 한 명만 남았으면 게임 끝
  const survivors = afterCreditor.filter((player) => !player.isBankrupt);
  if (survivors.length === 1) {
    return {
      ...afterBankruptcy,
      phase: "finished",
      canRollAgain: false,
      lastBankruptcy: bankruptcy,
      winnerId: survivors[0].id,
    };
  }
  return {
    ...advanceToNextPlayer(afterBankruptcy),
    lastBankruptcy: bankruptcy,
  };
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
    lastPurchaseCellIndex: player.position,
  };
}

function handleEndTurn(state: GameState): GameState {
  if (!canEndTurn(state)) {
    return state;
  }
  return { ...advanceToNextPlayer(state), lastBankruptcy: null };
}

/**
 * 다음 살아있는 사람에게 차례를 넘긴다. 탈락한 사람은 건너뛴다.
 * 배열 끝을 지나 앞으로 돌아오면 전원이 한 번씩 마친 것이므로 턴이 1 늘어난다. (G04a)
 * [주의] 살아있는 사람이 2명 이상일 때만 부른다. (1명이면 게임이 끝나 있어야 한다)
 */
function advanceToNextPlayer(state: GameState): GameState {
  const playerCount = state.players.length;
  let nextIndex = state.currentPlayerIndex;
  let completedRound = false;
  do {
    nextIndex = (nextIndex + 1) % playerCount;
    if (nextIndex === 0) {
      completedRound = true;
    }
  } while (state.players[nextIndex].isBankrupt);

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
    lastPurchaseCellIndex: null,
  };
}

/** 지금까지 탈락한 사람 수 */
function countEliminated(players: readonly Player[]): number {
  return players.filter((player) => player.isBankrupt).length;
}

/** 살 수 있는 칸의 땅값. 살 수 없는 칸이면 코드의 실수이므로 오류를 던진다. */
function priceOf(cellIndex: number): number {
  const cell = BOARD[cellIndex];
  if (!isProperty(cell)) {
    throw new Error(`${cellIndex}번 칸은 땅이 아닙니다.`);
  }
  return cell.price;
}

/** 한 칸의 주인을 없앤 새 주인 목록 */
function releaseCell(
  owners: readonly (number | null)[],
  cellIndex: number,
): (number | null)[] {
  return owners.map((ownerId, index) => (index === cellIndex ? null : ownerId));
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
