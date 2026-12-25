// 플레이 화면 전체: 판 + 둘레의 플레이어 자리 + 가운데 조작 영역.
// [결정] 게임 진행은 useReducer(gameReducer)로 한다. 규칙 코드를 그대로 쓰고, 화면은 행동(action)만 보낸다.
//        (docs/plan/03-주사위와-이동.md 4-1, docs/plan/07-플레이-화면.md)
// [결정] 주사위 값은 화면에서 rollDice()로 만들어 행동에 담는다. 테스트에서는 정해진 눈을 넣을 수 있게 속성으로 받는다.

import { useEffect, useReducer, useState, type CSSProperties } from "react";
import { rollDice as rollRandomDice } from "../game/turn/dice";
import { gameReducer, propertiesOwnedBy } from "../game/turn/gameReducer";
import type { DicePair, GameState } from "../game/turn/gameTypes";
import type { GameSettings } from "../gameSettings";
import { ConfirmDialog } from "./ConfirmDialog";
import { GameBoard } from "./GameBoard";
import { PlayerPanel } from "./PlayerPanel";
import { seatsForPlayerCount } from "./seats";
import { TurnControls } from "./TurnControls";
import { useAnimatedPositions } from "./useAnimatedPositions";
import styles from "./GameScreen.module.css";

/** 말이 한 칸 가는 데 걸리는 시간 (작업 07 D-11) */
export const MOVE_STEP_MS = 150;

type GameScreenProps = {
  /** 차례 순서대로의 이름과 말 색 */
  settings: GameSettings;
  /** 시작 상태. 새 게임이면 createGame 결과, 이어하기면 저장된 상태 */
  initialState: GameState;
  /** 상태가 바뀔 때마다 부른다 (브라우저 저장용) */
  onStateChange: (state: GameState) => void;
  /** 게임이 끝난 뒤 [결과 보기] */
  onShowResult: (state: GameState) => void;
  /** [그만하기]를 확인했을 때 */
  onQuit: () => void;
  /** 주사위를 만드는 함수. 기본은 무작위. */
  rollDice?: () => DicePair;
  /** 한 칸 이동 시간. 테스트에서 0으로 줄인다. */
  moveStepMs?: number;
};

export function GameScreen({
  settings,
  initialState,
  onStateChange,
  onShowResult,
  onQuit,
  rollDice = rollRandomDice,
  moveStepMs = MOVE_STEP_MS,
}: GameScreenProps) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [isQuitDialogOpen, setIsQuitDialogOpen] = useState(false);
  const playerColors = settings.playerColors;

  // 행동마다 저장한다. 첫 화면(시작 상태)도 저장해 바로 새로고침해도 이어할 수 있게. (T04)
  useEffect(() => {
    onStateChange(state);
  }, [state, onStateChange]);
  const [rollCount, setRollCount] = useState(0);
  const { positions, isMoving } = useAnimatedPositions(state, moveStepMs);

  const seats = seatsForPlayerCount(state.players.length);
  const current = state.players[state.currentPlayerIndex];
  const sellableCells =
    state.phase === "sellingProperty"
      ? propertiesOwnedBy(state, current.id)
      : [];

  function handleRoll() {
    dispatch({ type: "rollDice", dice: rollDice() });
    setRollCount((count) => count + 1);
  }

  return (
    <div className={styles.screen}>
      <button
        type="button"
        className={styles.quitButton}
        onClick={() => setIsQuitDialogOpen(true)}
      >
        그만하기
      </button>
      {isQuitDialogOpen && (
        <ConfirmDialog
          message="게임을 그만하고 처음으로 갈까요? 진행 상황은 지워져요."
          confirmLabel="그만하기"
          cancelLabel="계속하기"
          onConfirm={onQuit}
          onCancel={() => setIsQuitDialogOpen(false)}
        />
      )}
      {state.players.map((player) => (
        <PlayerPanel
          key={player.id}
          player={player}
          colorId={playerColors[player.id]}
          seat={seats[player.id]}
          landCount={propertiesOwnedBy(state, player.id).length}
          isCurrent={state.phase !== "finished" && player.id === current.id}
        />
      ))}
      <div className={styles.board} style={BOARD_AREA_STYLE}>
        <GameBoard
          state={state}
          playerColors={playerColors}
          tokenPositions={positions}
          showsCurrentPlayer={state.phase !== "finished"}
          highlightedCells={sellableCells}
          center={
            <TurnControls
              state={state}
              currentSeat={seats[current.id]}
              rollCount={rollCount}
              isMoving={isMoving}
              onRoll={handleRoll}
              onBuy={() => dispatch({ type: "buyProperty" })}
              onEndTurn={() => dispatch({ type: "endTurn" })}
              onSell={(cellIndex) =>
                dispatch({ type: "sellProperty", cellIndex })
              }
              onShowResult={() => onShowResult(state)}
            />
          }
        />
      </div>
    </div>
  );
}

// [주의] 판 영역은 grid-area: board 칸에 들어간다. 크기 계산은 GameScreen.module.css의 --size-board-frame에 있다.
const BOARD_AREA_STYLE: CSSProperties = { gridArea: "board" };
