// 주사위 한 개. 눈을 점이 아니라 숫자로 보여준다.
// [결정] 점보다 숫자가 한눈에 읽힌다. (2026-12-25 사용자 요청, 시안 A의 점 주사위에서 변경)
import styles from "./DiceFace.module.css";

export function DiceFace({ value }: { value: number }) {
  return (
    <div className={styles.die} role="img" aria-label={`주사위 ${value}`}>
      <span className={styles.number} aria-hidden="true">
        {value}
      </span>
    </div>
  );
}
