// 결과 화면: 순위, 승자의 현금·땅 수, 몇 턴 만에 끝났는지, 버튼 두 개. (작업 08 D-6~D-8)
import { propertiesOwnedBy } from "../game/turn/gameReducer";
import type { GameState } from "../game/turn/gameTypes";
import { rankPlayers } from "../game/turn/ranking";
import type { GameSettings } from "../gameSettings";
import styles from "./ResultScreen.module.css";
import playerColorStyles from "./playerColors.module.css";

type ResultScreenProps = {
  state: GameState;
  settings: GameSettings;
  onReplay: () => void;
  onHome: () => void;
};

export function ResultScreen({
  state,
  settings,
  onReplay,
  onHome,
}: ResultScreenProps) {
  const ranked = rankPlayers(state);
  const winner = ranked[0].player;
  return (
    <div className={styles.screen}>
      <h1 className={styles.title}>{winner.name}님 승리!</h1>
      <p className={styles.summary}>
        {state.turnNumber}턴 만에 끝났어요. 현금 {winner.cash}만, 땅{" "}
        {propertiesOwnedBy(state, winner.id).length}칸
      </p>

      <ol className={styles.ranking} aria-label="순위">
        {ranked.map(({ rank, player }) => (
          <li
            key={player.id}
            className={`${styles.rankRow} ${rank === 1 ? styles.winner : ""}`}
          >
            <span className={styles.rank}>{rank}위</span>
            <span
              className={`${styles.colorDot} ${playerColorStyles[settings.playerColors[player.id]]}`}
              aria-hidden="true"
            />
            <span className={styles.name}>{player.name}</span>
            <span className={styles.detail}>
              {rank === 1 ? "승리" : `${player.eliminatedOrder}번째 탈락`}
            </span>
          </li>
        ))}
      </ol>

      <div className={styles.buttons}>
        <button type="button" className={styles.primary} onClick={onReplay}>
          같은 사람들로 다시
        </button>
        <button type="button" className={styles.secondary} onClick={onHome}>
          처음으로
        </button>
      </div>
    </div>
  );
}
