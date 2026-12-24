// 플레이 화면 전체: 판 + 둘레의 플레이어 자리 + 가운데 조작 영역.
// [결정] 게임 진행은 useReducer(gameReducer)로 한다. 규칙 코드를 그대로 쓰고, 화면은 행동(action)만 보낸다.
//        (docs/plan/03-주사위와-이동.md 4-1, docs/plan/07-플레이-화면.md)
// [결정] 주사위 값은 화면에서 rollDice()로 만들어 행동에 담는다. 테스트에서는 정해진 눈을 넣을 수 있게 속성으로 받는다.

import { useReducer, useState, type CSSProperties } from "react";
import { createGame } from "../game/turn/createGame";
import { rollDice as rollRandomDice } from "../game/turn/dice";
import { gameReducer, propertiesOwnedBy } from "../game/turn/gameReducer";
import type { DicePair } from "../game/turn/gameTypes";
import { GameBoard } from "./GameBoard";
import type { PlayerColorId } from "./playerColors";
import { PlayerPanel } from "./PlayerPanel";
import { seatsForPlayerCount } from "./seats";
import { TurnControls } from "./TurnControls";
import { useAnimatedPositions } from "./useAnimatedPositions";
import styles from "./GameScreen.module.css";

/** 말이 한 칸 가는 데 걸리는 시간 (작업 07 D-11) */
export const MOVE_STEP_MS = 150;

type GameScreenProps = {
  playerNames: readonly string[];
  playerColors: readonly PlayerColorId[];
  onRestart: () => void;
  /** 주사위를 만드는 함수. 기본은 무작위. */
  rollDice?: () => DicePair;
  /** 한 칸 이동 시간. 테스트에서 0으로 줄인다. */
  moveStepMs?: number;
};

export function GameScreen({
  playerNames,
  playerColors,
  onRestart,
  rollDice = rollRandomDice,
  moveStepMs = MOVE_STEP_MS,
}: GameScreenProps) {
  // createGame은 처음 한 번만 부른다 (세 번째 인자: 초기 상태를 만드는 함수)
  const [state, dispatch] = useReducer(gameReducer, playerNames, (names) =>
    createGame([...names]),
  );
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
              onRestart={onRestart}
            />
          }
        />
      </div>
    </div>
  );
}

// [주의] 판 영역은 grid-area: board 칸에 들어간다. 크기 계산은 GameScreen.module.css의 --size-board-frame에 있다.
const BOARD_AREA_STYLE: CSSProperties = { gridArea: "board" };
