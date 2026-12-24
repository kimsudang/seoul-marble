// 판 위의 말 하나. 플레이어 색으로 칠한 둥근 토큰이다. (시안 A)
import { PLAYER_COLOR_NAMES, type PlayerColorId } from "./playerColors";
import styles from "./PlayerToken.module.css";

type PlayerTokenProps = {
  playerName: string;
  colorId: PlayerColorId;
  /** 파산해 탈락한 사람의 말은 흐리게 보인다. (작업 05 D-5) */
  isBankrupt: boolean;
};

export function PlayerToken({
  playerName,
  colorId,
  isBankrupt,
}: PlayerTokenProps) {
  const className = [
    styles.token,
    styles[colorId],
    isBankrupt ? styles.bankrupt : "",
  ].join(" ");
  const label = isBankrupt
    ? `${playerName}의 말 (${PLAYER_COLOR_NAMES[colorId]}, 탈락)`
    : `${playerName}의 말 (${PLAYER_COLOR_NAMES[colorId]})`;
  return <span className={className} role="img" aria-label={label} />;
}
