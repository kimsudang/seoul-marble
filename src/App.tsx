import { LazyMotion, MotionConfig } from "motion/react";
import { useCallback, useState } from "react";
import { GameScreen } from "./components/GameScreen";
import { ResultScreen } from "./components/ResultScreen";
import { SetupScreen } from "./components/SetupScreen";
import { TurnOrderScreen } from "./components/TurnOrderScreen";
import { createGame } from "./game/turn/createGame";
import type { GameState } from "./game/turn/gameTypes";
import {
  draftToSettings,
  reorderSettings,
  type GameSettings,
  type SetupDraft,
} from "./gameSettings";
import {
  clearSavedGame,
  loadSavedGame,
  loadSetupDraft,
  saveGame,
  saveSetupDraft,
} from "./savedGame";
import styles from "./App.module.css";

/**
 * 지금 보이는 화면. (docs/plan/08-시작-결과-화면.md 2장)
 * setup → ordering(차례 정하기) → playing → result
 */
type Screen =
  | { kind: "setup" }
  | { kind: "ordering"; settings: GameSettings }
  | {
      kind: "playing";
      settings: GameSettings;
      initialState: GameState;
      gameId: number;
    }
  | { kind: "result"; settings: GameSettings; finalState: GameState };

function loadMotionFeatures() {
  return import("./motionFeatures").then((module) => module.default);
}

// 최상위 화면: 화면 전환과 브라우저 저장을 맡는다.
// [결정] LazyMotion: 애니메이션 기능을 따로 불러와 m.* 컴포넌트가 함께 쓴다. (src/motionFeatures.ts)
//        첫 화면이 뜬 뒤 기능 파일을 받으므로, 받기 전 아주 잠깐은 애니메이션 없이 보인다.
// [결정] MotionConfig reducedMotion="user": 기기에서 "동작 줄이기"를 켠 사람에게는 움직임을 줄인다.
function App() {
  const [screen, setScreen] = useState<Screen>({ kind: "setup" });
  const [draft, setDraft] = useState<SetupDraft>(loadSetupDraft);
  const [hasSavedGame, setHasSavedGame] = useState(
    () => loadSavedGame() !== null,
  );
  // 같은 설정으로 다시 할 때도 GameScreen을 새로 만들도록 게임마다 번호를 붙인다
  const [nextGameId, setNextGameId] = useState(1);

  function startPlaying(settings: GameSettings, initialState: GameState) {
    setScreen({ kind: "playing", settings, initialState, gameId: nextGameId });
    setNextGameId((id) => id + 1);
  }

  function changeDraft(changed: SetupDraft) {
    setDraft(changed);
    saveSetupDraft(changed);
  }

  function goHome() {
    setHasSavedGame(loadSavedGame() !== null);
    setScreen({ kind: "setup" });
  }

  const playingSettings = screen.kind === "playing" ? screen.settings : null;
  // 행동마다 저장. 게임이 끝나면 저장을 지운다. (T04: 끝나거나 그만하면 삭제)
  const handleStateChange = useCallback(
    (state: GameState) => {
      if (playingSettings === null) {
        return;
      }
      if (state.phase === "finished") {
        clearSavedGame();
      } else {
        saveGame({ settings: playingSettings, state });
      }
    },
    [playingSettings],
  );

  function renderScreen() {
    switch (screen.kind) {
      case "setup":
        return (
          <SetupScreen
            draft={draft}
            onDraftChange={changeDraft}
            hasSavedGame={hasSavedGame}
            onStart={() =>
              setScreen({ kind: "ordering", settings: draftToSettings(draft) })
            }
            onContinue={() => {
              const saved = loadSavedGame();
              if (saved === null) {
                setHasSavedGame(false);
                return;
              }
              startPlaying(saved.settings, saved.state);
            }}
          />
        );
      case "ordering":
        return (
          <TurnOrderScreen
            settings={screen.settings}
            onStartGame={(order) => {
              const ordered = reorderSettings(screen.settings, order);
              startPlaying(ordered, createGame(ordered.playerNames));
            }}
          />
        );
      case "playing":
        return (
          <GameScreen
            key={screen.gameId}
            settings={screen.settings}
            initialState={screen.initialState}
            onStateChange={handleStateChange}
            onShowResult={(finalState) =>
              setScreen({
                kind: "result",
                settings: screen.settings,
                finalState,
              })
            }
            onQuit={() => {
              clearSavedGame();
              goHome();
            }}
          />
        );
      case "result":
        // [결정] 같은 사람들로 다시 할 때도 매번 주사위로 차례를 다시 정한다. (2026-12-25 사용자 결정)
        return (
          <ResultScreen
            state={screen.finalState}
            settings={screen.settings}
            onReplay={() =>
              setScreen({ kind: "ordering", settings: screen.settings })
            }
            onHome={goHome}
          />
        );
    }
  }

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <main className={styles.app}>{renderScreen()}</main>
      </MotionConfig>
    </LazyMotion>
  );
}

export default App;
