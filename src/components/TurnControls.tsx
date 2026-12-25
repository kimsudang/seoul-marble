// 판 가운데의 조작 영역: 주사위, 안내 문구, 지금 할 수 있는 버튼들.
// [결정] 버튼을 켜고 끄는 판단은 규칙 함수(canRoll, canEndTurn, canBuyProperty, canSellProperty)만 쓴다.
//        화면에서 규칙을 다시 계산하지 않는다. (docs/plan/07-플레이-화면.md 6장)
// [결정] 말이 움직이는 동안에는 버튼을 끄고 안내 문구를 감춘다. 도착한 뒤에 결과를 보여준다. (작업 07 D-12)

import { m } from "motion/react";
import { BOARD } from "../game/board/board";
import { isProperty } from "../game/board/cellTypes";
import {
  canBuyProperty,
  canEndTurn,
  canRoll,
  canSellProperty,
  propertiesOwnedBy,
} from "../game/turn/gameReducer";
import type { GameState } from "../game/turn/gameTypes";
import { DiceFace } from "./DiceFace";
import type { Seat } from "./seats";
import { describeTurn } from "./turnMessages";
import styles from "./TurnControls.module.css";

type TurnControlsProps = {
  state: GameState;
  /** 지금 차례인 사람의 자리. 주사위가 이쪽에서 굴러온다. (작업 07 D-2) */
  currentSeat: Seat;
  /** 몇 번째 굴림인지. 바뀔 때마다 주사위 굴러오는 애니메이션을 다시 한다. */
  rollCount: number;
  isMoving: boolean;
  onRoll: () => void;
  onBuy: () => void;
  onEndTurn: () => void;
  onSell: (cellIndex: number) => void;
  onShowResult: () => void;
};

/** 주사위가 출발하는 곳: 자리 쪽으로 판 밖까지 떨어진 거리 (px) */
const DICE_START_OFFSET: Record<Seat, { x: number; y: number }> = {
  bottom: { x: 0, y: 220 },
  top: { x: 0, y: -220 },
  left: { x: -220, y: 0 },
  right: { x: 220, y: 0 },
};

export function TurnControls({
  state,
  currentSeat,
  rollCount,
  isMoving,
  onRoll,
  onBuy,
  onEndTurn,
  onSell,
  onShowResult,
}: TurnControlsProps) {
  const current = state.players[state.currentPlayerIndex];
  const messages = isMoving ? ["이동 중…"] : describeTurn(state);
  const start = DICE_START_OFFSET[currentSeat];

  return (
    <div className={styles.controls}>
      {state.lastRoll !== null && (
        <m.div
          key={rollCount}
          className={styles.dice}
          initial={{ x: start.x, y: start.y, rotate: -540, opacity: 0 }}
          animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <DiceFace value={state.lastRoll[0]} />
          <DiceFace value={state.lastRoll[1]} />
        </m.div>
      )}

      <div className={styles.messages} aria-live="polite">
        {messages.map((message) => (
          <p key={message} className={styles.message}>
            {message}
          </p>
        ))}
      </div>

      <div className={styles.buttons}>
        {state.phase === "finished" && (
          <button
            type="button"
            className={styles.primary}
            onClick={onShowResult}
          >
            결과 보기
          </button>
        )}

        {state.phase === "sellingProperty" &&
          propertiesOwnedBy(state, current.id).map((cellIndex) => (
            <button
              key={cellIndex}
              type="button"
              className={styles.secondary}
              disabled={isMoving || !canSellProperty(state, cellIndex)}
              onClick={() => onSell(cellIndex)}
            >
              {BOARD[cellIndex].name} 팔기 ({priceLabel(cellIndex)})
            </button>
          ))}

        {canBuyProperty(state) && (
          <button
            type="button"
            className={styles.primary}
            disabled={isMoving}
            onClick={onBuy}
          >
            사기
          </button>
        )}
        {canRoll(state) && (
          <button
            type="button"
            className={styles.primary}
            disabled={isMoving}
            onClick={onRoll}
          >
            {state.phase === "awaitingRoll"
              ? "주사위 굴리기"
              : "한 번 더 굴리기"}
          </button>
        )}
        {canEndTurn(state) && (
          <button
            type="button"
            className={styles.secondary}
            disabled={isMoving}
            onClick={onEndTurn}
          >
            {canBuyProperty(state) ? "안 사고 다음 사람" : "다음 사람"}
          </button>
        )}
      </div>
    </div>
  );
}

function priceLabel(cellIndex: number): string {
  const cell = BOARD[cellIndex];
  return isProperty(cell) ? `${cell.price}만` : "";
}
