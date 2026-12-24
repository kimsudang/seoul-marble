import { DEFAULT_PLAYER_COLORS } from "./components/playerColors";
import { GameBoard } from "./components/GameBoard";
import { createSampleGameState } from "./components/sampleGameState";
import { GAME_TITLE } from "./game/gameInfo";
import styles from "./App.module.css";

// 최상위 화면.
// [주의] 작업 06에서는 예시 상태로 판만 보여준다. 작업 07에서 실제 게임 진행(useReducer)으로 바꾼다.
const SAMPLE_STATE = createSampleGameState();

function App() {
  return (
    <main className={styles.app}>
      <GameBoard
        state={SAMPLE_STATE}
        playerColors={DEFAULT_PLAYER_COLORS}
        center={<h1 className={styles.title}>{GAME_TITLE}</h1>}
      />
    </main>
  );
}

export default App;
