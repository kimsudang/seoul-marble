// 40칸 판 전체. 게임 상태(GameState)를 받아 칸, 주인 표시, 말을 그린다.
// [결정] 화면은 상태를 읽기만 한다. 상태를 바꾸는 일은 gameReducer만 한다. (docs/plan/03-주사위와-이동.md 4-1)
// [결정] 판은 CSS Grid 11×11이다. 바깥 테두리 40칸 + 가운데 넓은 영역. (docs/결정사항.md T01, 작업 06 3장)

import type { ReactNode } from "react";
import { BOARD } from "../game/board/board";
import type { GameState } from "../game/turn/gameTypes";
import { BoardCell } from "./BoardCell";
import type { CellOwner } from "./cellDescription";
import type { PlayerColorId } from "./playerColors";
import { PlayerToken } from "./PlayerToken";
import styles from "./GameBoard.module.css";

type GameBoardProps = {
  state: GameState;
  /** 플레이어 id 순서대로 말 색. 시작 화면에서 고른 색이 들어온다. (작업 08) */
  playerColors: readonly PlayerColorId[];
  /** 판 가운데에 넣을 내용 (제목, 나중에 주사위 버튼) */
  center?: ReactNode;
};

export function GameBoard({ state, playerColors, center }: GameBoardProps) {
  return (
    <div className={styles.boardFrame}>
      <div className={styles.board}>
        {/* [결정] ol은 display: contents라 칸(li)이 바로 .board 격자의 칸이 된다. 목록 의미는 스크린 리더에 남는다. */}
        <ol className={styles.cellList} aria-label="게임 판">
          {BOARD.map((cell, cellIndex) => (
            <BoardCell
              key={cellIndex}
              cell={cell}
              cellIndex={cellIndex}
              owner={ownerOf(state, playerColors, cellIndex)}
            >
              {tokensOn(state, playerColors, cellIndex)}
            </BoardCell>
          ))}
        </ol>
        <div className={styles.center}>{center}</div>
      </div>
    </div>
  );
}

function ownerOf(
  state: GameState,
  playerColors: readonly PlayerColorId[],
  cellIndex: number,
): CellOwner | null {
  const ownerId = state.owners[cellIndex];
  if (ownerId === null) {
    return null;
  }
  return { name: state.players[ownerId].name, colorId: playerColors[ownerId] };
}

function tokensOn(
  state: GameState,
  playerColors: readonly PlayerColorId[],
  cellIndex: number,
): ReactNode[] {
  return state.players
    .filter((player) => player.position === cellIndex)
    .map((player) => (
      <PlayerToken
        key={player.id}
        playerName={player.name}
        colorId={playerColors[player.id]}
        isBankrupt={player.isBankrupt}
      />
    ));
}
