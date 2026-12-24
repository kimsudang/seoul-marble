import { GAME_TITLE } from "./game/gameInfo";
import styles from "./App.module.css";

// 최상위 화면. 지금은 제목만 보여주고, 판·플레이 화면은 작업 06~08에서 붙인다.
function App() {
  return (
    <main className={styles.app}>
      <h1 className={styles.title}>{GAME_TITLE}</h1>
    </main>
  );
}

export default App;
