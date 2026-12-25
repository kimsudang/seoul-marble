// 플레이어 말 색.
// [결정] 말 색은 게임 시작 때 플레이어가 고른다. 고를 수 있는 색은 6가지, 같은 색은 한 사람만. (작업 08 D-3, D-4)
//        처음에는 앞사람부터 DEFAULT_PLAYER_COLORS 순서로 정해 둔다. (D-5)
// [주의] 색을 추가하면 src/styles/global.css의 --color-player-*와 playerColors.module.css도 함께 고친다.

export type PlayerColorId =
  "red" | "blue" | "green" | "yellow" | "purple" | "orange";

/** 시작 화면에서 고를 수 있는 색 (보이는 순서) */
export const PLAYER_COLOR_CHOICES: readonly PlayerColorId[] = [
  "red",
  "blue",
  "green",
  "yellow",
  "purple",
  "orange",
];

export const DEFAULT_PLAYER_COLORS: readonly PlayerColorId[] = [
  "red",
  "blue",
  "green",
  "yellow",
];

/** 화면에 읽어 줄 색 이름 (스크린 리더, 안내 문구용) */
export const PLAYER_COLOR_NAMES: Record<PlayerColorId, string> = {
  red: "빨강",
  blue: "파랑",
  green: "초록",
  yellow: "노랑",
  purple: "보라",
  orange: "주황",
};

export function isPlayerColorId(value: unknown): value is PlayerColorId {
  return (
    typeof value === "string" &&
    (PLAYER_COLOR_CHOICES as readonly string[]).includes(value)
  );
}
