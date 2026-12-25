// 시작 화면: 인원 고르기 카드, 이름 입력, 말 색 고르기, [시작하기], 저장된 게임이 있으면 [이어하기]. (작업 08)
import { GAME_TITLE } from "../game/gameInfo";
import {
  defaultPlayerName,
  MAX_NAME_LENGTH,
  resolveDuplicateColors,
  type SetupDraft,
} from "../gameSettings";
import { PlayerCountCard } from "./PlayerCountCard";
import {
  PLAYER_COLOR_CHOICES,
  PLAYER_COLOR_NAMES,
  type PlayerColorId,
} from "./playerColors";
import styles from "./SetupScreen.module.css";
import playerColorStyles from "./playerColors.module.css";

const PLAYER_COUNT_CHOICES = [2, 3, 4];

type SetupScreenProps = {
  draft: SetupDraft;
  onDraftChange: (draft: SetupDraft) => void;
  hasSavedGame: boolean;
  onStart: () => void;
  onContinue: () => void;
};

export function SetupScreen({
  draft,
  onDraftChange,
  hasSavedGame,
  onStart,
  onContinue,
}: SetupScreenProps) {
  const playerIndexes = Array.from(
    { length: draft.playerCount },
    (_, index) => index,
  );

  function changeName(index: number, name: string) {
    const names = draft.names.map((value, position) =>
      position === index ? name : value,
    );
    onDraftChange({ ...draft, names });
  }

  function changeColor(index: number, color: PlayerColorId) {
    const colors = draft.colors.map((value, position) =>
      position === index ? color : value,
    );
    onDraftChange({ ...draft, colors });
  }

  /** 다른 사람(지금 인원 안에서)이 이미 고른 색인지 (작업 08 D-4) */
  function isTakenByOther(index: number, color: PlayerColorId): boolean {
    return playerIndexes.some(
      (other) => other !== index && draft.colors[other] === color,
    );
  }

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <h1 className={styles.title}>{GAME_TITLE}</h1>
        <p className={styles.tagline}>
          서울을 한 바퀴 돌며 땅을 사고 통행료를 받는 보드게임
        </p>
      </header>

      {hasSavedGame && (
        <section className={styles.continueBox}>
          <p className={styles.continueText}>하던 게임이 있어요.</p>
          <button type="button" className={styles.primary} onClick={onContinue}>
            이어하기
          </button>
        </section>
      )}

      <section
        className={styles.section}
        aria-labelledby="player-count-heading"
      >
        <h2 id="player-count-heading" className={styles.heading}>
          몇 명이서 할까요?
        </h2>
        <div className={styles.countCards}>
          {PLAYER_COUNT_CHOICES.map((count) => (
            <PlayerCountCard
              key={count}
              playerCount={count}
              colors={draft.colors}
              isSelected={draft.playerCount === count}
              onSelect={() =>
                onDraftChange(
                  resolveDuplicateColors({ ...draft, playerCount: count }),
                )
              }
            />
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="players-heading">
        <h2 id="players-heading" className={styles.heading}>
          이름과 말 색
        </h2>
        <ol className={styles.players}>
          {playerIndexes.map((index) => (
            <li key={index} className={styles.playerRow}>
              <input
                className={styles.nameInput}
                type="text"
                value={draft.names[index]}
                placeholder={defaultPlayerName(index)}
                maxLength={MAX_NAME_LENGTH}
                aria-label={`${index + 1}번 이름`}
                onChange={(event) => changeName(index, event.target.value)}
              />
              <div
                className={styles.colors}
                role="radiogroup"
                aria-label={`${index + 1}번 말 색`}
              >
                {PLAYER_COLOR_CHOICES.map((color) => (
                  <button
                    key={color}
                    type="button"
                    role="radio"
                    aria-checked={draft.colors[index] === color}
                    aria-label={PLAYER_COLOR_NAMES[color]}
                    disabled={isTakenByOther(index, color)}
                    className={`${styles.colorChoice} ${playerColorStyles[color]}`}
                    onClick={() => changeColor(index, color)}
                  />
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <button type="button" className={styles.primary} onClick={onStart}>
        시작하기
      </button>
    </div>
  );
}
