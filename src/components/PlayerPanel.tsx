// 판 둘레의 플레이어 정보 자리. 이름, 말 색, 현금, 가진 땅 수, 차례·탈락 표시. (작업 07 D-4, D-5)
import type { Player } from "../game/turn/gameTypes";
import type { PlayerColorId } from "./playerColors";
import type { Seat } from "./seats";
import styles from "./PlayerPanel.module.css";

type PlayerPanelProps = {
  player: Player;
  colorId: PlayerColorId;
  seat: Seat;
  landCount: number;
  isCurrent: boolean;
};

export function PlayerPanel({
  player,
  colorId,
  seat,
  landCount,
  isCurrent,
}: PlayerPanelProps) {
  const classNames = [
    styles.panel,
    styles[seat],
    isCurrent ? styles.current : "",
    player.isBankrupt ? styles.bankrupt : "",
  ];
  return (
    <section
      className={classNames.join(" ")}
      aria-label={`${player.name} 정보`}
      aria-current={isCurrent ? "true" : undefined}
    >
      <div className={styles.header}>
        <span
          className={`${styles.colorDot} ${styles[colorId]}`}
          aria-hidden="true"
        />
        <span className={styles.name}>{player.name}</span>
        {isCurrent && <span className={styles.badge}>차례</span>}
        {player.isBankrupt && <span className={styles.badge}>탈락</span>}
      </div>
      <span className={styles.detail}>현금 {player.cash}만</span>
      <span className={styles.detailMuted}>땅 {landCount}칸</span>
    </section>
  );
}
