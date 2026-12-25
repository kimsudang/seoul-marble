// 인원 고르기 카드. 작은 판 그림 위에 그 인원일 때 앉는 자리를 색 점으로 미리 보여준다. (작업 08 D-1, B01)
import type { PlayerColorId } from "./playerColors";
import { seatsForPlayerCount } from "./seats";
import styles from "./PlayerCountCard.module.css";
import playerColorStyles from "./playerColors.module.css";

type PlayerCountCardProps = {
  playerCount: number;
  colors: readonly PlayerColorId[];
  isSelected: boolean;
  onSelect: () => void;
};

export function PlayerCountCard({
  playerCount,
  colors,
  isSelected,
  onSelect,
}: PlayerCountCardProps) {
  const seats = seatsForPlayerCount(playerCount);
  return (
    <button
      type="button"
      className={`${styles.card} ${isSelected ? styles.selected : ""}`}
      aria-pressed={isSelected}
      onClick={onSelect}
    >
      <span className={styles.preview} aria-hidden="true">
        <span className={styles.miniBoard} />
        {seats.map((seat, index) => (
          <span
            key={seat}
            className={`${styles.seatDot} ${styles[seat]} ${playerColorStyles[colors[index]]}`}
          />
        ))}
      </span>
      <span className={styles.label}>{playerCount}명</span>
    </button>
  );
}
