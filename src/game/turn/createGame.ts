// 플레이어 이름으로 게임 시작 상태를 만든다.

import { BOARD_SIZE } from "../board/board";
import { STARTING_CASH } from "../board/economy";
import type { GameState } from "./gameTypes";

/** 플레이 인원 (docs/결정사항.md 인원) */
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;

/** 시작칸 번호 */
export const START_POSITION = 0;

/**
 * 게임 시작 상태를 만든다. 모두 시작칸에서 시작 자금을 들고 출발하고, 첫 번째 사람부터 굴린다.
 * [주의] 인원이 2~4명이 아니면 오류를 던진다. 설정 화면(작업 08)이 이 범위 안에서만 고르게 해야 한다.
 */
export function createGame(playerNames: readonly string[]): GameState {
  if (playerNames.length < MIN_PLAYERS || playerNames.length > MAX_PLAYERS) {
    throw new Error(
      `플레이어는 ${MIN_PLAYERS}~${MAX_PLAYERS}명이어야 합니다. (지금 ${playerNames.length}명)`,
    );
  }

  return {
    players: playerNames.map((name, index) => ({
      id: index,
      name,
      position: START_POSITION,
      cash: STARTING_CASH,
      isBankrupt: false,
      eliminatedOrder: null,
    })),
    currentPlayerIndex: 0,
    turnNumber: 1,
    phase: "awaitingRoll",
    doublesThisTurn: 0,
    canRollAgain: false,
    lastRoll: null,
    lastMove: null,
    owners: Array.from({ length: BOARD_SIZE }, () => null),
    lastToll: null,
    lastPurchaseCellIndex: null,
    pendingToll: null,
    lastBankruptcy: null,
    winnerId: null,
  };
}
