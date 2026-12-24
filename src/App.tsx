import { LazyMotion, MotionConfig } from "motion/react";
import { useState } from "react";
import { GameScreen } from "./components/GameScreen";
import { DEFAULT_PLAYER_COLORS } from "./components/playerColors";
import styles from "./App.module.css";

// [미정] 작업 08 시작 화면 전까지 4명 고정으로 시작한다. (작업 07 D-9)
const TEMPORARY_PLAYER_NAMES = [
  "플레이어 1",
  "플레이어 2",
  "플레이어 3",
  "플레이어 4",
];

// 최상위 화면.
// [결정] LazyMotion: 애니메이션 기능을 따로 불러와 m.* 컴포넌트가 함께 쓴다. (src/motionFeatures.ts)
//        첫 화면이 뜬 뒤 기능 파일을 받으므로, 받기 전 아주 잠깐은 애니메이션 없이 보인다.
// [결정] MotionConfig reducedMotion="user": 기기에서 "동작 줄이기"를 켠 사람에게는 움직임을 줄인다.
function loadMotionFeatures() {
  return import("./motionFeatures").then((module) => module.default);
}

function App() {
  // 다시 하기: key를 바꾸면 GameScreen이 처음부터 새로 만들어져 새 게임이 된다.
  const [gameKey, setGameKey] = useState(0);
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <main className={styles.app}>
          <GameScreen
            key={gameKey}
            playerNames={TEMPORARY_PLAYER_NAMES}
            playerColors={DEFAULT_PLAYER_COLORS}
            onRestart={() => setGameKey((key) => key + 1)}
          />
        </main>
      </MotionConfig>
    </LazyMotion>
  );
}

export default App;
