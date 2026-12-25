// 판 위의 말 하나. 플레이어 색으로 칠한 둥근 토큰이다. (시안 A)
// [결정] Motion의 layoutId로 같은 말이 다른 칸으로 옮겨질 때 미끄러지듯 이동한다. (작업 07 D-11)
//        칸이 바뀌면 React는 다른 칸 안에 말을 새로 그리는데, layoutId가 같으면 Motion이 이전 자리에서 새 자리로 이어 준다.
import { m } from "motion/react";
import { PLAYER_COLOR_NAMES, type PlayerColorId } from "./playerColors";
import styles from "./PlayerToken.module.css";
import playerColorStyles from "./playerColors.module.css";

type PlayerTokenProps = {
  playerId: number;
  playerName: string;
  colorId: PlayerColorId;
  /** 파산해 탈락한 사람의 말은 흐리게 보인다. (작업 05 D-5) */
  isBankrupt: boolean;
  /** 지금 차례인 사람의 말은 살짝 커지고 통통 튄다. (작업 07 D-4) */
  isCurrent?: boolean;
};

const BOUNCE = { y: [0, -4, 0], scale: 1.2 };
const BOUNCE_TRANSITION = {
  y: { duration: 0.6, repeat: Infinity, ease: "easeInOut" as const },
};
const REST = { y: 0, scale: 1 };

export function PlayerToken({
  playerId,
  playerName,
  colorId,
  isBankrupt,
  isCurrent = false,
}: PlayerTokenProps) {
  const className = [
    styles.token,
    playerColorStyles[colorId],
    isBankrupt ? styles.bankrupt : "",
  ].join(" ");
  const label = isBankrupt
    ? `${playerName}의 말 (${PLAYER_COLOR_NAMES[colorId]}, 탈락)`
    : `${playerName}의 말 (${PLAYER_COLOR_NAMES[colorId]})`;
  return (
    <m.span
      layoutId={`player-token-${playerId}`}
      className={className}
      role="img"
      aria-label={label}
      aria-current={isCurrent ? "true" : undefined}
      animate={isCurrent ? BOUNCE : REST}
      transition={isCurrent ? BOUNCE_TRANSITION : undefined}
    />
  );
}
