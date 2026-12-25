// 차례 순서 정하기 화면: 입력한 순서대로 한 명씩 주사위 2개를 굴리고, 합이 큰 사람부터 순서를 정한다.
// 1등이 동점이면 그 사람들만 다시 굴린다. (src/game/turn/turnOrder.ts)
import { useState } from "react";
import { rollDice as rollRandomDice } from "../game/turn/dice";
import type { DicePair } from "../game/turn/gameTypes";
import {
  decidedOrder,
  nextRoller,
  recordOrderRoll,
  startTurnOrder,
} from "../game/turn/turnOrder";
import type { GameSettings } from "../gameSettings";
import { DiceFace } from "./DiceFace";
import styles from "./TurnOrderScreen.module.css";
import playerColorStyles from "./playerColors.module.css";

type TurnOrderScreenProps = {
  /** 입력한 순서대로의 설정 */
  settings: GameSettings;
  /** 정해진 순서(입력 순서의 번호 목록)로 게임을 시작한다 */
  onStartGame: (order: number[]) => void;
  rollDice?: () => DicePair;
};

export function TurnOrderScreen({
  settings,
  onStartGame,
  rollDice = rollRandomDice,
}: TurnOrderScreenProps) {
  const [orderState, setOrderState] = useState(() =>
    startTurnOrder(settings.playerNames.length),
  );
  // 사람마다 마지막으로 굴린 주사위 (화면 표시용)
  const [lastDice, setLastDice] = useState<(DicePair | null)[]>(() =>
    settings.playerNames.map(() => null),
  );

  const roller = nextRoller(orderState);
  const order = decidedOrder(orderState);
  const isReroll = orderState.rounds.length > 1;

  function handleRoll() {
    if (roller === null) {
      return;
    }
    const dice = rollDice();
    setLastDice((current) =>
      current.map((value, index) => (index === roller ? dice : value)),
    );
    setOrderState((current) => recordOrderRoll(current, dice[0] + dice[1]));
  }

  return (
    <div className={styles.screen}>
      <h1 className={styles.title}>차례 정하기</h1>
      <p className={styles.help}>
        {order !== null
          ? "순서가 정해졌어요."
          : isReroll
            ? "1등이 같아서 같은 사람들끼리 다시 굴려요."
            : "주사위 두 개를 굴려 합이 큰 사람부터 시작해요."}
      </p>

      <ol className={styles.players}>
        {settings.playerNames.map((name, index) => (
          <li
            key={index}
            className={`${styles.playerRow} ${index === roller ? styles.rolling : ""}`}
          >
            <span
              className={`${styles.colorDot} ${playerColorStyles[settings.playerColors[index]]}`}
              aria-hidden="true"
            />
            <span className={styles.name}>{name}</span>
            <span className={styles.dice}>
              {lastDice[index] !== null && (
                <>
                  <DiceFace value={lastDice[index][0]} />
                  <DiceFace value={lastDice[index][1]} />
                  <span className={styles.sum}>
                    합 {lastDice[index][0] + lastDice[index][1]}
                  </span>
                </>
              )}
            </span>
            {order !== null && (
              <span className={styles.badge}>
                {order.indexOf(index) + 1}번째
              </span>
            )}
          </li>
        ))}
      </ol>

      {roller !== null && (
        <button type="button" className={styles.primary} onClick={handleRoll}>
          {settings.playerNames[roller]}님 주사위 굴리기
        </button>
      )}
      {order !== null && (
        <button
          type="button"
          className={styles.primary}
          onClick={() => onStartGame(order)}
        >
          게임 시작
        </button>
      )}
    </div>
  );
}
