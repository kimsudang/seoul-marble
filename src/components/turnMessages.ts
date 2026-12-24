// 판 가운데에 보일 안내 문구. 게임 상태를 읽어 문장 목록을 만든다. React 없는 순수 함수라 테스트가 쉽다.
// [결정] 문구를 컴포넌트 안에서 만들지 않고 따로 뺀다. 상황이 많아(월급, 통행료, 무인도, 땅 팔기, 파산…) 테스트로 확인하기 위해서다.

import { BOARD } from "../game/board/board";
import { isProperty } from "../game/board/cellTypes";
import { SALARY } from "../game/board/economy";
import { canBuyProperty } from "../game/turn/gameReducer";
import type { GameState } from "../game/turn/gameTypes";

/** 지금 상태를 설명하는 문장들. 위에서부터 차례로 보여준다. */
export function describeTurn(state: GameState): string[] {
  const lines: string[] = [];
  const nameOf = (playerId: number) => state.players[playerId].name;
  const current = state.players[state.currentPlayerIndex];

  // 1. 바로 앞에서 일어난 파산 (다음 사람 차례로 넘어온 직후에도 보인다)
  if (state.lastBankruptcy !== null) {
    const { playerId, creditorId, amountPaid } = state.lastBankruptcy;
    lines.push(
      `${nameOf(playerId)}님이 파산했어요. 남은 ${amountPaid}만은 ${nameOf(creditorId)}님에게 넘어갔어요.`,
    );
  }

  // 2. 게임 끝
  if (state.phase === "finished" && state.winnerId !== null) {
    lines.push(`${nameOf(state.winnerId)}님 승리!`);
    return lines;
  }

  // 3. 주사위를 기다림
  if (state.phase === "awaitingRoll") {
    lines.push(`${current.name}님 차례예요.`);
    return lines;
  }

  // 4. 이동 결과
  const move = state.lastMove;
  if (move !== null) {
    if (move.sentToDesertIsland) {
      lines.push("더블이 세 번 나와 무인도로 갔어요.");
    } else {
      lines.push(`${BOARD[move.to].name}에 도착했어요.`);
    }
    if (move.receivedSalary) {
      lines.push(`시작칸을 지나 월급 ${SALARY}만을 받았어요.`);
    }
  }

  // 5. 통행료
  if (state.lastToll !== null) {
    lines.push(
      `${nameOf(state.lastToll.ownerId)}님에게 통행료 ${state.lastToll.amount}만을 냈어요.`,
    );
  }

  // 6. 땅 팔아 통행료 마련하기
  if (state.phase === "sellingProperty" && state.pendingToll !== null) {
    lines.push(
      `통행료 ${state.pendingToll.amount}만을 내기에 현금(${current.cash}만)이 모자라요. 팔 땅을 고르세요.`,
    );
    return lines;
  }

  // 7. 도착한 땅 (사기 질문, 샀음, 내 땅)
  const cell = BOARD[current.position];
  if (
    state.phase === "moved" &&
    isProperty(cell) &&
    move !== null &&
    !move.sentToDesertIsland
  ) {
    const ownerId = state.owners[current.position];
    if (state.lastPurchaseCellIndex === current.position) {
      lines.push(`${withObjectParticle(cell.name)} ${cell.price}만에 샀어요.`);
    } else if (ownerId === null && canBuyProperty(state)) {
      lines.push(`${withObjectParticle(cell.name)} ${cell.price}만에 살까요?`);
    } else if (ownerId === null) {
      lines.push(`땅값 ${cell.price}만이 모자라 살 수 없어요.`);
    } else if (ownerId === current.id) {
      lines.push("내 땅이에요.");
    }
  }

  // 8. 더블
  if (state.phase === "moved" && state.canRollAgain) {
    lines.push("더블! 한 번 더 굴리세요.");
  }
  return lines;
}

/**
 * 목적어 조사 "을/를"을 붙인다. 마지막 글자에 받침이 있으면 "을", 없으면 "를".
 * 한글 글자 코드는 (초성 × 21 + 중성) × 28 + 종성 순서라, 28로 나눈 나머지가 0이면 받침이 없다.
 */
export function withObjectParticle(word: string): string {
  const lastCode = word.charCodeAt(word.length - 1);
  const isHangulSyllable = lastCode >= 0xac00 && lastCode <= 0xd7a3;
  if (!isHangulSyllable) {
    return `${word}을(를)`;
  }
  const hasFinalConsonant = (lastCode - 0xac00) % 28 !== 0;
  return hasFinalConsonant ? `${word}을` : `${word}를`;
}
