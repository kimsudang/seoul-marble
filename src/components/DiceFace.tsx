// 주사위 한 개의 눈. 3×3 칸에 점을 찍는다. (시안 A)
import styles from "./DiceFace.module.css";

/** 눈마다 점이 찍히는 칸 (3×3 중 0~8번, 왼쪽 위부터) */
const PIPS_BY_VALUE: Record<number, readonly number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const GRID_SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function DiceFace({ value }: { value: number }) {
  const pips = PIPS_BY_VALUE[value] ?? [];
  return (
    <div className={styles.die} role="img" aria-label={`주사위 ${value}`}>
      {GRID_SLOTS.map((slot) => (
        <span
          key={slot}
          className={pips.includes(slot) ? styles.pip : undefined}
        />
      ))}
    </div>
  );
}
